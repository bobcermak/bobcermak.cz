import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

export type Schema = "test" | "public";
export type Role = "anon" | "authenticated" | "service_role";
type Row = Record<string, unknown>;

const NOT_SHARED = "'keepalive', 'schema_migrations'";
const STRUCTURE: Record<string, string> = {
  tables: `select c.relname, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.relowner::regrole::text as owner
    from pg_class c where c.relnamespace = $1::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'S') and c.relname not in (${NOT_SHARED})`,
  columns: `select c.relname, a.attnum, a.attname, format_type(a.atttypid, a.atttypmod) as type, a.attnotnull, a.attidentity, a.attgenerated,
      a.attacl::text, pg_get_expr(d.adbin, d.adrelid) as fallback
    from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
    left join pg_attrdef d on d.adrelid = c.oid and d.adnum = a.attnum
    where c.relnamespace = $1::regnamespace and c.relkind = 'r' and c.relname not in (${NOT_SHARED})`,
  constraints: `select c.relname, k.conname, pg_get_constraintdef(k.oid) as definition
    from pg_constraint k join pg_class c on c.oid = k.conrelid
    where c.relnamespace = $1::regnamespace and c.relname not in (${NOT_SHARED})`,
  indexes: `select tablename, indexdef from pg_indexes where schemaname = $1 and tablename not in (${NOT_SHARED})`,
  policies: `select tablename, policyname, permissive, roles::text, cmd, qual, with_check
    from pg_policies where schemaname = $1 and tablename not in (${NOT_SHARED})`,
  triggers: `select c.relname, t.tgname, t.tgenabled, pg_get_triggerdef(t.oid) as definition
    from pg_trigger t join pg_class c on c.oid = t.tgrelid where c.relnamespace = $1::regnamespace and not t.tgisinternal`,
  functions: `select p.oid::regprocedure::text as signature, p.proowner::regrole::text as owner, p.prosecdef, p.provolatile,
      p.prorettype::regtype::text as returns, p.prosrc
    from pg_proc p where p.pronamespace = $1::regnamespace`,
  relationGrants: `select c.relname, g.grantee::regrole::text, g.privilege_type, g.is_grantable
    from pg_class c, aclexplode(coalesce(c.relacl, acldefault(case when c.relkind = 'S' then 's' else 'r' end::"char", c.relowner))) g
    where c.relnamespace = $1::regnamespace and c.relkind in ('r', 'S') and c.relname not in (${NOT_SHARED})`,
  functionGrants: `select p.oid::regprocedure::text as signature, g.grantee::regrole::text, g.privilege_type, g.is_grantable
    from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) g where p.pronamespace = $1::regnamespace`,
};

export const openDatabase = async () => {
  const db = await PGlite.create();
  await db.exec(readFileSync("tests/support/publicSchema.sql", "utf8").replaceAll("\r\n", "\n"));
  return db;
};
export const runScript = async (db: PGlite, sql: string) => {
  try {
    await db.exec(sql);
  } catch (error) {
    await db.exec("rollback");
    throw error;
  }
};
export const asRole = async <T extends Row>(db: PGlite, role: Role, sql: string, params: unknown[] = []) => {
  await db.exec(`set role ${role}`);
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec("reset role");
  }
};
export const insertAs = (db: PGlite, role: Role, table: string, row: Row) => {
  const columns = Object.keys(row);
  const values = columns.map((_, index) => `$${index + 1}`);
  return asRole(db, role, `insert into ${table} (${columns.join(", ")}) values (${values.join(", ")})`, Object.values(row));
};
// Describes everything in a schema without its name, so two schemas can be compared
export const readStructure = async (db: PGlite, schema: Schema) => {
  const structure: Record<string, string[]> = {};
  for (const [part, sql] of Object.entries(STRUCTURE)) {
    const { rows } = await db.query<Row>(sql, [schema]);
    structure[part] = rows.map((row) => JSON.stringify(row).replaceAll(`${schema}.`, "")).sort();
  }
  return structure;
};
export const readContent = async (db: PGlite, schema: Schema) => {
  const { rows } = await db.query<{ tablename: string }>("select tablename from pg_tables where schemaname = $1 order by 1", [schema]);
  const content: Record<string, string[]> = {};
  for (const { tablename } of rows) {
    const table = await db.query<{ line: string }>(`select t::text as line from ${schema}.${tablename} t order by 1`);
    content[tablename] = table.rows.map(({ line }) => line);
  }
  return content;
};