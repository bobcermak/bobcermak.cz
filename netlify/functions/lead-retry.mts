import type { Config, Context } from "@netlify/functions";
import { retryLeads } from "@/lib/leadRetry";

const leadRetry = async (_request: Request, { deploy }: Context) => {
  if (deploy?.context !== "production") {
    console.warn("[leadRetry] Funkce běží jen na živém webu.");
    return new Response(null, { status: 200 });
  }
  process.env.APP_ENV = "production";
  return new Response(null, { status: (await retryLeads()) ? 200 : 500 });
};
export default leadRetry;
export const config: Config = { schedule: "*/15 * * * *" };