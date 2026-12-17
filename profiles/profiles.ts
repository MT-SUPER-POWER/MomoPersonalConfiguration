import { Database } from "bun:sqlite";
import { randomBytes } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  renameSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { parseArgs, isDeepStrictEqual } from "node:util";
import { fileURLToPath, pathToFileURL } from "node:url";
import { editorDir, selectPlatform } from "./platform";
import {
  diffLayout,
  isEditorRunning,
  readLayout,
  writeLayout,
  type Layout,
} from "./layout";

const editors = {
  agy: ["Antigravity IDE", ".antigravity-ide", "antigravity-ide"],
  vscode: ["Code", ".vscode", "code"],
};
const defaultId = "__default__profile__";
const here = import.meta.dir;
const {
  positionals: [action, editor],
  values,
} = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: {
    apply: { type: "boolean" },
    sandbox: { type: "string" },
    platform: { type: "string" },
    "skip-extensions": { type: "boolean" },
  },
});
if (
  !["export", "restore"].includes(action) ||
  (editor !== "agy" && editor !== "vscode")
) {
  throw Error(
    "bun profiles.ts <export|restore> <agy|vscode> [--apply] [--sandbox DIR]",
  );
}
const [app, folder, command] = editors[editor];
const platform = selectPlatform(values);
if (action === "export" && values.platform)
  throw Error("导出只写当前系统目录，请移除 --platform");
const home = homedir();
const sandbox = values.sandbox && resolve(values.sandbox, editor);
const data = sandbox
  ? join(sandbox, "data")
  : join(
      process.env.APPDATA ||
        (process.platform === "darwin"
          ? join(home, "Library/Application Support")
          : join(home, ".config")),
      app,
    );
const extensionsDir = sandbox
  ? join(sandbox, "extensions")
  : join(home, folder, "extensions");
const user = join(data, "User");
const storageFile = join(user, "globalStorage/storage.json");
const catalog = join(
  editorDir(dirname(here), editor),
  platform,
  "profiles.json",
);
const privateFile = join(here, "local", platform, editor + ".json");
const read = (file: string) =>
  JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
function save(file: string, value: unknown) {
  mkdirSync(dirname(file), { recursive: true });
  const temp = file + "." + randomBytes(6).toString("hex") + ".tmp";
  writeFileSync(temp, JSON.stringify(value, null, 2) + "\n", { flag: "wx" });
  renameSync(temp, file);
}

type Profile = {
  name: string;
  icon?: string;
  share?: string[];
  settings?: Record<string, unknown>;
  layout?: Layout;
  extensions: string[];
  disabled?: string[];
};
type Native = {
  name: string;
  location: string;
  icon?: string;
  useDefaultFlags?: Record<string, boolean>;
};
type Extension = {
  identifier: { id: string };
  version: string;
  metadata?: { pinned?: boolean };
};
const storage = existsSync(storageFile) ? read(storageFile) : {};
const native: Native[] = storage.userDataProfiles ?? [];
const profiles = native.filter((p) => /^-?[a-f\d]+$/i.test(p.location));
const associations: Record<string, string> =
  storage.profileAssociations?.workspaces ?? {};

function snapshot(p?: Native): Profile {
  const dir = p ? join(user, "profiles", p.location) : user;
  const manifest = join(p ? dir : extensionsDir, "extensions.json");
  const entries: Extension[] = read(manifest);
  const dbFile = join(dir, "globalStorage/state.vscdb");
  let disabled: string[] = [];
  if (existsSync(dbFile)) {
    const db = new Database(dbFile, { readonly: true });
    try {
      const row = db
        .query<{ value: string }, []>(
          "SELECT value FROM ItemTable WHERE key='extensionsIdentifiers/disabled'",
        )
        .get();
      disabled = JSON.parse(row?.value ?? "[]")
        .map((item: { id: string }) => item.id.toLowerCase())
        .sort();
    } finally {
      db.close();
    }
  }
  const share = Object.keys(p?.useDefaultFlags ?? {})
    .filter((k) => p?.useDefaultFlags?.[k])
    .sort();
  const layout = readLayout(dbFile);
  const profile: Profile = {
    name: p?.name ?? "Default",
    icon: p?.icon,
    share: p ? share : undefined,
    ...(layout ? { layout } : {}),
    extensions: entries
      .map(
        (e) =>
          e.identifier.id.toLowerCase() +
          (e.metadata?.pinned ? "@" + e.version : ""),
      )
      .sort(),
    disabled: disabled.length ? disabled : undefined,
  };
  // 独立设置只导出明确允许的界面偏好。连接、密钥和机器路径不进入清单。
  const settings = join(dir, "settings.json");
  if (p && !share.includes("settings") && existsSync(settings)) {
    const input = Bun.JSONC.parse(readFileSync(settings, "utf8")) as Record<
      string,
      unknown
    >;
    const allowed = [
      "workbench.colorTheme",
      "workbench.iconTheme",
      "editor.accessibilitySupport",
      "accessibility.signals.chatResponseReceived",
      "accessibility.signals.chatUserActionRequired",
      "dbcode.history.enabled",
      "dbcode.resultLocation",
      "redhat.telemetry.enabled",
    ];
    profile.settings = Object.fromEntries(
      allowed.filter((k) => Object.hasOwn(input, k)).map((k) => [k, input[k]]),
    );
  }
  return profile;
}

