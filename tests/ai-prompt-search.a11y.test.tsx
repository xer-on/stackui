import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { axe } from "jest-axe";
import { AIPromptSearch } from "@/components/agents/ai-prompt-search";

afterEach(cleanup);

const AXE = { rules: { region: { enabled: false } } };

const AGENTS = [
  { value: "general", label: "General agent", description: "Answers from its tools" },
  { value: "web", label: "Web search agent", description: "Reads pages and cites them" },
];

test("AIPromptSearch sends on Enter with the agent and search state", async () => {
  const sent: Array<[string, { agent?: string; search: boolean }]> = [];
  const { getByRole } = render(
    <AIPromptSearch
      agents={AGENTS}
      defaultAgent="web"
      defaultSearch
      onSubmit={(prompt, submission) => sent.push([prompt, submission])}
    />,
  );

  const input = getByRole("searchbox", { name: "Prompt" }) as HTMLInputElement;
  const send = getByRole("button", { name: "Send prompt" }) as HTMLButtonElement;
  expect(send.disabled).toBe(true);
  expect(getByRole("button", { name: "Web search agent" })).toBeTruthy();

  fireEvent.change(input, { target: { value: "  best motion docs  " } });
  expect(send.disabled).toBe(false);
  fireEvent.keyDown(input, { key: "Enter" });

  expect(sent).toEqual([["best motion docs", { agent: "web", search: true }]]);
  expect(input.value).toBe("");
  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIPromptSearch marks the agent and the search toggle in its menu", async () => {
  const picked: string[] = [];
  const search: boolean[] = [];
  const { getByRole } = render(
    <AIPromptSearch
      agents={AGENTS}
      onAgentChange={(value) => picked.push(value)}
      onSearchChange={(value) => search.push(value)}
    />,
  );

  fireEvent.click(getByRole("button", { name: "General agent" }));
  const current = getByRole("menuitemradio", { name: /General agent/ });
  expect(current.getAttribute("aria-checked")).toBe("true");
  const web = getByRole("menuitemradio", { name: /Web search agent/ });
  fireEvent.click(web);
  expect(picked).toEqual(["web"]);

  fireEvent.click(getByRole("button", { name: "Web search agent" }));
  const toggle = getByRole("menuitemcheckbox", { name: /Search/ });
  expect(toggle.getAttribute("aria-checked")).toBe("false");
  fireEvent.click(toggle);
  expect(search).toEqual([true]);
  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIPromptSearch stops a reply in progress from the button or Escape", () => {
  let stopped = 0;
  const { getByRole, rerender } = render(
    <AIPromptSearch agents={AGENTS} loading onStop={() => stopped++} value="hello" />,
  );

  fireEvent.click(getByRole("button", { name: "Stop generating" }));
  expect(stopped).toBe(1);

  rerender(<AIPromptSearch agents={AGENTS} loading onStop={() => stopped++} value="hello" />);
  fireEvent.keyDown(getByRole("searchbox", { name: "Prompt" }), { key: "Escape" });
  expect(stopped).toBe(2);
});
