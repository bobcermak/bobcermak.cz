import { createServer } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";
import guard from "../preview/guard";

let close = () => {};

const serve = async (html: string) => {
  const methods: string[] = [];
  const server = createServer((request, response) => {
    methods.push(request.method ?? "");
    response.writeHead(200, { "Content-Type": "text/html" }).end(html);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  close = () => server.close();
  vi.stubEnv("PREVIEW_URL", `http://127.0.0.1:${(server.address() as { port: number }).port}`);
  return methods;
};

afterEach(() => {
  close();
  vi.unstubAllEnvs();
});

describe("preview suite guard", () => {
  it.each(['<meta name="app-env" content="production"/>', "<title>bez značky</title>"])(
    "refuses a site that is not marked as test and sends nothing: %s",
    async (head) => {
      const methods = await serve(`<html><head>${head}</head></html>`);
      await expect(guard()).rejects.toThrow("app-env");
      expect(methods).toEqual(["GET"]);
    }
  );

  it("lets a site marked as test through", async () => {
    await serve('<html><head><meta name="app-env" content="test"/></head></html>');
    await expect(guard()).resolves.toBeUndefined();
  });

  it("asks for the address", async () => {
    vi.stubEnv("PREVIEW_URL", "");
    await expect(guard()).rejects.toThrow("PREVIEW_URL");
  });
});