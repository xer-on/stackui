import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { ServiceBento } from "@/components/motion/service-bento";

afterEach(cleanup);

const audit = async () =>
  (await axe(document.body, { rules: { region: { enabled: false } } }))
    .violations;

test("brand tiles expose one pressed choice", () => {
  render(<ServiceBento />);
  const acme = screen.getByRole("button", { name: "Select Acme" });
  const orbit = screen.getByRole("button", { name: "Select Orbit" });

  expect(screen.getAllByRole("button", { name: /^Select / })).toHaveLength(5);
  expect(orbit.getAttribute("aria-pressed")).toBe("true");
  expect(acme.getAttribute("aria-pressed")).toBe("false");

  fireEvent.click(acme);

  expect(acme.getAttribute("aria-pressed")).toBe("true");
  expect(orbit.getAttribute("aria-pressed")).toBe("false");
});

test("pause control reports its state and swaps its label", async () => {
  render(<ServiceBento />);
  const toggle = screen.getByRole("button", { name: "Pause" });

  expect(toggle.getAttribute("aria-pressed")).toBe("false");

  fireEvent.click(toggle);

  expect(toggle.getAttribute("aria-pressed")).toBe("true");
  expect(toggle.textContent).toBe("Resume");
  expect(await audit()).toEqual([]);
});

test("pointer pills stay out of the accessibility tree", () => {
  const { container } = render(
    <ServiceBento userLabel="Ana" collaboratorLabel="Bo" />,
  );
  const hidden = Array.from(container.querySelectorAll("[aria-hidden='true']"));
  const hiddenText = hidden.map((node) => node.textContent ?? "");

  expect(hiddenText.some((text) => text.includes("Ana"))).toBe(true);
  expect(hiddenText.some((text) => text.includes("Bo"))).toBe(true);
});

test("has no axe violations", async () => {
  render(<ServiceBento />);
  expect(await audit()).toEqual([]);
});
