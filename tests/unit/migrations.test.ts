import { readdirSync, readFileSync } from "node:fs";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildMigrationSql } from "../../scripts/migration-sql.mjs";
import { calculate, type Selection } from "@/lib/pricing";
import { calculationRow } from "@/lib/services/supabase/queries/leads";
import { NOTE_MAX } from "@/types/calculation";
import { MESSAGE_MAX } from "@/types/contact";
import { PRICE_ITEMS } from "@/types/pricing";
import { DEFAULT_SITE_SETTINGS } from "@/types/siteSettings";
import { asRole, insertAs, openDatabase, readContent, readStructure, runScript, type Role, type Schema } from "../support/migrationDb";

const DIR = "supabase/migrations";
const [BASE, SECOND, THIRD, FOURTH, FIFTH, SIXTH, SEVENTH] = readdirSync(DIR).sort();
const SEED = readFileSync("supabase/seed/test_site_settings.sql", "utf8");
const SCHEMAS: Schema[] = ["test", "public"];
const TIMEOUT = 60_000;
const OLD_WEB = { types: ["static", "admin", "system", "app"], extras: ["multilang", "ai", "eshop", "blog", "newsletter", "seo"], pagesMax: 12 };

const lead = {
  source: "kalkulacka",
  email: "a@b.cz",
  name: null,
  project_type: "static",
  pages: 1,
  extras: [] as string[],
  rush: false,
  yearly: true,
  price_label: "5000 Kč",
  price_low: 5000,
  status: "new",
};
const CONTACT_TOPICS = ["Spolupráce", "Projekt na míru", "Konzultace", "Dotaz", "Něco jiného"];
const message = { source: "dotazy", name: null, email: "a@b.cz", topic: CONTACT_TOPICS[0], message: "x", status: "new" };
const choice: Selection = { base: "byznys", pages: 12, items: [], langs: 0, care: "obsah", payment: "once", rush: true };
const calculation = (part: Partial<Selection> = {}) => {
  const selection = { ...choice, ...part };
  return calculationRow({ id: crypto.randomUUID(), email: "a@b.cz", selection, price: calculate(selection) });
};
const plain = { pages: 1, care: "none", rush: false } as const;
const CALLS: Record<string, { role: Role; sql: string }> = {
  github_snapshot_save: { role: "anon", sql: `select test.github_snapshot_save('{"a": 1}')` },
  rate_limit_check: { role: "anon", sql: "select test.rate_limit_check('203.0.113.1', 600000, 10)" },
  rate_limit_record: { role: "anon", sql: "select test.rate_limit_record('203.0.113.1')" },
  site_settings_touch: { role: "service_role", sql: "update test.site_settings set hero_available = false where id = 1" },
};

const fillPublic = async (db: PGlite) => {
  await insertAs(db, "anon", "public.leads", lead);
  await insertAs(db, "anon", "public.messages", message);
  await db.exec(`
    insert into public.site_settings default values;
    insert into public.keepalive default values;
    insert into public.github_snapshot (data) values ('{}');
    insert into public.rate_limit_hits (ip, created_at) values ('203.0.113.1', now() - interval '3 days');`);
};
const callEveryFunction = async (db: PGlite) => {
  const { rows } = await db.query<{ proname: string }>("select proname from pg_proc where pronamespace = 'test'::regnamespace order by 1");
  expect(rows.map(({ proname }) => proname)).toEqual(Object.keys(CALLS));
  for (const { role, sql } of Object.values(CALLS)) await asRole(db, role, sql);
};
const canExecute = async (db: PGlite, role: Role, signature: string) => {
  const { rows } = await db.query<{ allowed: boolean }>("select has_function_privilege($1, $2, 'execute') as allowed", [role, signature]);
  return rows[0].allowed;
};

describe("migration script", () => {
  it("runs the first file only in test and records it only in public", () => {
    expect(() => buildMigrationSql("public", `${DIR}/${BASE}`)).toThrow("only");
    expect(() => buildMigrationSql("test", `${DIR}/${BASE}`, { record: true })).toThrow("only");
    expect(() => buildMigrationSql("public", `${DIR}/${SECOND}`, { record: true })).toThrow("only");
  });

  it("rejects an unknown schema or file", () => {
    expect(() => buildMigrationSql("auth", `${DIR}/${BASE}`)).toThrow("schema");
    expect(() => buildMigrationSql("test", `${DIR}/9999_missing.sql`)).toThrow("9999_missing.sql");
    expect(() => buildMigrationSql("test", "supabase/seed/test_site_settings.sql")).toThrow("test_site_settings.sql");
  });
});

describe("migration files", () => {
  it.each(readdirSync(DIR))("%s names no schema and leaves the transaction to the script", (file) => {
    const sql = readFileSync(`${DIR}/${file}`, "utf8");
    expect(sql).not.toMatch(/\b(public|test)\s*\./i);
    expect(sql).not.toMatch(/^\s*(begin|commit|rollback)\s*;/im);
  });
});

