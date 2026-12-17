import { Database } from "bun:sqlite";
import { afterAll, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { diffLayout, readLayout, writeLayout, type Layout } from "./layout";

const root = join(import.meta.dir, "..");
const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterAll(() => {
  for (const dir of tempDirs) {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("writeLayout 创建新 state.vscdb 并设置 user_version 与全部布局键", () => {
  const dir = makeTempDir("momo-layout-new-");
  const dbFile = join(dir, "globalStorage/state.vscdb");
  const layout: Layout = {
    "views.customizations": {
      viewContainerLocations: {
        "workbench.view.extension.todo-tree-container": 2,
        "workbench.views.service.auxiliarybar.1111": 2,
      },
      viewLocations: {
        outline: "workbench.views.service.auxiliarybar.1111",
      },
    },
    "workbench.auxiliarybar.pinnedPanels": [
      { id: "workbench.panel.chat", pinned: true, visible: false, order: 1 },
      {
        id: "workbench.views.service.auxiliarybar.1111",
        pinned: true,
        visible: false,
      },
    ],
    "workbench.panel.alignment": "center",
    "workbench.sideBar.size": "272",
    "workbench.views.service.auxiliarybar.1111.state.hidden": [
      { id: "outline", isHidden: false },
    ],
  };

  expect(diffLayout(dbFile, layout).length).toBe(5);
  const changed = writeLayout(dbFile, layout);
  expect(changed).toHaveLength(5);
  expect(diffLayout(dbFile, layout)).toEqual([]);

  const db = new Database(dbFile, { readonly: true });
  try {
    const ver = db
      .query<{ user_version: number }, []>("PRAGMA user_version")
      .get();
    expect(ver?.user_version).toBe(1);
  } finally {
    db.close();
  }
  expect(readLayout(dbFile)).toEqual(layout);
});

test("writeLayout 保留无关密钥、生成备份并清理过期的动态容器状态", () => {
  const dir = makeTempDir("momo-layout-update-");
  const dbFile = join(dir, "state.vscdb");
  const backupFile = join(dir, "backup/state.vscdb");

  const db = new Database(dbFile);
  db.run(
    "CREATE TABLE ItemTable (key TEXT UNIQUE ON CONFLICT REPLACE, value BLOB)",
  );
  db.run("PRAGMA user_version = 1");
  db.query("INSERT INTO ItemTable (key, value) VALUES (?, ?)").run(
    "secret://test",
    "keep-me-safe",
  );
  db.query("INSERT INTO ItemTable (key, value) VALUES (?, ?)").run(
    "workbench.views.service.auxiliarybar.stale-id.state.hidden",
    JSON.stringify([{ id: "outline", isHidden: false }]),
  );
  db.query("INSERT INTO ItemTable (key, value) VALUES (?, ?)").run(
    "workbench.panel.alignment",
    "left",
  );
  db.close();

  const nextLayout: Layout = {
    "views.customizations": {
      viewContainerLocations: {
        "workbench.views.service.auxiliarybar.fresh-id": 2,
      },
      viewLocations: {
        outline: "workbench.views.service.auxiliarybar.fresh-id",
      },
    },
    "workbench.panel.alignment": "center",
    "workbench.views.service.auxiliarybar.fresh-id.state.hidden": [
      { id: "outline", isHidden: false },
    ],
  };

  const changed = writeLayout(dbFile, nextLayout, backupFile);
  expect(changed).toEqual([
    "views.customizations",
    "workbench.panel.alignment",
    "workbench.views.service.auxiliarybar.fresh-id.state.hidden",
  ]);
  expect(existsSync(backupFile)).toBe(true);
  expect(diffLayout(dbFile, nextLayout)).toEqual([]);

  const checkDb = new Database(dbFile, { readonly: true });
  try {
    const secret = checkDb
      .query<{ value: string }, []>(
        "SELECT CAST(value AS TEXT) AS value FROM ItemTable WHERE key = 'secret://test'",
      )
      .get();
    expect(secret?.value).toBe("keep-me-safe");

    const stale = checkDb
      .query<{ key: string }, []>(
        "SELECT key FROM ItemTable WHERE key = 'workbench.views.service.auxiliarybar.stale-id.state.hidden'",
      )
      .get();
    expect(stale).toBeNull();
  } finally {
    checkDb.close();
  }
});

test("readLayout 自动剔除 pinned 列表里已孤立的动态容器", () => {
  const dir = makeTempDir("momo-layout-prune-");
  const dbFile = join(dir, "state.vscdb");
  const db = new Database(dbFile);
  db.run(
    "CREATE TABLE ItemTable (key TEXT UNIQUE ON CONFLICT REPLACE, value BLOB)",
  );
  db.query("INSERT INTO ItemTable (key, value) VALUES (?, ?)").run(
    "views.customizations",
    JSON.stringify({
      viewContainerLocations: {
        "workbench.views.service.auxiliarybar.active": 2,
      },
    }),
  );
  db.query("INSERT INTO ItemTable (key, value) VALUES (?, ?)").run(
    "workbench.auxiliarybar.pinnedPanels",
    JSON.stringify([
      { id: "workbench.panel.chat", pinned: true },
      { id: "workbench.views.service.auxiliarybar.active", pinned: true },
      { id: "workbench.views.service.auxiliarybar.orphan", pinned: true },
    ]),
  );
  db.close();

  const layout = readLayout(dbFile);
  expect(layout?.["workbench.auxiliarybar.pinnedPanels"]).toEqual([
    { id: "workbench.panel.chat", pinned: true },
    { id: "workbench.views.service.auxiliarybar.active", pinned: true },
  ]);
});

test("sync.ts 在沙盒目录端到端同步 VS Code 配置与全部档案布局", () => {
  const sandbox = makeTempDir("momo-layout-sandbox-");

  const applyRes = Bun.spawnSync(
    [
      process.execPath,
      "--no-env-file",
      join(root, "sync.ts"),
      "vscode",
      "--sandbox",
      sandbox,
      "--skip-extensions",
      "--apply",
    ],
    { cwd: root, stdout: "pipe", stderr: "pipe" },
  );
  expect(applyRes.exitCode).toBe(0);

  const userDir = join(sandbox, "vscode/data/User");
  const defaultDb = join(userDir, "globalStorage/state.vscdb");
  expect(existsSync(defaultDb)).toBe(true);
  const defaultLayout = readLayout(defaultDb);
  expect(defaultLayout?.["views.customizations"]).toBeTruthy();
  expect(defaultLayout?.["workbench.auxiliarybar.pinnedPanels"]).toBeTruthy();

  const storage = JSON.parse(
    readFileSync(join(userDir, "globalStorage/storage.json"), "utf8"),
  );
  expect(storage.userDataProfiles.length).toBeGreaterThan(0);
  const firstProfileDb = join(
    userDir,
    "profiles",
    storage.userDataProfiles[0].location,
    "globalStorage/state.vscdb",
  );
  expect(existsSync(firstProfileDb)).toBe(true);
  const profileLayout = readLayout(firstProfileDb);
  expect(profileLayout?.["views.customizations"]).toBeTruthy();
  expect(profileLayout?.["workbench.auxiliarybar.pinnedPanels"]).toBeTruthy();

  const previewRes = Bun.spawnSync(
    [
      process.execPath,
      "--no-env-file",
      join(root, "sync.ts"),
      "vscode",
      "--sandbox",
      sandbox,
      "--skip-extensions",
    ],
    { cwd: root, stdout: "pipe", stderr: "pipe" },
  );
  expect(previewRes.exitCode).toBe(0);
  const output = previewRes.stdout.toString();
  expect(output).toContain("待更新文件 0");
  expect(output).toContain("+0 Profiles, +0 workspace links, 0 layout updates");
});

test("macOS 与 Windows 的 VS Code profiles.json 均包含干净的 defaults.layout", () => {
  for (const platform of ["macos", "windows"]) {
    const raw = readFileSync(
      join(root, "vscode", platform, "profiles.json"),
      "utf8",
    );
    expect(raw).not.toContain("secret://");
    expect(raw).not.toMatch(/\/Users\/|[A-Z]:[\\/]/);
    const data = JSON.parse(raw);
    expect(data.defaults.layout["views.customizations"]).toBeTruthy();
    expect(
      data.defaults.layout["workbench.auxiliarybar.pinnedPanels"],
    ).toBeTruthy();
  }
});
