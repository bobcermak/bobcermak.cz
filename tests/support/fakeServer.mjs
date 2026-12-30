import { createServer } from "node:http";

const SETTINGS = { id: 1, promo_enabled: true, promo_delay_ms: 0, promo_eyebrow: "Test" };
const DB_PATHS = ["/rest/v1/leads", "/rest/v1/messages"];
const RETRY_KEY = "test-retry-key";
const MINUTE_MS = 60_000;
const REPLY_TO = /^[^@\s.]+(\.[^@\s.]+)*@[^@\s.]+(\.[^@\s.]+)+$/;

const readBody = async (request) => {
  let raw = "";
  for await (const chunk of request) raw += chunk;
  return raw ? JSON.parse(raw) : null;
};

// Local stand-in for Supabase and Resend: records every request, keeps row and idempotency keys unique, rejects, delays or never answers on demand
export const startFakeServer = async (port = 0) => {
  const defaults = { rejectDb: false, rejectEmail: false, flooding: false, hangDb: false, hangEmail: false, loseReplies: false, emailDelay: 0, rejectMark: false, leadAge: 0, promoOff: false };
  let mode = { ...defaults };
  let log = [];
  let rowIds = new Set();
  let mails = new Map();
  let waiting = new Map();

  const storeRow = (entry) => {
    const { id } = entry.body;
    if (id && rowIds.has(id)) return [409, { code: "23505", message: "duplicate key value" }];
    if (id) rowIds.add(id);
    entry.created = true;
    if (entry.body.pricing_version) waiting.set(id, entry.body);
    return [201, null];
  };
  const acceptEmail = async (entry) => {
    if (entry.body.reply_to && !REPLY_TO.test(entry.body.reply_to)) return [400, { statusCode: 400, name: "validation_error", message: "Invalid `reply_to` field" }];
    const key = entry.headers["idempotency-key"];
    const content = JSON.stringify(entry.body);
    const earlier = key && mails.get(key);
    if (earlier?.running) return [409, { name: "concurrent_idempotent_requests", message: "still running" }];
    if (earlier) return earlier.content === content ? [200, { id: "test-email" }] : [409, { name: "invalid_idempotent_request", message: "different content" }];
    const mail = { content, running: true };
    if (key) mails.set(key, mail);
    if (mode.emailDelay) await new Promise((resolve) => setTimeout(resolve, mode.emailDelay));
    mail.running = false;
    entry.created = true;
    return [200, { id: "test-email" }];
  };
  const answerRetry = (name, { p_key, p_id }) => {
    if (p_key !== RETRY_KEY) return [401, { code: "42501", message: "invalid key" }];
    if (name === "overdue") return [200, waiting.size > 0 && mode.leadAge > 60];
    if (name === "mark") {
      if (mode.rejectMark) return [500, { message: "rejected by test" }];
      waiting.delete(p_id);
      return [204, null];
    }
    const created_at = new Date(Date.now() - mode.leadAge * MINUTE_MS).toISOString();
    return [200, mode.leadAge > 5 ? [...waiting.values()].slice(0, 10).map((row) => ({ ...row, created_at })) : []];
  };

  const reply = async (entry) => {
    const { path, method } = entry;
    if (path === "/emails") {
      if (mode.hangEmail) return null;
      if (mode.rejectEmail) return [403, { statusCode: 403, name: "validation_error", message: "rejected by test" }];
      const answer = await acceptEmail(entry);
      return mode.loseReplies ? null : answer;
    }
    if (mode.hangDb && path.startsWith("/rest/v1/")) return null;
    if (DB_PATHS.includes(path) && method === "POST") {
      if (mode.rejectDb) return [500, { message: "rejected by test" }];
      const answer = storeRow(entry);
      return mode.loseReplies ? null : answer;
    }
    if (path === "/rest/v1/site_settings") return [200, [{ ...SETTINGS, promo_enabled: !mode.promoOff }]];
    if (path === "/rest/v1/github_snapshot") return [200, []];
    if (path === "/rest/v1/rpc/rate_limit_check") return [200, mode.flooding];
    if (path.startsWith("/rest/v1/rpc/lead_retry_")) return answerRetry(path.split("_").at(-1), entry.body);
    if (path.startsWith("/rest/v1/rpc/")) return [204, null];
    return [404, { message: "unknown path" }];
  };

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://127.0.0.1");
    const body = await readBody(request);
    let answer;
    if (pathname === "/__log") answer = [200, log];
    else if (pathname === "/__mode") {
      const { keepData, ...next } = body ?? {};
      mode = { ...defaults, ...next };
      if (!keepData) [log, rowIds, mails, waiting] = [[], new Set(), new Map(), new Map()];
      answer = [204, null];
    } else {
      const entry = { method: request.method, path: pathname, headers: request.headers, body };
      log.push(entry);
      answer = await reply(entry);
    }
    if (!answer) return;
    const [status, data] = answer;
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(data === null ? undefined : JSON.stringify(data));
  });

  await new Promise((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const setMode = (next = {}) => fetch(`${url}/__mode`, { method: "POST", body: JSON.stringify(next) });
  const requests = async () => (await fetch(`${url}/__log`)).json();
  const close = () =>
    new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    });
  return { url, setMode, requests, close };
};