if (action === "export") {
  if (!profiles.length) throw Error("没有找到自建 Profile，保留原清单。");
  const names = new Map(profiles.map((p) => [p.location, p.name]));
  const links: Record<string, string | null> = {};
  for (const [uri, id] of Object.entries(associations)) {
    if (!uri.startsWith("file:///") || (id !== defaultId && !names.has(id)))
      continue;
    const path = fileURLToPath(uri).replaceAll("\\", "/");
    const prefix = home.replaceAll("\\", "/") + "/";
    const inHome =
      process.platform === "win32"
        ? path.toLowerCase().startsWith(prefix.toLowerCase())
        : path.startsWith(prefix);
    const key = inHome ? "~/" + path.slice(prefix.length) : path;
    links[key] = names.get(id) ?? null;
  }
  const existing: { defaults?: Profile; profiles?: Profile[] } = existsSync(
    catalog,
  )
    ? read(catalog)
    : {};
  const existingLayouts = new Map(
    (existing.profiles ?? []).map((p) => [p.name, p.layout]),
  );
  const defaultsSnapshot = snapshot();
  const defaultsLayout = defaultsSnapshot.layout ?? existing.defaults?.layout;
  const defaults: Profile = {
    ...defaultsSnapshot,
    ...(defaultsLayout ? { layout: defaultsLayout } : {}),
  };
  const exportedProfiles = profiles.map((p) => {
    const snap = snapshot(p);
    const rawLayout = snap.layout ?? existingLayouts.get(snap.name);
    if (rawLayout && !isDeepStrictEqual(rawLayout, defaults.layout)) {
      snap.layout = rawLayout;
    } else {
      delete snap.layout;
    }
    return snap;
  });
  const result = { defaults, profiles: exportedProfiles };
  save(privateFile, links);
  save(catalog, result);
  console.log(
    app,
    profiles.length,
    "Profiles,",
    Object.keys(links).length,
    "workspace links",
  );
} else {
  const plan: { defaults: Profile; profiles: Profile[] } = read(catalog);
  const links: Record<string, string | null> = existsSync(privateFile)
    ? read(privateFile)
    : {};
  if (values.apply && !values["skip-extensions"] && !Bun.which(command))
    throw Error("找不到编辑器命令 " + command);
  const ids = new Map(profiles.map((p) => [p.name, p.location]));
  const additions: Native[] = [];
  for (const p of plan.profiles) {
    if (ids.has(p.name)) continue;
    const location = randomBytes(8).toString("hex");
    const flags = Object.fromEntries((p.share ?? []).map((k) => [k, true]));
    additions.push({
      name: p.name,
      location,
      icon: p.icon,
      useDefaultFlags: flags,
    });
    ids.set(p.name, location);
  }
  let linked = 0;
  let skipped = 0;
  for (const [key, name] of Object.entries(links)) {
    const id = name === null ? defaultId : ids.get(name);
    if (!id) throw Error("未知 Profile " + name);
    const path = key.startsWith("~/") ? join(home, key.slice(2)) : key;
    if (
      !isAbsolute(path) ||
      (process.platform === "win32" && !/^[a-z]:[\\/]/i.test(path))
    ) {
      skipped++;
      continue;
    }
    const uri = pathToFileURL(path)
      .href.replace(
        /^file:\/\/\/([A-Za-z]):/,
        (_, drive) => "file:///" + drive.toLowerCase() + "%3A",
      )
      .replace(
        /[!'()*]/g,
        (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
      );
    if (!Object.hasOwn(associations, uri)) {
      associations[uri] = id;
      linked++;
    }
  }
  if (skipped)
    console.warn(
      `跳过 ${skipped} 条不适用于当前系统的路径，请调整 ${privateFile} 后重跑。`,
    );
  const jobs = [plan.defaults, ...plan.profiles].map((p) => {
    const id = p === plan.defaults ? undefined : ids.get(p.name);
    const manifest = join(
      id ? join(user, "profiles", id) : extensionsDir,
      "extensions.json",
    );
    const entries: Extension[] = existsSync(manifest) ? read(manifest) : [];
    const installed = new Set(
      entries.map((e) => e.identifier.id.toLowerCase()),
    );
    const pending = p.extensions.filter((spec) => {
      const key = spec.split("@")[0];
      return !installed.has(key) && !p.disabled?.includes(key);
    });
    const effectiveLayout =
      p === plan.defaults
        ? plan.defaults.layout
        : (p.layout ?? plan.defaults.layout);
    const dbFile = id
      ? join(user, "profiles", id, "globalStorage/state.vscdb")
      : join(user, "globalStorage/state.vscdb");
    const layoutChanges = effectiveLayout
      ? diffLayout(dbFile, effectiveLayout)
      : [];
    console.log(
      p.name,
      "+" + pending.length,
      "extensions" +
        (layoutChanges.length ? `, +${layoutChanges.length} layout keys` : ""),
    );
    return { p, id, pending, manifest, dbFile, effectiveLayout, layoutChanges };
  });
  const layoutTargets = jobs.filter((j) => j.layoutChanges.length > 0);
  console.log(
    app,
    data,
    "+" + additions.length,
    "Profiles, +" + linked,
    "workspace links,",
    layoutTargets.length,
    "layout updates",
  );
  if (!values.apply) {
    console.log("预览完成。加 --apply 才会写入配置和安装扩展。");
    process.exit(0);
  }
  if (
    !sandbox &&
    (additions.length || linked || layoutTargets.length) &&
    isEditorRunning(editor)
  ) {
    throw Error(`${app} 正在运行，请先完全退出后再同步 Profile 与界面布局。`);
  }
  if (additions.length || linked) {
    if (existsSync(storageFile))
      copyFileSync(storageFile, storageFile + ".backup-" + Date.now());
    for (const added of additions) {
      const dir = join(user, "profiles", added.location);
      // VS Code 首次打开档案时直接在此目录创建 state.vscdb。
      mkdirSync(join(dir, "globalStorage"), { recursive: true });
      save(join(dir, "extensions.json"), []);
      const profile = plan.profiles.find((p) => p.name === added.name)!;
      if (profile.settings) save(join(dir, "settings.json"), profile.settings);
    }
    storage.userDataProfiles = [...native, ...additions];
    storage.profileAssociations = {
      emptyWindows: {},
      ...storage.profileAssociations,
      workspaces: associations,
    };
    save(storageFile, storage);
  }
  if (layoutTargets.length) {
    const backupRoot = join(
      sandbox || home,
      ".config-backups",
      "momo-profiles-" + Date.now(),
      editor,
    );
    let backedUp = false;
    for (const { id, dbFile, effectiveLayout } of layoutTargets) {
      const existed = existsSync(dbFile);
      const backupFile = join(
        backupRoot,
        id ? join("profiles", id) : "default",
        "state.vscdb",
      );
      writeLayout(dbFile, effectiveLayout!, existed ? backupFile : undefined);
      if (existed) backedUp = true;
    }
    if (backedUp) console.log("旧界面布局已备份到", backupRoot);
  }
  if (values["skip-extensions"]) process.exit(0);
  // 由各自的编辑器下载目标平台的扩展，并生成本机安装路径。
  for (const { p, id, pending, manifest } of jobs) {
    const args = ["--user-data-dir", data, "--extensions-dir", extensionsDir];
    if (id) args.push("--profile", p.name);
    for (const spec of pending) {
      if (!/^[\w-]+\.[\w-]+(?:@[\w.-]+)?$/.test(spec))
        throw Error("无效扩展 ID " + spec);
      const vsix = join(here, "local", spec.split("@")[0] + ".vsix");
      if (spec.startsWith("local.") && !existsSync(vsix)) {
        console.warn("跳过缺失的私有扩展，放回文件后可重跑", vsix);
        continue;
      }
      args.push("--install-extension", existsSync(vsix) ? vsix : spec);
    }
    if (!args.includes("--install-extension")) continue;
    // Windows 的 .cmd 安装路径可能含空格，使用 PATH 中的命令名。
    const result = Bun.spawnSync([command, ...args], {
      stdout: "inherit",
      stderr: "inherit",
      windowsHide: true,
    });
    const after: Extension[] = existsSync(manifest) ? read(manifest) : [];
    const missing = pending.filter(
      (spec) =>
        !after.some(
          (e) => e.identifier.id.toLowerCase() === spec.split("@")[0],
        ),
    );
    if (result.exitCode !== 0 || missing.length) {
      console.error("扩展安装未完成", p.name, missing.join(", "));
      process.exitCode = 1;
    }
  }
}