describe("order of migrations", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await openDatabase();
  }, TIMEOUT);
  afterAll(() => db.close());

  it("stops the second file before the first one", async () => {
    for (const schema of SCHEMAS) {
      await expect(runScript(db, buildMigrationSql(schema, SECOND))).rejects.toThrow("earlier migration is missing");
    }
    const { rows } = await db.query("select 1 from pg_namespace where nspname = 'test' union all select 1 from pg_tables where tablename = 'schema_migrations'");
    expect(rows).toEqual([]);
  });

  it("stops text damaged on the way to the editor", async () => {
    const damaged = buildMigrationSql("test", BASE).replace(/[^\x00-\x7f]/g, "?");
    await expect(runScript(db, damaged)).rejects.toThrow("damaged");
  });

  it("stops a file that already ran", async () => {
    await runScript(db, buildMigrationSql("test", BASE));
    await expect(runScript(db, buildMigrationSql("test", BASE))).rejects.toThrow("already applied");
    await runScript(db, buildMigrationSql("public", BASE, { record: true }));
    await expect(runScript(db, buildMigrationSql("public", BASE, { record: true }))).rejects.toThrow("already applied");
  });

  it("changes nothing when the first file itself reaches public", async () => {
    const before = [await readStructure(db, "public"), await readContent(db, "public")];
    const forced = `begin; set local search_path = public, pg_temp; ${readFileSync(`${DIR}/${BASE}`, "utf8")}; commit;`;
    await expect(runScript(db, forced)).rejects.toThrow("already exists");
    expect([await readStructure(db, "public"), await readContent(db, "public")]).toEqual(before);
  });
});

describe("test schema after the first migration", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await openDatabase();
    await fillPublic(db);
    await runScript(db, buildMigrationSql("test", BASE));
    await runScript(db, SEED);
  }, TIMEOUT);
  afterAll(() => db.close());

  it("has the same structure, policies and grants as public", async () => {
    const [test, live] = [await readStructure(db, "test"), await readStructure(db, "public")];
    for (const part of Object.values(live)) expect(part.length).toBeGreaterThan(0);
    expect(test).toEqual(live);
  });

  it("opens a new table to the same roles as public does", async () => {
    const grants = async (schema: Schema) => {
      const { rows } = await db.query<{ acl: string }>("select relacl::text as acl from pg_class where oid = $1::regclass", [`${schema}.probe`]);
      return rows[0].acl;
    };
    await db.exec("begin; create table test.probe (id int); create table public.probe (id int);");
    const [test, live] = [await grants("test"), await grants("public")];
    await db.exec("rollback");
    expect(live).toContain("anon=");
    expect(test).toBe(live);
  });

  it("has functions bound to test only", async () => {
    const { rows } = await db.query<{ definition: string; config: string[] }>(
      "select pg_get_functiondef(oid) as definition, proconfig as config from pg_proc where pronamespace = 'test'::regnamespace"
    );
    expect(rows).toHaveLength(Object.keys(CALLS).length);
    for (const { definition, config } of rows) {
      expect(definition).not.toContain("public.");
      expect(config).toEqual(["search_path=test, pg_temp"]);
    }
  });

  it("does not touch public when its functions run", async () => {
    const before = await readContent(db, "public");
    await callEveryFunction(db);
    expect(await readContent(db, "public")).toEqual(before);
    const test = await readContent(db, "test");
    expect([test.github_snapshot.length, test.rate_limit_hits.length, test.site_settings.length]).toEqual([1, 1, 1]);
  });

  it("lets anon do only what the web needs", async () => {
    await insertAs(db, "anon", "test.leads", lead);
    await insertAs(db, "anon", "test.messages", message);
    expect(await asRole(db, "anon", "select id from test.site_settings")).toHaveLength(1);
    expect(await asRole(db, "anon", "select id from test.github_snapshot")).toHaveLength(1);
    for (const table of ["leads", "messages", "rate_limit_hits", "schema_migrations"]) {
      await expect(asRole(db, "anon", `select * from test.${table}`)).rejects.toThrow("permission denied");
    }
    await expect(asRole(db, "anon", "update test.site_settings set hero_available = true")).rejects.toThrow("permission denied");
    await expect(asRole(db, "anon", "delete from test.leads")).rejects.toThrow("permission denied");
    await expect(insertAs(db, "authenticated", "test.leads", lead)).rejects.toThrow("permission denied");
  });

  it("has one row of site settings with the texts of the web", async () => {
    const { rows } = await db.query<Record<string, unknown>>("select * from test.site_settings");
    expect(rows).toHaveLength(1);
    const texts = Object.entries(DEFAULT_SITE_SETTINGS).filter(([key]) => !["updatedAt", "heroAvailable", "promoEnabled"].includes(key));
    for (const [key, value] of texts) {
      expect(rows[0][key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)]).toBe(value);
    }
    expect(SEED).not.toMatch(/[—–]/);
  });
});

