import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Tee Zees" },
      {
        name: "description",
        content:
          "Pick a blank tee, place prints on the chest, shoulders, and back, and see a real composite proof before you pay on WhatsApp.",
      },
      { name: "theme-color", content: "#fafafb" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <SiteHeader />
        <div className="lg:pl-52">
          <Outlet />
        </div>
        <Scripts />
      </body>
    </html>
  ),
});
