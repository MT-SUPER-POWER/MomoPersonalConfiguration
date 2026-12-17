import { Database } from "bun:sqlite";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { isDeepStrictEqual } from "node:util";

export type Layout = Record<string, unknown>;

export const LAYOUT_KEYS = [
  "views.customizations",
  "workbench.activity.pinnedViewlets2",
  "workbench.auxiliarybar.pinnedPanels",
  "workbench.auxiliaryactivity.pinnedViewlets2",
  "workbench.panel.pinnedPanels",
  "workbench.explorer.views.state.hidden",
  "workbench.scm.views.state.hidden",
  "workbench.view.debug.state.hidden",
  "workbench.statusbar.hidden",
  "workbench.panel.alignment",
  "workbench.sideBar.size",
  "workbench.auxiliaryBar.size",
  "workbench.panel.size",
] as const;

const PINNED_KEYS = new Set<string>([
  "workbench.activity.pinnedViewlets2",
  "workbench.auxiliarybar.pinnedPanels",
  "workbench.auxiliaryactivity.pinnedViewlets2",
  "workbench.panel.pinnedPanels",
]);

const JSON_KEYS = new Set<string>([
  "views.customizations",
  "workbench.statusbar.hidden",
  "workbench.explorer.views.state.hidden",
  "workbench.scm.views.state.hidden",
  "workbench.view.debug.state.hidden",
  ...PINNED_KEYS,
]);

const DYNAMIC_PREFIX = "workbench.views.service.";
const DYNAMIC_SUFFIX = ".state.hidden";

function hasItemTable(db: Database): boolean {
  return Boolean(
    db
      .query<{ name: string }, []>(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='ItemTable'",
      )
      .get(),
  );
}

function isJsonKey(key: string): boolean {
  return (
    JSON_KEYS.has(key) ||
    (key.startsWith(DYNAMIC_PREFIX) && key.endsWith(DYNAMIC_SUFFIX))
  );
}

function parseValue(key: string, raw: string): unknown {
  if (!isJsonKey(key)) return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function activeDynamicIds(customizations: unknown): Set<string> {
  const ids = new Set<string>();
  if (typeof customizations !== "object" || customizations === null) return ids;
  const locations = (customizations as Record<string, unknown>)
    .viewContainerLocations;
  if (typeof locations !== "object" || locations === null) return ids;
  for (const id of Object.keys(locations)) {
    if (id.startsWith(DYNAMIC_PREFIX)) ids.add(id);
  }
  return ids;
}

/** Read whitelisted UI layout keys (and referenced dynamic view containers) from state.vscdb. */
export function readLayout(dbFile: string): Layout | undefined {
  if (!existsSync(dbFile)) return undefined;
  const db = new Database(dbFile, { readonly: true });
  try {
    if (!hasItemTable(db)) return undefined;
    const placeholders = LAYOUT_KEYS.map(() => "?").join(", ");
    const rows = db
      .query<{ key: string; value: string }, string[]>(
        `SELECT key, CAST(value AS TEXT) AS value FROM ItemTable WHERE key IN (${placeholders})`,
      )
      .all(...LAYOUT_KEYS);
    if (!rows.length) return undefined;

    const map = new Map<string, unknown>();
    for (const row of rows) {
      map.set(row.key, parseValue(row.key, row.value));
    }

    const dynamicIds = activeDynamicIds(map.get("views.customizations"));
    for (const id of dynamicIds) {
      const stateKey = id + DYNAMIC_SUFFIX;
      const row = db
        .query<{ value: string }, [string]>(
          "SELECT CAST(value AS TEXT) AS value FROM ItemTable WHERE key = ?",
        )
        .get(stateKey);
      if (row) map.set(stateKey, parseValue(stateKey, row.value));
    }

    for (const key of PINNED_KEYS) {
      const list = map.get(key);
      if (!Array.isArray(list)) continue;
      map.set(
        key,
        list.filter((item) => {
          const id =
            typeof item === "object" && item !== null
              ? (item as Record<string, unknown>).id
              : undefined;
          return (
            typeof id !== "string" ||
            !id.startsWith(DYNAMIC_PREFIX) ||
            dynamicIds.has(id)
          );
        }),
      );
    }

    if (!map.size) return undefined;
    return Object.fromEntries(
      [...map.entries()].sort(([a], [b]) => a.localeCompare(b)),
    );
  } finally {
    db.close();
  }
}

/** Serialize a layout value for storage in ItemTable. */
export function serializeLayoutValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value);
}

