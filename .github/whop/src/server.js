// Whop serves the static files. This answers page addresses such as /work/.
import pages from "./pages.gen.js";

const html = (body, status = 200) =>
  new Response(body, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate" },
  });

export default {
  fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path.endsWith("/") && Object.hasOwn(pages, path + "index.html")) return html(pages[path + "index.html"]);
    if (Object.hasOwn(pages, path)) return html(pages[path]);
    if (Object.hasOwn(pages, path + "/index.html")) {
      return new Response(null, { status: 308, headers: { location: path + "/" + url.search } });
    }
    return html(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Page not found | DigiClick AI</title><body style="font-family:system-ui;padding:15vh 24px;text-align:center"><h1>Page not found</h1><p><a href="/">Go to the DigiClick AI homepage</a></p>',
      404,
    );
  },
};
