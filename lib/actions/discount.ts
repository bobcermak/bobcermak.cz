"use server";

import { issueDiscount } from "@/lib/discount";

export const findDiscount = async (): Promise<string | null> => issueDiscount();