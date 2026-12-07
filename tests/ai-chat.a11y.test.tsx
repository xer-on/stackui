import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { axe } from "jest-axe";
import { AIChat } from "@/components/agents/ai-chat";

afterEach(cleanup);

const AXE = { rules: { region: { enabled: false } } };

test("AIChat names its parts, sends on Enter and clears the box", async () => {
  const sent: string[] = [];
  const { getByRole } = render(
    <AIChat messages={[]} onSend={(text) => sent.push(text)} />,
  );

  expect(getByRole("region", { name: "Conversation" })).toBeTruthy();
  const input = getByRole("textbox", { name: "Message" });
  const send = getByRole("button", { name: "Send message" }) as HTMLButtonElement;
  expect(send.disabled).toBe(true);

  fireEvent.change(input, { target: { value: "  Where do I eat?  " } });
  expect(send.disabled).toBe(false);
  fireEvent.keyDown(input, { key: "Enter" });
  expect(sent).toEqual(["Where do I eat?"]);

  fireEvent.change(input, { target: { value: "Again" } });
  fireEvent.click(send);
  expect(sent).toEqual(["Where do I eat?", "Again"]);
  expect((input as HTMLTextAreaElement).value).toBe("");

  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIChat turns send into stop while a reply runs", async () => {
  const { getByRole, queryByRole } = render(
    <AIChat
      messages={[{ id: "a1", role: "assistant", text: "Hello there" }]}
      status="streaming"
      onStop={() => {}}
    />,
  );

  expect(getByRole("button", { name: "Stop response" })).toBeTruthy();
  // Actions wait until the reply settles.
  expect(queryByRole("button", { name: "Copy reply" })).toBeNull();
  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIChat rates a settled reply and takes the rating back", async () => {
  const seen: Array<[string, string | null]> = [];
  const message = { id: "a1", role: "assistant" as const, text: "Hello there" };
  const { getByRole, queryByRole } = render(
    <AIChat
      messages={[{ id: "u1", role: "user", text: "Hi" }, message]}
      onFeedback={(id, value) => seen.push([id, value])}
    />,
  );

  expect(queryByRole("button", { name: "Stop response" })).toBeNull();
  const good = getByRole("button", { name: "Good reply" });
  expect(good.getAttribute("aria-pressed")).toBe("false");
  fireEvent.click(good);
  expect(good.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(good);
  expect(good.getAttribute("aria-pressed")).toBe("false");
  expect(seen).toEqual([
    ["a1", "up"],
    ["a1", null],
  ]);
  expect(getByRole("button", { name: "Copy reply" })).toBeTruthy();
  expect(getByRole("button", { name: "Bad reply" })).toBeTruthy();
  expect(getByRole("button", { name: "Retry" })).toBeTruthy();

  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIChat announces waiting, then the error with its retry", async () => {
  const retried: string[] = [];
  const message = { id: "u1", role: "user" as const, text: "Hi" };
  const { getByRole, getByText, rerender } = render(
    <AIChat messages={[message]} status="submitted" onRetry={(id) => retried.push(id)} />,
  );

  expect(getByRole("status").getAttribute("aria-label")).toBe("Thinking");
  expect((await axe(document.body, AXE)).violations).toEqual([]);

  rerender(
    <AIChat messages={[message]} status="error" onRetry={(id) => retried.push(id)} />,
  );
  expect(getByText(/Something went wrong/)).toBeTruthy();
  fireEvent.click(getByRole("button", { name: "Retry" }));
  expect(retried).toEqual(["u1"]);

  expect((await axe(document.body, AXE)).violations).toEqual([]);
});

test("AIChat runs the demo chat when messages are left out", async () => {
  const { getByRole, getAllByRole } = render(<AIChat />);

  const input = getByRole("textbox", { name: "Message" }) as HTMLTextAreaElement;
  expect(input.value).toBe("Where should I eat at the end of the day?");
  expect((getByRole("button", { name: "Send message" }) as HTMLButtonElement).disabled).toBe(
    false,
  );
  expect(getAllByRole("button", { name: "Copy reply" }).length).toBeGreaterThan(0);

  expect((await axe(document.body, AXE)).violations).toEqual([]);
});
