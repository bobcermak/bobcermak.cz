import { readdirSync, readFileSync } from "node:fs";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildMigrationSql } from "../../scripts/migration-sql.mjs";
import { calculatorExtras, PAGES_MAX, PAGES_MIN, projectTypes } from "@/types/calculator";
import { CONTACT_TOPICS, MESSAGE_MAX } from "@/types/contact";
import { DEFAULT_SITE_SETTINGS } from "@/types/siteSettings";
import { asRole, insertAs, openDatabase, readContent, readStructure, runScript, type Role, type Schema } from "../support/migrationDb";

const DIR = "supabase/migrations";
const [BASE, SECOND] = readdirSync(DIR).sort();
const SEED = readFileSync("supabase/seed/test_site_settings.sql", "utf8");
const SCHEMAS: Schema[] = ["test", "public"];
const TIMEOUT = 60_000;

const lead = {
  source: "kalkulacka",
  email: "a@b.cz",
  name: null,
  project_type: "static",
  pages: PAGES_MIN,
  extras: [] as string[],
  rush: false,
  yearly: true,
  price_label: "5000 Kč",
  price_low: 5000,
  status: "new",
};
const message = { source: "dotazy", name: null, email: "a@b.cz", topic: CONTACT_TOPICS[0], message: "x", status: "new" };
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
    const texts = Object.entries(DEFAULT_SITE_SETTINGS).filter(([key]) => key !== "updatedAt" && key !== "heroAvailable");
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
      for (const { id } of projectTypes) await insertAs(db, "anon", `${schema}.leads`, { ...lead, project_type: id });
      await insertAs(db, "anon", `${schema}.leads`, {
        ...lead,
        email: `${"a".repeat(195)}@b.cz`,
        name: "a".repeat(100),
        pages: PAGES_MAX,
        extras: calculatorExtras.map(({ id }) => id),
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
      ["leads", { ...lead, pages: PAGES_MAX + 1 }],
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