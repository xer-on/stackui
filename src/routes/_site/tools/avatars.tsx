import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import { AvatarStudio } from "@/components/app/tools/avatars/playground";
import { messages } from "@/i18n/messages";
import { getTranslations } from "@/i18n/server";
import { loaderHead, pageMetadata } from "@/lib/head";
import { PageMessages } from "../../-pages/page-messages";

const PAGE_PATH = "/tools/avatars";

const getAvatarsPage = createServerFn({ method: "GET" })
  .middleware([staticFunctionMiddleware])
  .handler(async () => {
    const t = getTranslations("Pages.avatars.meta");
    const metadata = pageMetadata({
      path: PAGE_PATH,
      title: t("title"),
      description: t("description"),
      types: { "text/markdown": `${PAGE_PATH}.md` },
    });
    return { metadata, messages: messages.Pages.avatars };
  });

export const Route = createFileRoute("/_site/tools/avatars")({
  loader: () => getAvatarsPage(),
  head: loaderHead,
  component: function Page() {
    const data = Route.useLoaderData();
    return (
      <PageMessages page="avatars" messages={data.messages}>
        <AvatarStudio />
      </PageMessages>
    );
  },
});