describe("both schemas after the second migration", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await openDatabase();
    await fillPublic(db);
    await runScript(db, buildMigrationSql("test", BASE));
    await runScript(db, SEED);
    await runScript(db, buildMigrationSql("public", BASE, { record: true }));
    await runScript(db, buildMigrationSql("test", SECOND));
  }, TIMEOUT);
  afterAll(() => db.close());

  it("changes test first and leaves public alone", async () => {
    const before = await readContent(db, "public");
    await callEveryFunction(db);
    expect(await readContent(db, "public")).toEqual(before);
    const { rows } = await db.query("select tablename from pg_policies where schemaname = 'public' and cmd = 'INSERT' and tablename = 'leads'");
    expect(rows).toHaveLength(2);
  });

  it("keeps the data in public", async () => {
    const before = await readContent(db, "public");
    await runScript(db, buildMigrationSql("public", SECOND));
    const after = await readContent(db, "public");
    expect(after.schema_migrations).toHaveLength(2);
    expect({ ...after, schema_migrations: before.schema_migrations }).toEqual(before);
  });

  it("ends with the same structure in both schemas", async () => {
    const live = await readStructure(db, "public");
    expect(await readStructure(db, "test")).toEqual(live);
    expect(live.policies.filter((policy) => /"tablename":"(leads|messages)"/.test(policy))).toHaveLength(2);
  });

  describe.each(SCHEMAS)("in %s", (schema) => {
    it("accepts everything the forms can send", async () => {
      for (const project_type of OLD_WEB.types) await insertAs(db, "anon", `${schema}.leads`, { ...lead, project_type });
      await insertAs(db, "anon", `${schema}.leads`, {
        ...lead,
        email: `${"a".repeat(195)}@b.cz`,
        name: "a".repeat(100),
        pages: OLD_WEB.pagesMax,
        extras: OLD_WEB.extras,
        rush: true,
      });
      for (const topic of CONTACT_TOPICS) await insertAs(db, "anon", `${schema}.messages`, { ...message, topic });
      await insertAs(db, "anon", `${schema}.messages`, { ...message, name: "Žaneta", message: "ž".repeat(MESSAGE_MAX) });
    });

    it.each([
      ["leads", { ...lead, source: "x" }],
      ["leads", { ...lead, status: "done" }],
      ["leads", { ...lead, project_type: "x" }],
      ["leads", { ...lead, email: "a@b" }],
      ["leads", { ...lead, email: "a".repeat(201) }],
      ["leads", { ...lead, name: "a".repeat(101) }],
      ["leads", { ...lead, pages: OLD_WEB.pagesMax + 1 }],
      ["leads", { ...lead, price_low: -1 }],
      ["leads", { ...lead, extras: Array(21).fill("x") }],
      ["messages", { ...message, source: "x" }],
      ["messages", { ...message, status: "done" }],
      ["messages", { ...message, topic: "x" }],
      ["messages", { ...message, message: "" }],
      ["messages", { ...message, message: "a".repeat(MESSAGE_MAX + 1) }],
    ])("rejects an invalid row in %s: %o", async (table, row) => {
      await expect(insertAs(db, "anon", `${schema}.${table}`, row)).rejects.toThrow("row-level security");
    });

    it("lets only the web call the writing functions", async () => {
      for (const signature of ["rate_limit_record(text)", "github_snapshot_save(jsonb)"]) {
        expect(await canExecute(db, "anon", `${schema}.${signature}`)).toBe(true);
        expect(await canExecute(db, "authenticated", `${schema}.${signature}`)).toBe(false);
      }
    });

    it("forgets attempts older than a day and still counts the new ones", async () => {
      const ip = "203.0.113.9";
      await db.exec(`truncate ${schema}.rate_limit_hits;
        insert into ${schema}.rate_limit_hits (ip, created_at) values ('old', now() - interval '25 hours'), ('kept', now() - interval '23 hours');`);
      const check = `select ${schema}.rate_limit_check($1, 600000, 2) as blocked`;
      await asRole(db, "anon", `select ${schema}.rate_limit_record($1)`, [ip]);
      expect(await asRole(db, "anon", check, [ip])).toEqual([{ blocked: false }]);
      await asRole(db, "anon", `select ${schema}.rate_limit_record($1)`, [ip]);
      expect(await asRole(db, "anon", check, [ip])).toEqual([{ blocked: true }]);
      const { rows } = await db.query(`select ip from ${schema}.rate_limit_hits order by id`);
      expect(rows).toEqual([{ ip: "kept" }, { ip }, { ip }]);
    });

    it("hides the list of migrations", async () => {
      for (const role of ["anon", "authenticated"] as const) {
        await expect(asRole(db, role, `select * from ${schema}.schema_migrations`)).rejects.toThrow("permission denied");
      }
      const { rows } = await db.query("select relrowsecurity as rls from pg_class where oid = $1::regclass", [`${schema}.schema_migrations`]);
      expect(rows).toEqual([{ rls: true }]);
    });
  });
});

