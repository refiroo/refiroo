"""The parts of the assistants' tools that need no database."""

from app.config import get_settings
from app.management.mcp_tools import _capped_impact, answer_size


def test_an_impact_with_long_names_still_fits_the_answer_size():
    """R173-F13: 50 objects and 50 relationships with names as long as a name may be, and a retire
    list of its own, cut to the size of an answer, keeping the counts, ``truncated`` and the token."""
    name = "N" * 255
    objects = [{"id": f"o{index}", "name": name, "objectType": "T"} for index in range(80)]
    relations = [{"id": f"r{index}", "name": name} for index in range(80)]
    impact = {
        "objectCount": 80,
        "relationshipCount": 80,
        "requiresCascade": True,
        "deletionPreviewToken": "t" * 64,
        "objectsToDelete": objects,
        "objectsToRetire": objects[:70],
        "relationshipsToRemove": relations,
    }
    shown = _capped_impact(impact)
    assert answer_size(shown) <= get_settings().mcp_answer_bytes
    assert shown["truncated"] is True
    assert shown["objectCount"] == 80 and shown["deletionPreviewToken"] == "t" * 64
    assert 0 < len(shown["objectsToDelete"]) < 50 or len(shown["relationshipsToRemove"]) < 50
