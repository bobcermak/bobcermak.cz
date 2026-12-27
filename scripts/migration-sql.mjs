import { readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("../supabase/migrations/", import.meta.url));
const FILE_NAME = /^\d{4}_[a-z0-9_]+\.sql$/;
const CREATE_TEST = `create schema if not exists test;
grant usage on schema test to anon, authenticated, service_role;
alter default privileges in schema test grant all on tables to anon, authenticated, service_role;
alter default privileges in schema test grant all on functions to anon, authenticated, service_role;
alter default privileges in schema test grant all on sequences to anon, authenticated, service_role;
`;

const findMigration = (file) => {
  const files = readdirSync(DIR).filter((name) => FILE_NAME.test(name)).sort();
  const index = files.indexOf(basename(file));
  if (index < 0) throw new Error(`${file} is not a file in supabase/migrations`);
  return { name: files[index], earlier: files.slice(0, index), isBase: index === 0 };
};

// Builds one transaction for the Supabase SQL Editor that applies a migration to one schema, or only records it
export const buildMigrationSql = (schema, file, { record = false } = {}) => {
  if (schema !== "test" && schema !== "public") throw new Error(`Unknown schema "${schema}", use test or public`);
  const { name, earlier, isBase } = findMigration(file);
  if (isBase && schema === "public" && !record) throw new Error(`${name} runs only in test, use --record for public`);
  if (record && !(isBase && schema === "public")) throw new Error("--record is only for the first file in public");
  const content = record ? "" : `${readFileSync(resolve(DIR, name), "utf8").replaceAll("\r\n", "\n").trim()}\n\n`;
  const earlierList = earlier.map((item) => `'${item}'`).join(", ");
  return `begin;
set local lock_timeout = '5s';
${schema === "test" ? CREATE_TEST : ""}set local search_path = ${schema}, pg_temp;

create table if not exists schema_migrations (
  file_name text primary key,
  applied_at timestamptz not null default now()
);
alter table schema_migrations enable row level security;
revoke all on schema_migrations from public, anon, authenticated;

do $check$
begin
  if 'ž—' <> U&'\\017E\\2014' then
    raise exception 'The text was damaged while copying, copy it again as UTF-8';
  end if;
  if exists (select 1 from schema_migrations where file_name = '${name}') then
    raise exception '${name} is already applied in ${schema}';
  end if;
  if (select count(*) from schema_migrations where file_name = any (array[${earlierList}]::text[])) <> ${earlier.length} then
    raise exception 'An earlier migration is missing in ${schema}';
  end if;
end;
$check$;

${content}insert into schema_migrations (file_name) values ('${name}');
notify pgrst, 'reload schema';
commit;`;
};

if (basename(process.argv[1] ?? "") === "migration-sql.mjs") {
  const args = process.argv.slice(2);
  const [schema, file, ...rest] = args.filter((arg) => arg !== "--record");
  try {
    if (!schema || !file || rest.length) throw new Error("Usage: node scripts/migration-sql.mjs <test|public> <file> [--record]");
    process.stdout.write(buildMigrationSql(schema, file, { record: args.includes("--record") }));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}