describe("both schemas after the third migration", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = await openDatabase();
    await fillPublic(db);
    await runScript(db, buildMigrationSql("test", BASE));
    await runScript(db, buildMigrationSql("public", BASE, { record: true }));
    for (const schema of SCHEMAS) await runScript(db, buildMigrationSql(schema, SECOND));
    await runScript(db, buildMigrationSql("test", THIRD));
  }, TIMEOUT);
  afterAll(() => db.close());

  it("changes test first and leaves public alone", async () => {
    await insertAs(db, "anon", "test.leads", calculation());
    await expect(insertAs(db, "anon", "public.leads", calculation())).rejects.toThrow("does not exist");
  });

  it("keeps the rows in public and leaves their new columns empty", async () => {
    const old = "select id, email, project_type, pages, extras, price_label, price_low, yearly from public.leads";
    const before = (await db.query(old)).rows;
    await runScript(db, buildMigrationSql("public", THIRD));
    expect((await db.query(old)).rows).toEqual(before);
    const { rows } = await db.query("select pricing_version, one_time, owner_notified_at from public.leads");
    expect(rows).toEqual([{ pricing_version: null, one_time: null, owner_notified_at: null }]);
  });

  it("ends with the same structure in both schemas", async () => {
    expect(await readStructure(db, "test")).toEqual(await readStructure(db, "public"));
  });

  describe.each(SCHEMAS)("in %s", (schema) => {
    const table = `${schema}.leads`;

    it("AC-002.3 and AC-002.9 still accepts everything the old web sends", async () => {
      for (const project_type of OLD_WEB.types) await insertAs(db, "anon", table, { ...lead, project_type });
      await insertAs(db, "anon", table, { ...lead, name: "a".repeat(100), pages: OLD_WEB.pagesMax, extras: OLD_WEB.extras, rush: true });
    });

    it.each<[string, Partial<Selection>]>([
      ["START", { ...plain, base: "start" }],
      ["START on subscription", { ...plain, base: "start", payment: "subscription" }],
      ["BYZNYS", {}],
      ["app", { ...plain, base: "app" }],
      ["design only", { ...plain, base: "none", items: ["logo"] }],
      ["BYZNYS with every item", { items: PRICE_ITEMS.filter(({ group, quote, id }) => group !== "service" && !quote && id !== "brand").map(({ id }) => id), langs: 5 }],
    ])("AC-002.9 accepts %s", async (_name, part) => {
      await insertAs(db, "anon", table, calculation(part));
    });

    it("accepts the date of a found discount and up to 40 items", async () => {
      await insertAs(db, "anon", table, { ...calculation(), discount_found_at: new Date().toISOString(), extras: Array(40).fill("x") });
    });

    it.each([
      { project_type: "x" }, { extras: Array(41).fill("x") }, { extras: [Array(41).fill("x")] }, { langs: 6 }, { langs: -1 }, { care: "x" }, { payment: "x" },
      { one_time: -1 }, { one_time: 100_000_001 }, { yearly_price: -1 }, { yearly_price: 100_000_001 }, { monthly: -1 }, { monthly: 100_000_001 },
      { savings: {} }, { savings: [{ id: "x".repeat(2000), amount: 1 }] }, { pricing_version: "" }, { pricing_version: "x".repeat(21) },
      { discount_found_at: "2100-01-01T00:00:00Z" },
      { owner_notified_at: "2027-01-01T00:00:00Z" }, { owner_retry_at: "2027-01-01T00:00:00Z" },
    ])("rejects %o", async (part) => {
      await expect(insertAs(db, "anon", table, { ...calculation(), ...part })).rejects.toThrow("row-level security");
    });

    it("AC-002.5 refuses a second row with the same id", async () => {
      const row = calculation();
      await insertAs(db, "anon", table, row);
      await expect(insertAs(db, "anon", table, row)).rejects.toMatchObject({ code: "23505" });
    });

    it("still hides the rows from the public key", async () => {
      await expect(asRole(db, "anon", `select id from ${table}`)).rejects.toThrow("permission denied");
      await expect(asRole(db, "anon", `update ${table} set owner_notified_at = now()`)).rejects.toThrow("permission denied");
    });
  });
});

