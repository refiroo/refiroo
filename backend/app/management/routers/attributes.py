from fastapi import APIRouter, Query, Response, status

from ...engine.change_sets.access import ensure_change_set_writable
from ...engine.change_sets.records import delete_change_set_attribute, patch_change_set_attribute
from ...engine.model.registry import resolve_change_set_snapshot, resolve_record_snapshot
from ...engine.reads.snapshot_reads import (
    change_set_context,
    find_object,
    object_path,
    publication_context,
)
from ...engine.records.attributes import load_attribute_value
from ...engine.records.context import load_active_projection
from ...engine.records.objects import delete_live_attribute_value, set_live_attribute_value
from ...engine.records.rules import get_object_type
from ...errors import api_error
from ...models.commands import AttributeValueWrite
from ..access import (
    RECORD_READ,
    RECORD_WRITE,
    AuthorizedRoute,
    requires,
)
from ..dependencies import DbSession, RequestModelSnapshot
from ..presenters import (
    build_attribute_value_response,
    build_object_responses,
    change_set_object_response,
)
from ..schemas.records import AttributeValueResponse, ObjectResponse

router = APIRouter(route_class=AuthorizedRoute, prefix="/api/v1", tags=["attributes"])
PATH = "/objects/{object_type_key}/{object_id}/attributes/{attribute_type_key}"


@router.get(PATH, response_model=AttributeValueResponse)
@requires("records.read", at=RECORD_READ)
def get_attribute_value(object_type_key: str, object_id: str, attribute_type_key: str,
                        session: DbSession, snapshot: RequestModelSnapshot,
                        change_set_id: str | None = Query(default=None, alias="changeSetId"),
                        publication_id: str | None = Query(default=None, alias="publicationId")) -> AttributeValueResponse:
    if change_set_id and publication_id:
        raise api_error(422, "MUTUALLY_EXCLUSIVE_CONTEXT", "changeSetId and publicationId cannot be combined")
    get_object_type(snapshot.model, object_type_key)
    if change_set_id or publication_id:
        context = (
            change_set_context(session, change_set_id)
            if change_set_id
            else publication_context(session, publication_id)
        )
        item = find_object(session, context, object_id, object_type_key)
        if item is None and context.kind == "change_set":
            raise api_error(404, "OBJECT_NOT_FOUND", f"Object '{object_id}' not found")
        if item is None or attribute_type_key not in (item.attributes or {}):
            raise api_error(
                404,
                "ATTRIBUTE_NOT_FOUND",
                f"Attribute '{attribute_type_key}' has no value on object '{object_id}'",
            )
        definition = snapshot.model.attribute_type(attribute_type_key)
        return AttributeValueResponse(
            id=f"{object_id}:{attribute_type_key}",
            attributeTypeKey=attribute_type_key,
            name=definition.name if definition else attribute_type_key,
            valueType=definition.valueType if definition else "text",
            value=item.attributes[attribute_type_key],
            objectVersion=item.version,
        )
    item = load_active_projection(session, object_id, object_type_key)
    row = load_attribute_value(session, item.id, attribute_type_key)
    return build_attribute_value_response(snapshot.model, row, item.version)


def clear_change_set_attribute(session, change_set_id: str, object_type_key: str | None,
                               object_id: str, attribute_type_key: str,
                               expected_change_set_version: int, expected_version: int):
    """A value cleared in a change set; the route's and the agent tool's one function. Commits."""
    ensure_change_set_writable(session, change_set_id)
    item = find_object(session, change_set_context(session, change_set_id), object_id, object_type_key)
    if item is None:
        raise api_error(404, "OBJECT_NOT_FOUND", f"Object '{object_id}' not found")
    if attribute_type_key not in (item.attributes or {}):
        raise api_error(404, "ATTRIBUTE_NOT_FOUND", f"Attribute '{attribute_type_key}' has no value on object '{object_id}'")
    return delete_change_set_attribute(session, change_set_id, object_id, attribute_type_key,
                                        expected_change_set_version, expected_version)


