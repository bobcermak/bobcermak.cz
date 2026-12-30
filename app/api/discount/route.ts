import { issueDiscount } from "@/lib/discount";

export const POST = async () => Response.json({ code: issueDiscount() }, { headers: { "Cache-Control": "no-store" } });