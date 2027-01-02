import { describe, expect, it, test } from "vitest";
import { fixMail, offerDomains } from "@/lib/mailTypo";

test.each([
  ["jan@gmial.com", "jan@gmail.com"],
  ["jan@gmai", "jan@gmail.com"],
  ["jan@gmail.", "jan@gmail.com"],
  ["jan@gmail.c", "jan@gmail.com"],
  ["jan@seznam", "jan@seznam.cz"],
  ["jan@seznam.com", "jan@seznam.cz"],
  ["jan@icloud.cz", "jan@icloud.com"],
  ["jangmail.com", "jan@gmail.com"],
  ["jan.seznam.cz", "jan@seznam.cz"],
  ["jan@@gmail.com", "jan@gmail.com"],
  ["jan @ gmail.com", "jan@gmail.com"],
  ["jan@firma,cz", "jan@firma.cz"],
  ["jan@firma.cz.", "jan@firma.cz"],
  ["Jan@Gmial.com", "Jan@gmail.com"],
])("offers a fix for %s", (typed, fixed) => expect(fixMail(typed)).toBe(fixed));
test.each(["", "jan", "jan@", "jan@g", "@gmail.com", "gmail.com", "Jan@Gmail.com", "jan@seznam.cz", "jan@mail.com", "jan@post.sk", "jan@firma.cz", "jan@firma", "777 123 456"])("leaves %s alone", (typed) => expect(fixMail(typed)).toBe(""));

describe("offerDomains", () => {
  it.each([
    ["jan@", ["seznam.cz", "gmail.com", "email.cz"]],
    ["jan@g", ["gmail.com"]],
    ["Jan@SE", ["seznam.cz"]],
    ["jan@post", ["post.cz"]],
    ["jan", []],
    ["@", []],
    ["jan@firma", []],
    ["jan@seznam.cz", []],
    ["jan@email.com", []],
    ["777 123 456", []],
  ])("%s", (typed: string, offered: string[]) => {
    expect(offerDomains(typed)).toEqual(offered);
  });
});