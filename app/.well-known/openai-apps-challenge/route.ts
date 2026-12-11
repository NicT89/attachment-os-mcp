export function GET() {
  const token = process.env.OPENAI_APPS_CHALLENGE;
  return new Response(token || 'Not configured', {status: token ? 200 : 404, headers:{'content-type':'text/plain','cache-control':'no-store'}});
}
