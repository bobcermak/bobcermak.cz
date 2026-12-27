import { createServer } from "node:http";

const SETTINGS = { id: 1, promo_enabled: true, promo_delay_ms: 0, hero_eyebrow: "Test" };
const DB_PATHS = ["/rest/v1/leads", "/rest/v1/messages"];

const readBody = async (request) => {
  let raw = "";
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : null;
};

// Local stand-in for Supabase and Resend: records every request and rejects writes or e-mails on demand
export const startFakeServer = async (port = 0) => {
  const defaults = { rejectDb: false, rejectEmail: false, flooding: false };
  let mode = { ...defaults };
  let log = [];

  const reply = (path, method) => {
    if (path === "/emails") {
      return mode.rejectEmail ? [422, { name: "validation_error", message: "rejected by test" }] : [200, { id: "test-email" }];
    }
    if (DB_PATHS.includes(path) && method === "POST") return mode.rejectDb ? [500, { message: "rejected by test" }] : [201, null];
    if (path === "/rest/v1/site_settings") return [200, [SETTINGS]];
    if (path === "/rest/v1/github_snapshot") return [200, []];
    if (path === "/rest/v1/rpc/rate_limit_check") return [200, mode.flooding];
    if (path.startsWith("/rest/v1/rpc/")) return [204, null];
    return [404, { message: "unknown path" }];
  };

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://127.0.0.1");
    const body = await readBody(request);
    let answer;
    if (pathname === "/__log") answer = [200, log];
    else if (pathname === "/__mode") {
      mode = { ...defaults, ...body };
      log = [];
      answer = [204, null];
    } else {
      log.push({ method: request.method, path: pathname, headers: request.headers, body });
      answer = reply(pathname, request.method);
    }
    const [status, data] = answer;
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(data === null ? undefined : JSON.stringify(data));
  });

  await new Promise((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const setMode = (next = {}) => fetch(`${url}/__mode`, { method: "POST", body: JSON.stringify(next) });
  const requests = async () => (await fetch(`${url}/__log`)).json();
  const close = () => new Promise((resolve) => server.close(resolve));
  return { url, setMode, requests, close };
};