def _write(object_type_key: str, object_id: str, attribute_type_key: str, payload: AttributeValueWrite,
           session, snapshot, *, delete: bool = False, require_absent: bool = False) -> Response | ObjectResponse:
    if payload.changeSetId:
        change_set_id = str(payload.changeSetId)
        if payload.expectedChangeSetVersion is None:
            raise api_error(409, "CHANGE_SET_REQUIRED",
                            "expectedChangeSetVersion is required when targeting a change set")
        if delete:
            clear_change_set_attribute(session, change_set_id, object_type_key, object_id,
                                       attribute_type_key, payload.expectedChangeSetVersion,
                                       payload.expectedVersion)
            return Response(status_code=204)
        ensure_change_set_writable(session, change_set_id)
        context = change_set_context(session, change_set_id)
        item = find_object(session, context, object_id, object_type_key)
        if item is None:
            raise api_error(404, "OBJECT_NOT_FOUND", f"Object '{object_id}' not found")
        present = attribute_type_key in (item.attributes or {})
        if require_absent and present:
            raise api_error(409, "ATTRIBUTE_ALREADY_EXISTS", f"Attribute '{attribute_type_key}' already has a value on object '{object_id}'")
        if not require_absent and not present:
            raise api_error(404, "ATTRIBUTE_NOT_FOUND", f"Attribute '{attribute_type_key}' has no value on object '{object_id}'")
        row = patch_change_set_attribute(session, change_set_id, object_id, attribute_type_key,
                                    payload.value, payload.expectedChangeSetVersion, payload.expectedVersion)
        written = change_set_context(session, change_set_id)
        return change_set_object_response(
            row,
            change_set_id,
            resolve_change_set_snapshot(session, change_set_id).model,
            path=object_path(session, written, row),
        ).model_copy(
            update={"workspaceKey": written.workspace_key, "changeSetVersion": written.change_set.version}
        )
    if delete:
        snapshot = snapshot or resolve_record_snapshot(session, object_id)
        delete_live_attribute_value(session, snapshot.model, object_type_key, object_id,
                                    attribute_type_key, payload.expectedVersion)
        return Response(status_code=204)
    snapshot = snapshot or resolve_record_snapshot(session, object_id)
    set_live_attribute_value(session, snapshot.model, object_type_key, object_id, attribute_type_key,
                             payload.value, payload.expectedVersion, create_only=require_absent)
    item = load_active_projection(session, object_id, object_type_key)
    return build_object_responses(session, snapshot.model, [item])[0]


@router.post(PATH, response_model=ObjectResponse, status_code=status.HTTP_201_CREATED)
@requires("records.write", at=RECORD_WRITE)
def create_attribute_value(object_type_key: str, object_id: str, attribute_type_key: str,
                           payload: AttributeValueWrite, session: DbSession):
    return _write(object_type_key, object_id, attribute_type_key, payload, session, None, require_absent=True)


@router.patch(PATH, response_model=ObjectResponse)
@requires("records.write", at=RECORD_WRITE)
def update_attribute_value(object_type_key: str, object_id: str, attribute_type_key: str,
                           payload: AttributeValueWrite, session: DbSession):
    return _write(object_type_key, object_id, attribute_type_key, payload, session, None)


@router.delete(PATH, status_code=204)
@requires("records.write", at=RECORD_WRITE)
def remove_attribute_value(object_type_key: str, object_id: str, attribute_type_key: str,
                           session: DbSession,
                           change_set_id: str | None = Query(default=None, alias="changeSetId"),
                           expected_change_set_version: int | None = Query(default=None, alias="expectedChangeSetVersion", ge=1),
                           expected_version: int = Query(ge=1, alias="expectedVersion")):
    payload = AttributeValueWrite(value=None, expectedVersion=expected_version,
                                  changeSetId=change_set_id,
                                  expectedChangeSetVersion=expected_change_set_version)
    return _write(object_type_key, object_id, attribute_type_key, payload, session, None, delete=True)
