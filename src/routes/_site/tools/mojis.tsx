import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { MojiStudio } from "@/components/app/tools/moji/playground";
import { messages } from "@/i18n/messages";
import { getTranslations } from "@/i18n/server";
import { loaderHead, pageMetadata } from "@/lib/head";
import { PageMessages } from "../../-pages/page-messages";

const PAGE_PATH = "/tools/mojis";

const getMojisPage = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const t = getTranslations("Pages.mojis.meta");
    const metadata = pageMetadata({
      path: PAGE_PATH,
      title: t("title"),
      description: t("description"),
      types: { "text/markdown": `${PAGE_PATH}.md` },
    });
    return { metadata, messages: messages.Pages.mojis };
  });

export const Route = createFileRoute("/_site/tools/mojis")({
  loader: () => getMojisPage(),
  head: loaderHead,
  component: function Page() {
    const data = Route.useLoaderData();
    return (
      <PageMessages page="mojis" messages={data.messages}>
        <MojiStudio />
      </PageMessages>
    );
  },
});
