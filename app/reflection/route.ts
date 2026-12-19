import { QUIZ_HTML } from "@/lib/attachment-quiz";
export function GET() {
  return new Response(
    QUIZ_HTML.replace("__PLAN_URL__", "/api/plan").replace(
      /<details id="voice"[\s\S]*?<\/details>/,
      '<p id="voice" class="quiet">Browser voice mode · Scores calculated here. No ChatGPT connection.</p>',
    ),
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
        "Permissions-Policy": "microphone=(self), camera=()",
      },
    },
  );
}
