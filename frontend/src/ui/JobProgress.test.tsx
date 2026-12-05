import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JobProgress } from "@/ui/JobProgress";

describe("JobProgress", () => {
  it("fills to the processed share of a known total", () => {
    render(
      <JobProgress label="Preview steps" processed={2.5} total={4}>
        Step 3 of 4
      </JobProgress>,
    );
    const bar = screen.getByRole("progressbar", { name: "Preview steps" });
    expect(bar).toHaveAttribute("value", "2.5");
    expect(bar).toHaveAttribute("max", "4");
    expect(screen.getByText("Step 3 of 4")).toBeVisible();
  });

  it("is the moving band when the work has no known size", () => {
    render(<JobProgress label="Preparing">Waiting to start…</JobProgress>);
    const bar = screen.getByRole("progressbar", { name: "Preparing" });
    expect(bar).not.toHaveAttribute("value");
  });

  it("is indeterminate for a total of zero too", () => {
    render(<JobProgress label="Reading" processed={0} total={0} />);
    expect(screen.getByRole("progressbar", { name: "Reading" })).not.toHaveAttribute("value");
  });
});
