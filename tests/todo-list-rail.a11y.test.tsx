import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { axe } from "jest-axe";
import { PlanRail, type PlanStep } from "@/components/agents/todo-list-rail";

afterEach(cleanup);

const running: PlanStep[] = [
  { id: "s1", title: "Read the project structure", status: "done" },
  {
    id: "s2",
    title: "Find the failing checkout tests",
    detail: "3 failing in checkout.spec.ts",
    status: "running",
  },
  { id: "s3", title: "Patch the discount rounding", status: "pending" },
];

const finished: PlanStep[] = [
  { id: "s1", title: "Read the project structure", status: "done" },
  { id: "s2", title: "Find the failing checkout tests", status: "done" },
  { id: "s3", title: "Patch the discount rounding", status: "done" },
];

const audit = async () =>
  (await axe(document.body, { rules: { region: { enabled: false } } }))
    .violations;

test("PlanRail is a named region whose header folds the steps", async () => {
  const { getAllByRole, getByRole, getByText } = render(
    <PlanRail steps={running} />,
  );

  const trigger = getByRole("button", { name: /Step 2 of 3/ });
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(trigger.getAttribute("aria-controls")).toBeTruthy();
  expect(getByRole("region", { name: "Agent plan" })).toBeTruthy();
  // The live step shows its detail, and every row names its own state.
  expect(getByText("3 failing in checkout.spec.ts")).toBeTruthy();
  const text = getAllByRole("listitem")
    .map((item) => item.textContent)
    .join(" ");
  expect(text).toContain("Running:");
  expect(text).toContain("Pending:");
  expect(await audit()).toEqual([]);

  fireEvent.click(trigger);
  expect(
    getByRole("button", { name: /Step 2 of 3/ }).getAttribute("aria-expanded"),
  ).toBe("false");
  expect(await audit()).toEqual([]);
});

test("PlanRail folds once the last step is done and reopens on click", async () => {
  const { getByRole, rerender } = render(<PlanRail steps={running} />);

  rerender(<PlanRail steps={finished} />);
  const folded = getByRole("button", { name: /Done/ });
  expect(folded.getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(folded);
  expect(
    getByRole("button", { name: /Done/ }).getAttribute("aria-expanded"),
  ).toBe("true");
  expect(getByRole("list").textContent).toContain("Patch the discount rounding");
  expect(await audit()).toEqual([]);
});

test("PlanRail mounts folded when the plan it is given is already finished", async () => {
  const { getByRole, queryByRole } = render(<PlanRail steps={finished} />);

  expect(
    getByRole("button", { name: /Done/ }).getAttribute("aria-expanded"),
  ).toBe("false");
  expect(queryByRole("list")).toBeNull();
  expect(await audit()).toEqual([]);
});

test("PlanRail says Stopped when a step fails", async () => {
  const { getByRole, getAllByRole } = render(
    <PlanRail
      steps={[
        { id: "s1", title: "Read the project structure", status: "done" },
        { id: "s2", title: "Patch the discount rounding", status: "error" },
      ]}
      collapseOnFinish={false}
    />,
  );

  expect(getByRole("button", { name: /Stopped/ })).toBeTruthy();
  expect(
    getAllByRole("listitem")
      .map((item) => item.textContent)
      .join(" "),
  ).toContain("Error:");
  expect(await audit()).toEqual([]);
});
