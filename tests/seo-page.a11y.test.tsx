import { afterEach, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { axe } from "jest-axe";
import { SeoPage } from "@/components/app/docs/seo-page";
import { findSeoPage } from "@/lib/seo-pages";
import { withIntl } from "./intl";

afterEach(cleanup);

test("guide page exposes one heading outline, component cards and an FAQ list", async () => {
  const page = findSeoPage("guides", "framer-motion-animated-tabs");
  if (!page) throw new Error("framer-motion-animated-tabs guide is missing");
  // Code samples are highlighted at build time, so this render covers the prose.
  const { container, getAllByRole, getByRole } = render(
    withIntl(<SeoPage kind="guides" page={page} />),
  );

  expect(getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(getByRole("heading", { level: 1, name: page.heading })).toBeTruthy();
  expect(getByRole("heading", { level: 2, name: "FAQ" })).toBeTruthy();
  expect(getByRole("heading", { level: 2, name: "Components in this guide" })).toBeTruthy();
  expect((await axe(container)).violations).toEqual([]);
});