/** Return sorted layout keys in `layout` that are missing or differ from `dbFile`. */
export function diffLayout(dbFile: string, layout: Layout): string[] {
  const keys = Object.keys(layout).sort();
  if (!keys.length) return [];
  if (!existsSync(dbFile)) return keys;

  const db = new Database(dbFile, { readonly: true });
  try {
    if (!hasItemTable(db)) return keys;
    const placeholders = keys.map(() => "?").join(", ");
    const rows = db
      .query<{ key: string; value: string }, string[]>(
        `SELECT key, CAST(value AS TEXT) AS value FROM ItemTable WHERE key IN (${placeholders})`,
      )
      .all(...keys);
    const current = new Map(rows.map((r) => [r.key, r.value]));

    const changed: string[] = [];
    for (const key of keys) {
      const raw = current.get(key);
      if (raw === undefined) {
        changed.push(key);
        continue;
      }
      const expected = layout[key];
      if (typeof expected === "object" && expected !== null) {
        try {
          if (!isDeepStrictEqual(JSON.parse(raw), expected)) changed.push(key);
        } catch {
          changed.push(key);
        }
      } else if (raw !== serializeLayoutValue(expected)) {
        changed.push(key);
      }
    }
    return changed;
  } finally {
    db.close();
  }
}

/** Write whitelisted layout keys to `dbFile` if needed, backing up existing DB first. */
export function writeLayout(
  dbFile: string,
  layout: Layout,
  backupFile?: string,
): string[] {
  const changed = diffLayout(dbFile, layout);
  if (!changed.length) return [];

  if (existsSync(dbFile) && backupFile) {
    mkdirSync(dirname(backupFile), { recursive: true });
    copyFileSync(dbFile, backupFile);
  }

  mkdirSync(dirname(dbFile), { recursive: true });
  const db = new Database(dbFile);
  try {
    db.run(
      "CREATE TABLE IF NOT EXISTS ItemTable (key TEXT UNIQUE ON CONFLICT REPLACE, value BLOB)",
    );
    const ver = db
      .query<{ user_version: number }, []>("PRAGMA user_version")
      .get();
    if (!ver || ver.user_version === 0) {
      db.run("PRAGMA user_version = 1");
    }

    const tx = db.transaction(() => {
      if (Object.hasOwn(layout, "views.customizations")) {
        const activeStateKeys = new Set(
          [...activeDynamicIds(layout["views.customizations"])].map(
            (id) => id + DYNAMIC_SUFFIX,
          ),
        );
        const existingDynamic = db
          .query<{ key: string }, []>(
            `SELECT key FROM ItemTable WHERE key LIKE '${DYNAMIC_PREFIX}%${DYNAMIC_SUFFIX}'`,
          )
          .all();
        const del = db.query("DELETE FROM ItemTable WHERE key = ?");
        for (const row of existingDynamic) {
          if (
            !activeStateKeys.has(row.key) &&
            !Object.hasOwn(layout, row.key)
          ) {
            del.run(row.key);
          }
        }
      }

      const upsert = db.query(
        "INSERT OR REPLACE INTO ItemTable (key, value) VALUES (?, ?)",
      );
      for (const [key, value] of Object.entries(layout)) {
        upsert.run(key, serializeLayoutValue(value));
      }
    });
    tx();
    return changed;
  } finally {
    db.close();
  }
}

/** Check whether the target editor process is currently running. */
export function isEditorRunning(editor: "agy" | "vscode"): boolean {
  if (process.platform === "darwin") {
    const pattern =
      editor === "vscode"
        ? "/Visual Studio Code.app/Contents/MacOS/Code"
        : "/Antigravity IDE.app/Contents/MacOS/";
    return (
      Bun.spawnSync(["pgrep", "-f", pattern], {
        stdout: "ignore",
        stderr: "ignore",
      }).exitCode === 0
    );
  }
  if (process.platform === "win32") {
    const image = editor === "vscode" ? "Code.exe" : "Antigravity IDE.exe";
    const res = Bun.spawnSync(
      ["tasklist", "/FI", `IMAGENAME eq ${image}`, "/NH"],
      {
        stdout: "pipe",
        stderr: "ignore",
        windowsHide: true,
      },
    );
    if (res.exitCode !== 0) return false;
    return res.stdout.toString().toLowerCase().includes(image.toLowerCase());
  }
  const proc = editor === "vscode" ? "code" : "antigravity-ide";
  return (
    Bun.spawnSync(["pgrep", "-x", proc], {
      stdout: "ignore",
      stderr: "ignore",
    }).exitCode === 0
  );
}
