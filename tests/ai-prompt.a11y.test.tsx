import { afterEach, expect, test } from "bun:test";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { axe } from "jest-axe";
import { AIPrompt } from "@/components/agents/ai-prompt";

afterEach(cleanup);

const AXE = { rules: { region: { enabled: false } } };

const MODELS = [
  { value: "gpt-5.2", label: "GPT-5.2", efforts: ["Low", "High"] },
  { value: "claude-sonnet-4", label: "Claude Sonnet 4" },
];

const COMMANDS = [
  { value: "review", label: "Review", description: "Check the open changes" },
  { value: "fix", label: "Fix", description: "Repair a failing test" },
];

test("AIPrompt names its parts, sends on Enter and clears itself", async () => {
  const sent: Array<[string, { model?: string; effort?: string }]> = [];
  const { getByRole } = render(
    <AIPrompt
      models={MODELS}
      commands={COMMANDS}
      onSubmit={(prompt, submission) =>
        sent.push([prompt, { model: submission.model, effort: submission.effort }])
      }
    />,
  );

  const input = getByRole("textbox", { name: "Prompt" }) as HTMLTextAreaElement;
  const send = getByRole("button", { name: "Send prompt" }) as HTMLButtonElement;
  expect(send.disabled).toBe(true);
  expect(getByRole("button", { name: "GPT-5.2" })).toBeTruthy();

  fireEvent.change(input, { target: { value: "  Ship the review  " } });
  expect(send.disabled).toBe(false);
  fireEvent.keyDown(input, { key: "Enter" });

  expect(sent).toEqual([["Ship the review", { model: "gpt-5.2", effort: "Low" }]]);
  expect(input.value).toBe("");
  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIPrompt lists slash commands and turns the picked one into a pill", async () => {
  const { getByRole, queryByRole } = render(<AIPrompt commands={COMMANDS} />);
  const input = getByRole("textbox", { name: "Prompt" }) as HTMLTextAreaElement;

  fireEvent.change(input, {
    target: { value: "/re", selectionStart: 3, selectionEnd: 3 },
  });
  const list = await waitFor(() => getByRole("listbox", { name: "Commands" }));
  const options = list.querySelectorAll('[role="option"]');
  expect(options).toHaveLength(1);
  expect(options[0]?.getAttribute("aria-selected")).toBe("true");
  expect(input.getAttribute("aria-activedescendant")).toBe(options[0]?.id ?? null);

  // The list points the arrow keys at the active option and Enter takes it.
  fireEvent.keyDown(input, { key: "Enter" });
  expect(input.value).toBe("");
  const pill = getByRole("button", { name: "Remove command review" });
  // The list unmounts from its exit animation. Waiting on real time keeps React's
  // act() out of motion's frames, which never settle under happy-dom.
  for (let i = 0; i < 30 && queryByRole("listbox"); i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  expect(queryByRole("listbox")).toBeNull();

  fireEvent.click(pill);
  expect(queryByRole("button", { name: "Remove command review" })).toBeNull();
  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIPrompt previews attached files and removes one by its name", async () => {
  const note = new File(["hello"], "note.md", { type: "text/markdown" });
  const changed: File[][] = [];
  const { getByLabelText, getByRole, queryByRole } = render(
    <AIPrompt defaultFiles={[note]} onFilesChange={(files) => changed.push(files)} />,
  );

  expect(getByLabelText("Attach files")).toBeTruthy();
  const remove = getByRole("button", { name: "Remove note.md" });
  fireEvent.click(remove);

  expect(changed).toEqual([[]]);
  await waitFor(() => expect(queryByRole("button", { name: "Remove note.md" })).toBeNull());
  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIPrompt turns send into stop while a run is going", async () => {
  const stops: boolean[] = [];
  const { getByRole } = render(
    <AIPrompt defaultValue="Explain the diff" loading onStop={() => stops.push(true)} />,
  );

  const stop = getByRole("button", { name: "Stop generating" }) as HTMLButtonElement;
  expect(stop.disabled).toBe(false);
  fireEvent.click(stop);
  fireEvent.keyDown(getByRole("textbox", { name: "Prompt" }), { key: "Escape" });
  expect(stops).toHaveLength(2);
  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIPrompt picks a model and a reasoning level from the menus", async () => {
  const models: string[] = [];
  const efforts: string[] = [];
  const { getByRole } = render(
    <AIPrompt
      models={MODELS}
      onModelChange={(value) => models.push(value)}
      onEffortChange={(value) => efforts.push(value)}
    />,
  );

  const effort = getByRole("button", { name: "Low" });
  act(() => {
    effort.focus();
    fireEvent.keyDown(effort, { key: "ArrowDown" });
  });
  const low = getByRole("menuitemradio", { name: "Low" });
  expect(low.getAttribute("aria-checked")).toBe("true");
  fireEvent.click(getByRole("menuitemradio", { name: "High" }));
  expect(efforts).toEqual(["High"]);

  const trigger = getByRole("button", { name: "GPT-5.2" });
  act(() => {
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
  });
  fireEvent.click(getByRole("menuitemradio", { name: "Claude Sonnet 4" }));
  expect(models).toEqual(["claude-sonnet-4"]);
  expect((await axe(document.body, AXE)).violations).toEqual([]);
});
