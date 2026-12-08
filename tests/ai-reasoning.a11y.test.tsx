import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { axe } from "jest-axe";
import {
  AIReasoning,
  type ReasoningStep,
} from "@/components/agents/ai-reasoning";

afterEach(cleanup);

const steps: ReasoningStep[] = [
  { id: "t1", kind: "thought", text: "Friday fares usually peak." },
  {
    id: "s1",
    kind: "search",
    text: "ICN to BKK fares by day of week",
    sources: [
      {
        url: "https://www.skyscanner.net/routes/icn/bkk",
        title: "Skyscanner",
      },
    ],
  },
];

const audit = async () =>
  (await axe(document.body, { rules: { region: { enabled: false } } }))
    .violations;

test("AIReasoning folds a finished chain into a named button that reopens it", async () => {
  const { getByRole, getByText, queryByRole } = render(
    <AIReasoning answer="Midweek is cheaper." seconds={6} steps={steps} />,
  );

  const trigger = getByRole("button", { name: /Thought for 6s/ });
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(trigger.getAttribute("aria-controls")).toBeTruthy();
  expect(getByText("Midweek is cheaper.")).toBeTruthy();
  // Closed, the chain is out of the accessibility tree: source links too.
  expect(queryByRole("link", { name: "Skyscanner" })).toBeNull();
  expect(await audit()).toEqual([]);

  fireEvent.click(trigger);
  expect(
    getByRole("button", { name: /Thought for 6s/ }).getAttribute(
      "aria-expanded",
    ),
  ).toBe("true");
  expect(getByText("Friday fares usually peak.")).toBeTruthy();
  expect(getByRole("link", { name: "Skyscanner" })).toBeTruthy();
  expect(await audit()).toEqual([]);
});

test("AIReasoning reports its run as a status and drops the fold control while streaming", async () => {
  const { getByRole, queryByRole, rerender } = render(
    <AIReasoning steps={steps} streaming />,
  );

  expect(getByRole("status").textContent).toBe("Thinking");
  expect(queryByRole("button")).toBeNull();
  // The live step hides its sources until it finishes.
  expect(queryByRole("link", { name: "Skyscanner" })).toBeNull();
  expect(await audit()).toEqual([]);

  rerender(<AIReasoning steps={steps} streaming={false} />);
  const trigger = getByRole("button", { name: /Thought/ });
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(getByRole("link", { name: "Skyscanner" })).toBeTruthy();
  // The live region reports the finished run, never the ticking count.
  expect(getByRole("status").textContent).toContain("Thought for");
});