describe("both schemas after the fourth migration", () => {
  const KEYS: Record<Schema, string> = { test: "test-only-key", public: "public-only-key" };
  const FUNCTIONS = ["lead_retry_claim(text)", "lead_retry_mark(text,uuid)", "lead_retry_overdue(text)"];
  let db: PGlite;

  const addLead = async (schema: Schema, part: Record<string, unknown> = {}) => {
    const row = { ...calculation(), created_at: ago(30), ...part };
    const columns = Object.keys(row);
    const values = Object.values(row).map((value, index) => (columns[index] === "savings" ? JSON.stringify(value) : value));
    await db.query(`insert into ${schema}.leads (${columns.join(", ")}) values (${columns.map((_, index) => `$${index + 1}`).join(", ")})`, values);
    return row.id;
  };
  const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
  const claim = async (schema: Schema, key: unknown = KEYS[schema]) =>
    (await asRole<{ id: string }>(db, "anon", `select * from ${schema}.lead_retry_claim($1)`, [key])).map(({ id }) => id);
  const mark = (schema: Schema, id: string, key: unknown = KEYS[schema]) =>
    asRole(db, "anon", `select ${schema}.lead_retry_mark($1, $2)`, [key, id]);
  const overdue = async (schema: Schema, key: unknown = KEYS[schema]) =>
    (await asRole<{ late: boolean }>(db, "anon", `select ${schema}.lead_retry_overdue($1) as late`, [key]))[0].late;

  beforeAll(async () => {
    db = await openDatabase();
    await fillPublic(db);
    await runScript(db, buildMigrationSql("test", BASE));
    await runScript(db, buildMigrationSql("public", BASE, { record: true }));
    for (const file of [SECOND, THIRD, FOURTH]) for (const schema of SCHEMAS) await runScript(db, buildMigrationSql(schema, file));
  }, TIMEOUT);
  afterAll(() => db.close());

  it("ends with the same structure in both schemas", async () => {
    expect(await readStructure(db, "test")).toEqual(await readStructure(db, "public"));
  });

  it("contains no fingerprint of a key", () => {
    expect(readFileSync(`${DIR}/${FOURTH}`, "utf8")).not.toMatch(/insert\s+into|[0-9a-f]{64}/i);
  });

  it("AC-002.7 refuses every key until the fingerprint is stored", async () => {
    for (const schema of SCHEMAS) {
      await expect(claim(schema)).rejects.toMatchObject({ code: "42501" });
      await expect(overdue(schema)).rejects.toMatchObject({ code: "42501" });
    }
  });

  describe.each(SCHEMAS)("in %s", (schema) => {
    beforeAll(async () => {
      await db.query(`insert into ${schema}.lead_retry_key (key_hash) values (sha256(convert_to($1, 'UTF8')))`, [KEYS[schema]]);
    });
    beforeEach(() => db.exec(`truncate ${schema}.leads`));

    it.each([["no key", null], ["an empty key", ""], ["a wrong key", "wrong"], ["the key of the other schema", KEYS[schema === "test" ? "public" : "test"]]])(
      "AC-002.7 reads and changes nothing with %s",
      async (_name, key) => {
        const id = await addLead(schema, { created_at: ago(90) });
        const before = (await db.query(`select * from ${schema}.leads`)).rows;
        await expect(claim(schema, key)).rejects.toMatchObject({ code: "42501" });
        await expect(mark(schema, id, key)).rejects.toMatchObject({ code: "42501" });
        await expect(overdue(schema, key)).rejects.toMatchObject({ code: "42501" });
        expect((await db.query(`select * from ${schema}.leads`)).rows).toEqual(before);
      }
    );

    it("AC-002.7 hides the leads and the fingerprint from the public key", async () => {
      for (const role of ["anon", "authenticated", "service_role"] as const) {
        for (const sql of ["select * from", "delete from", "truncate"]) {
          await expect(asRole(db, role, `${sql} ${schema}.lead_retry_key`)).rejects.toThrow("permission denied");
        }
        await expect(asRole(db, role, `update ${schema}.lead_retry_key set key_hash = sha256('x')`)).rejects.toThrow("permission denied");
        await expect(asRole(db, role, `insert into ${schema}.lead_retry_key (key_hash) values (sha256('x'))`)).rejects.toThrow("permission denied");
      }
      await expect(asRole(db, "anon", `select * from ${schema}.leads`)).rejects.toThrow("permission denied");
      await expect(asRole(db, "anon", `update ${schema}.leads set owner_notified_at = now()`)).rejects.toThrow("permission denied");
      await expect(insertAs(db, "anon", `${schema}.leads`, { ...calculation(), owner_notified_at: ago(0) })).rejects.toThrow("row-level security");
      const { rows } = await db.query("select relrowsecurity as rls from pg_class where oid = $1::regclass", [`${schema}.lead_retry_key`]);
      expect(rows).toEqual([{ rls: true }]);
    });

    it("AC-002.7 lets only the web call the functions", async () => {
      for (const signature of FUNCTIONS) {
        expect(await canExecute(db, "anon", `${schema}.${signature}`)).toBe(true);
        for (const role of ["authenticated", "service_role"] as const) expect(await canExecute(db, role, `${schema}.${signature}`)).toBe(false);
      }
      const { rows } = await db.query<{ acl: string }>(
        "select proacl::text as acl from pg_proc where pronamespace = $1::regnamespace and proname like 'lead_retry_%'", [schema]);
      expect(rows).toHaveLength(FUNCTIONS.length);
      for (const { acl } of rows) expect(acl).not.toMatch(/[{,]=/);
    });

    it("keeps only one fingerprint of the right length", async () => {
      await expect(db.query(`insert into ${schema}.lead_retry_key (id, key_hash) values (2, sha256('x'))`)).rejects.toThrow("singleton");
      await expect(db.query(`update ${schema}.lead_retry_key set key_hash = 'short'`)).rejects.toThrow("length");
      await expect(db.query(`update ${schema}.lead_retry_key set key_hash = sha256('')`)).rejects.toThrow("not_empty");
    });

    it("lets the public key choose neither the time, a broken saving nor an endless text", async () => {
      const add = (part: Record<string, unknown>) => insertAs(db, "anon", `${schema}.leads`, { ...calculation(), ...part });
      await add({ extras: PRICE_ITEMS.map(({ id }) => id).slice(0, 40), price_label: "x".repeat(200) });
      await add({ savings: JSON.stringify([{ id: "x", amount: 1 }]) });
      for (const part of [{ created_at: ago(30) }, { created_at: ago(-30) }, { savings: "[null]" }, { savings: '[{"id": "x", "amount": 1}, 5]' }, { extras: ["x".repeat(1001)] }, { price_label: "x".repeat(201) }]) {
        await expect(add(part)).rejects.toThrow("row-level security");
      }
    });

    it("still accepts what the old web sends", async () => {
      await insertAs(db, "anon", `${schema}.leads`, lead);
    });

    it("binds the functions to its own tables", async () => {
      const { rows } = await db.query<{ config: string[] }>(
        "select proconfig as config from pg_proc where pronamespace = $1::regnamespace and proname like 'lead_retry_%'", [schema]);
      expect(rows).toEqual(FUNCTIONS.map(() => ({ config: [`search_path=${schema}, pg_temp`] })));
    });

    it("AC-002.4 hands over a waiting calculation once and blocks it for 10 minutes", async () => {
      const id = await addLead(schema);
      expect(await claim(schema)).toEqual([id]);
      expect(await claim(schema)).toEqual([]);
      await db.exec(`update ${schema}.leads set owner_retry_at = now() - interval '9 minutes'`);
      expect(await claim(schema)).toEqual([]);
      await db.exec(`update ${schema}.leads set owner_retry_at = now() - interval '11 minutes'`);
      expect(await claim(schema)).toEqual([id]);
    });

    it("AC-002.4 never hands over a marked calculation and keeps the first time", async () => {
      const id = await addLead(schema);
      await mark(schema, id);
      expect(await claim(schema)).toEqual([]);
      const read = async () => (await db.query<{ at: Date }>(`select owner_notified_at as at from ${schema}.leads`)).rows[0].at;
      const first = await read();
      expect(first).toBeInstanceOf(Date);
      await mark(schema, id);
      expect(await read()).toEqual(first);
    });

    it("skips new calculations and rows of the old web", async () => {
      await addLead(schema, { created_at: ago(4) });
      await addLead(schema, { pricing_version: null, created_at: ago(90) });
      expect(await claim(schema)).toEqual([]);
      expect(await overdue(schema)).toBe(false);
    });

    it("hands over at most 10, untried first and then the longest waiting", async () => {
      const late = await addLead(schema, { created_at: ago(200), owner_retry_at: ago(15) });
      const later = await addLead(schema, { created_at: ago(100), owner_retry_at: ago(45) });
      const fresh: string[] = [];
      for (let index = 0; index < 9; index += 1) fresh.unshift(await addLead(schema, { created_at: ago(10 + index) }));
      expect(await claim(schema)).toEqual([...fresh, later]);
      expect(await claim(schema)).toEqual([late]);
    });

    it("returns what the e-mail needs", async () => {
      const id = await addLead(schema);
      const [row] = await asRole(db, "anon", `select * from ${schema}.lead_retry_claim($1)`, [KEYS[schema]]);
      expect(row).toMatchObject({ id, email: "a@b.cz", project_type: "byznys", pages: 12, extras: [], care: "obsah", payment: "once", rush: true, price_from: true, savings: [] });
      expect(row.one_time).toBeGreaterThan(0);
      expect(row).not.toHaveProperty("status");
    });

    it("AC-002.10 reports a calculation waiting over an hour until it is marked", async () => {
      const id = await addLead(schema, { created_at: ago(59) });
      expect(await overdue(schema)).toBe(false);
      await db.query(`update ${schema}.leads set created_at = $1`, [ago(61)]);
      expect(await overdue(schema)).toBe(true);
      await claim(schema);
      expect(await overdue(schema)).toBe(true);
      await mark(schema, id);
      expect(await overdue(schema)).toBe(false);
    });
  });
});

describe("both schemas after the fifth migration", () => {
  const OLD_TOPICS = ["Spolupráce", "Projekt na míru", "Konzultace", "Dotaz", "Něco jiného"];
  const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
  const question = { source: "dotazy", name: null, email: "a@b.cz", topic: "Dotaz", message: "x", status: "new" };
  const phoneQuestion = { ...question, email: null, phone: "+420774377630", call_window: "vecer" };
  const call = { ...question, source: "hovor", email: null, phone: "+420774377630", call_at: inDays(3), message: "Hovor v pondělí v 15:30" };
  const leadsOnly = async (db: PGlite, schema: Schema) =>
    Object.values(await readStructure(db, schema)).flat().filter((line) => /"(relname|tablename)":"leads"/.test(line));
  let db: PGlite;
  let leadsBefore: string[];

  beforeAll(async () => {
    db = await openDatabase();
    await fillPublic(db);
    await runScript(db, buildMigrationSql("test", BASE));
    await runScript(db, buildMigrationSql("public", BASE, { record: true }));
    for (const file of [SECOND, THIRD, FOURTH]) for (const schema of SCHEMAS) await runScript(db, buildMigrationSql(schema, file));
    leadsBefore = await leadsOnly(db, "public");
    await runScript(db, buildMigrationSql("test", FIFTH));
  }, TIMEOUT);
  afterAll(() => db.close());

  it("changes test first and leaves public alone", async () => {
    await insertAs(db, "anon", "test.messages", phoneQuestion);
    await expect(insertAs(db, "anon", "public.messages", phoneQuestion)).rejects.toThrow("does not exist");
  });

  it("keeps the rows in public and leaves their new columns empty", async () => {
    const old = "select id, created_at, source, name, email, topic, message, status from public.messages";
    const before = [(await db.query(old)).rows, (await readContent(db, "public")).leads];
    await runScript(db, buildMigrationSql("public", FIFTH));
    expect([(await db.query(old)).rows, (await readContent(db, "public")).leads]).toEqual(before);
    const { rows } = await db.query("select phone, call_window, call_at from public.messages");
    expect(rows).toEqual([{ phone: null, call_window: null, call_at: null }]);
  });

  it("ends with the same structure in both schemas", async () => {
    expect(await readStructure(db, "test")).toEqual(await readStructure(db, "public"));
  });

  describe.each(SCHEMAS)("in %s", (schema) => {
    const table = `${schema}.messages`;

    it("leaves leads as they were", async () => {
      expect(leadsBefore.length).toBeGreaterThan(0);
      expect(await leadsOnly(db, schema)).toEqual(leadsBefore);
      await insertAs(db, "anon", `${schema}.leads`, lead);
      await insertAs(db, "anon", `${schema}.leads`, calculation());
    });

    it("AC-016.8 still accepts everything the old web sends", async () => {
      for (const topic of OLD_TOPICS) await insertAs(db, "anon", table, { ...question, topic });
      await insertAs(db, "anon", table, { ...question, email: `${"a".repeat(195)}@b.cz`, name: "ž".repeat(100), message: "ž".repeat(2000) });
    });

    it("AC-016.8 refuses a row without an e-mail and a phone", async () => {
      await expect(insertAs(db, "anon", table, { ...question, email: null })).rejects.toThrow("row-level security");
      await expect(insertAs(db, "anon", table, { ...question, email: "" })).rejects.toThrow("row-level security");
    });

    it("accepts a question with only a phone, or with both contacts", async () => {
      for (const call_window of ["odpoledne", "vecer", "kdykoliv", null]) await insertAs(db, "anon", table, { ...phoneQuestion, call_window });
      await insertAs(db, "anon", table, { ...phoneQuestion, email: "a@b.cz", phone: "+123456789012345" });
      await insertAs(db, "anon", table, { ...phoneQuestion, phone: "+712345" });
    });

    it("accepts a call up to 14 days ahead", async () => {
      await insertAs(db, "anon", table, call);
      await insertAs(db, "anon", table, { ...call, call_at: inDays(14.8) });
    });

    it.each([
      { phone: null }, { phone: null, email: "a@b.cz" }, { call_at: null }, { call_at: inDays(-1) }, { call_at: inDays(16) },
      { topic: "x" }, { message: "" }, { status: "done" },
    ])("rejects a call with %o", async (part) => {
      await expect(insertAs(db, "anon", table, { ...call, ...part })).rejects.toThrow("row-level security");
    });

    it.each([
      { phone: "" }, { phone: "774377630" }, { phone: "+420 774 377 630" }, { phone: "+0774377630" }, { phone: "+420abc" }, { phone: "+42077\n" },
      { phone: "+1234567890123456" }, { phone: "+12345" }, { call_window: "" }, { call_window: "rano" },
      { email: "a@b" }, { email: "x" }, { email: "a b@c.cz" }, { email: `${"a".repeat(196)}@b.cz` },
      { source: "x" }, { source: null }, { name: "a".repeat(101) }, { message: "a".repeat(2001) },
    ])("rejects a question with %o", async (part) => {
      await expect(insertAs(db, "anon", table, { ...phoneQuestion, ...part })).rejects.toThrow(/row-level security|not-null/);
    });

    it("AC-016.7 refuses a second row with the same id", async () => {
      for (const row of [{ ...phoneQuestion, id: crypto.randomUUID() }, { ...call, id: crypto.randomUUID() }]) {
        await insertAs(db, "anon", table, row);
        await expect(insertAs(db, "anon", table, row)).rejects.toMatchObject({ code: "23505" });
      }
    });

    it("still hides the rows from everyone on the web", async () => {
      for (const role of ["anon", "authenticated"] as const) {
        await expect(asRole(db, role, `select phone from ${table}`)).rejects.toThrow("permission denied");
        await expect(asRole(db, role, `update ${table} set phone = null`)).rejects.toThrow("permission denied");
        await expect(asRole(db, role, `delete from ${table}`)).rejects.toThrow("permission denied");
      }
      await expect(insertAs(db, "authenticated", table, question)).rejects.toThrow("permission denied");
    });
  });
});

describe("the sixth migration turns the offer off", () => {
  it("switches the row and the default, and keeps the texts", async () => {
    const db = await openDatabase();
    await fillPublic(db);
    await runScript(db, buildMigrationSql("test", BASE));
    for (const file of [SECOND, THIRD, FOURTH, FIFTH]) await runScript(db, buildMigrationSql("test", file));
    await db.exec("insert into test.site_settings (id, promo_enabled, promo_cta) values (1, true, 'Uplatnit slevu')");
    await runScript(db, buildMigrationSql("test", SIXTH));
    expect((await db.query("select promo_enabled, promo_cta from test.site_settings")).rows).toEqual([{ promo_enabled: false, promo_cta: "Uplatnit slevu" }]);
    await db.exec("delete from test.site_settings; insert into test.site_settings (id) values (1)");
    expect((await db.query("select promo_enabled from test.site_settings")).rows).toEqual([{ promo_enabled: false }]);
    await db.close();
  }, TIMEOUT);
});

describe("both schemas after the seventh migration", () => {
  const KEY = "test-only-key";
  const claim = (db: PGlite, schema: Schema, key: string) => asRole(db, "anon", `select * from ${schema}.lead_retry_claim($1)`, [key]);
  const readFunctions = async (db: PGlite, schema: Schema) =>
    (await db.query("select proname, prosecdef, proacl::text, proconfig, pg_get_function_result(oid) as result from pg_proc where pronamespace = $1::regnamespace and proname like 'lead_retry_%' order by 1", [schema])).rows as Record<string, unknown>[];
  let db: PGlite;
  let before: Record<string, unknown>[];

  beforeAll(async () => {
    db = await openDatabase();
    await fillPublic(db);
    await runScript(db, buildMigrationSql("test", BASE));
    await runScript(db, buildMigrationSql("public", BASE, { record: true }));
    for (const file of [SECOND, THIRD, FOURTH, FIFTH, SIXTH]) for (const schema of SCHEMAS) await runScript(db, buildMigrationSql(schema, file));
    before = await readFunctions(db, "public");
    await runScript(db, buildMigrationSql("test", SEVENTH));
  }, TIMEOUT);
  afterAll(() => db.close());

  it("changes test first and leaves public alone", async () => {
    await insertAs(db, "anon", "test.leads", { ...calculation(), note: "x" });
    await expect(insertAs(db, "anon", "public.leads", { ...calculation(), note: "x" })).rejects.toThrow("does not exist");
  });

  it("keeps the rows in public and leaves the note empty", async () => {
    const old = (await readContent(db, "public")).leads;
    await runScript(db, buildMigrationSql("public", SEVENTH));
    expect(old.length).toBeGreaterThan(0);
    const { rows } = await db.query<{ note: unknown }>("select note from public.leads");
    expect(rows).toEqual(old.map(() => ({ note: null })));
  });

  it("ends with the same structure in both schemas", async () => {
    expect(await readStructure(db, "test")).toEqual(await readStructure(db, "public"));
  });

  describe.each(SCHEMAS)("in %s", (schema) => {
    const table = `${schema}.leads`;
    const add = (part: Record<string, unknown> = {}) => insertAs(db, "anon", table, { ...calculation(), ...part });

    it("accepts a calculation without a note and with a note up to the limit of the form", async () => {
      await add();
      await add({ note: "x" });
      await add({ note: "ž".repeat(NOTE_MAX) });
    });

    it("still accepts everything the old web sends", async () => {
      for (const project_type of OLD_WEB.types) await insertAs(db, "anon", table, { ...lead, project_type });
      await insertAs(db, "anon", table, { ...lead, name: "a".repeat(100), pages: OLD_WEB.pagesMax, extras: OLD_WEB.extras, rush: true });
    });

    it.each([
      { note: "" }, { note: "a".repeat(NOTE_MAX + 1) }, { source: "x" }, { status: "done" }, { project_type: "x" }, { email: "a@b" }, { name: "a".repeat(101) },
      { pages: 13 }, { price_low: -1 }, { extras: Array(41).fill("x") }, { extras: ["x".repeat(1001)] }, { price_label: "x".repeat(201) }, { langs: 6 },
      { care: "x" }, { payment: "x" }, { one_time: -1 }, { yearly_price: -1 }, { monthly: -1 }, { savings: "[null]" }, { discount_found_at: "2100-01-01T00:00:00Z" },
      { pricing_version: "" }, { created_at: "2026-01-01T00:00:00Z" }, { owner_notified_at: "2027-01-01T00:00:00Z" }, { owner_retry_at: "2027-01-01T00:00:00Z" },
    ])("rejects %o", async (part) => {
      await expect(add(part)).rejects.toThrow("row-level security");
    });

    it("still hides the rows from the public key", async () => {
      await expect(asRole(db, "anon", `select note from ${table}`)).rejects.toThrow("permission denied");
      await expect(asRole(db, "anon", `update ${table} set note = null`)).rejects.toThrow("permission denied");
    });

    it("leaves the rights and the safe setting of the retry functions as they were", async () => {
      const plain = (rows: Record<string, unknown>[]) =>
        rows.map((row) => ({ ...row, result: undefined, proconfig: String(row.proconfig).replace(/search_path=\w+/, "search_path") }));
      expect(before).toHaveLength(3);
      expect(plain(await readFunctions(db, schema))).toEqual(plain(before));
      for (const role of ["authenticated", "service_role"] as const) expect(await canExecute(db, role, `${schema}.lead_retry_claim(text)`)).toBe(false);
    });

    it("AC-002.7 hands the note over only with the key", async () => {
      await db.query(`insert into ${schema}.lead_retry_key (key_hash) values (sha256(convert_to($1, 'UTF8')))`, [KEY]);
      await db.exec(`truncate ${table}`);
      await add({ note: "Adresa webu" });
      await db.exec(`update ${table} set created_at = now() - interval '30 minutes'`);
      await expect(claim(db, schema, "wrong")).rejects.toMatchObject({ code: "42501" });
      expect(await claim(db, schema, KEY)).toEqual([expect.objectContaining({ email: "a@b.cz", note: "Adresa webu", price_from: true })]);
      expect(await claim(db, schema, KEY)).toEqual([]);
    });
  });
});