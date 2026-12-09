/**
 * Minimal in-memory stand-in for the Supabase query builder, for runner
 * tests only. Supports the subset the agent uses: select / insert /
 * update / upsert / delete with eq, neq, in, is, not(.., "is", null),
 * gte, lte, order, limit, single and maybeSingle. A table listed in
 * `missing` answers every query with an error, like a table that does
 * not exist yet. No network, no database.
 */

type Row = Record<string, any>;
type Filter = (row: Row) => boolean;

export interface FakeDb {
  tables: Record<string, Row[]>;
  from: (table: string) => any;
}

let idCounter = 0;

export function createFakeDb(
  tables: Record<string, Row[]>,
  options: { missing?: string[] } = {},
): FakeDb {
  const db: FakeDb = {
    tables,
    from(table: string) {
      return new Query(db, table, new Set(options.missing ?? []));
    },
  };
  return db;
}

class Query {
  private filters: Filter[] = [];
  private op: "select" | "insert" | "update" | "upsert" | "delete" = "select";
  private payload: Row[] = [];
  private patch: Row = {};
  private orderBy: { col: string; asc: boolean } | null = null;
  private max: number | null = null;
  private mode: "many" | "single" | "maybe" = "many";
  private head = false;
  private wantCount = false;
  private returning = false;

  constructor(
    private db: FakeDb,
    private table: string,
    private missing: Set<string>,
  ) {}

  select(_cols?: string, opts?: { count?: string; head?: boolean }) {
    if (this.op !== "select") this.returning = true;
    if (opts?.head) this.head = true;
    if (opts?.count) this.wantCount = true;
    return this;
  }
  insert(rows: Row | Row[]) {
    this.op = "insert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }
  upsert(rows: Row | Row[]) {
    this.op = "upsert";
    this.payload = Array.isArray(rows) ? rows : [rows];
    return this;
  }
  update(patch: Row) {
    this.op = "update";
    this.patch = patch;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  eq(col: string, val: unknown) {
    this.filters.push((r) => r[col] === val);
    return this;
  }
  neq(col: string, val: unknown) {
    this.filters.push((r) => r[col] !== val);
    return this;
  }
  in(col: string, vals: unknown[]) {
    this.filters.push((r) => vals.includes(r[col]));
    return this;
  }
  is(col: string, val: null) {
    this.filters.push((r) => (r[col] ?? null) === val);
    return this;
  }
  not(col: string, op: string, val: unknown) {
    if (op === "is") this.filters.push((r) => (r[col] ?? null) !== val);
    else this.filters.push((r) => r[col] !== val);
    return this;
  }
  gte(col: string, val: any) {
    this.filters.push((r) => r[col] >= val);
    return this;
  }
  lte(col: string, val: any) {
    this.filters.push((r) => r[col] <= val);
    return this;
  }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orderBy = { col, asc: opts?.ascending !== false };
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  single() {
    this.mode = "single";
    return this;
  }
  maybeSingle() {
    this.mode = "maybe";
    return this;
  }

  then(resolve: (v: any) => any, reject?: (e: any) => any) {
    try {
      return Promise.resolve(this.run()).then(resolve, reject);
    } catch (err) {
      return Promise.reject(err).then(resolve, reject);
    }
  }

  private run() {
    if (this.missing.has(this.table)) {
      return {
        data: null,
        error: { message: `relation "public.${this.table}" does not exist`, code: "42P01" },
        count: null,
      };
    }
    const rows = (this.db.tables[this.table] ??= []);
    const match = (r: Row) => this.filters.every((f) => f(r));
    let out: Row[] = [];

    if (this.op === "insert" || this.op === "upsert") {
      out = this.payload.map((p) => ({ id: p.id ?? `fake-${++idCounter}`, ...p }));
      rows.push(...out);
    } else if (this.op === "update") {
      out = rows.filter(match);
      for (const r of out) Object.assign(r, this.patch);
    } else if (this.op === "delete") {
      out = rows.filter(match);
      this.db.tables[this.table] = rows.filter((r) => !match(r));
    } else {
      out = rows.filter(match);
    }

    if (this.orderBy) {
      const { col, asc } = this.orderBy;
      out = [...out].sort((a, b) => (a[col] < b[col] ? -1 : a[col] > b[col] ? 1 : 0) * (asc ? 1 : -1));
    }
    if (this.max !== null) out = out.slice(0, this.max);

    const count = this.wantCount ? out.length : null;
    if (this.head) return { data: null, error: null, count };
    if (this.op !== "select" && !this.returning) return { data: null, error: null, count };
    if (this.mode === "single") {
      return out.length === 1
        ? { data: out[0], error: null, count }
        : { data: null, error: { message: "expected one row" }, count };
    }
    if (this.mode === "maybe") return { data: out[0] ?? null, error: null, count };
    return { data: out, error: null, count };
  }
}
