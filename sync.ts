import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { editorDir, selectPlatform } from "./profiles/platform";

const { positionals: targets, values } = parseArgs({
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
  !targets.length ||
  targets.some((t) => !["vscode", "agy", "zed"].includes(t))
) {
  throw Error("bun --no-env-file sync.ts vscode zed [agy] [--apply]");
}
const root = import.meta.dir;
const platform = selectPlatform(values);
const mac = platform === "macos";
const win = platform === "windows" && process.platform !== "linux";
const simulated = mac !== (process.platform === "darwin");
const home = homedir();
const config = win
  ? process.env.APPDATA!
  : process.env.XDG_CONFIG_HOME || join(home, ".config");
const sandbox = values.sandbox && resolve(values.sandbox);
const backup = join(sandbox || home, ".config-backups", "momo-" + Date.now());
const text = (file: string) => readFileSync(file, "utf8");
const parse = (raw: string) =>
  Bun.JSONC.parse(raw.replace(/^\uFEFF/, "")) as any;
const json = (data: unknown) => JSON.stringify(data, null, 2) + "\n";
const writes = new Map<string, { name: string; content: string }>();
const jobs: string[][] = [];

for (const app of new Set(targets)) {
  const isZed = app === "zed";
  const shared = editorDir(root, app);
  const base = join(shared, platform);
  const dest = sandbox
    ? join(sandbox, app, ...(isZed ? [] : ["data", "User"]))
    : isZed
      ? join(config, win ? "Zed" : "zed")
      : join(
          mac ? join(home, "Library/Application Support") : config,
          app === "agy" ? "Antigravity IDE" : "Code",
          "User",
        );
  const queue = (name: string, content: string) => {
    const file = join(dest, name);
    if (!existsSync(file) || text(file) !== content)
      writes.set(file, { name: join(app, name), content });
  };
  function configFile(src: string, name: string) {
    const target = join(dest, name);
    const raw = text(src);
    let incoming = parse(raw);
    const current = existsSync(target) ? parse(text(target)) : undefined;
    // 着色器服务由机器单独安装，平台模板不覆盖本机的可执行文件路径。
    if (isZed && name === "settings.json") {
      const shader = "shader-language-server";
      const binary = incoming.lsp?.[shader]?.binary;
      const path = current?.lsp?.[shader]?.binary?.path;
      if (binary && path && !binary.path) binary.path = path;
    }
    if (name === "settings.json" && !isZed && !simulated) {
      if (process.platform === "linux") {
        delete incoming["vscode-neovim.neovimExecutablePaths.win32"];
        delete incoming["vscode-neovim.neovimInitVimPaths.win32"];
        delete incoming["terminal.integrated.defaultProfile.windows"];
      }
      if (incoming["git.path"] && !existsSync(incoming["git.path"]))
        delete incoming["git.path"];
      const nvim = Bun.which("nvim");
      if (nvim)
        incoming["vscode-neovim.neovimExecutablePaths." + process.platform] =
          nvim;
      else console.warn("未在 PATH 找到 nvim，请检查 Neovim 路径。");
      incoming["vscode-neovim.neovimInitVimPaths." + process.platform] = join(
        root,
        "nvim/init.lua",
      );
      if (app === "vscode") {
        const rg = Bun.which("rg");
        if (rg)
          incoming["todo-tree.ripgrep.ripgrep"] = rg.replaceAll("\\", "/");
        else
          console.warn("未在 PATH 找到 rg，请检查 Todo Tree 的 ripgrep 路径。");
      }
    }
    if (isDeepStrictEqual(current, incoming)) return;
    if (current === undefined && isDeepStrictEqual(parse(raw), incoming))
      return queue(name, raw);
    if (Array.isArray(incoming)) {
      // 用户自建的任务、按键组保留在前；仓库按键组放在末尾，保证优先级。
      const keep = (current ?? []).filter(
        (v: any) =>
          !incoming.some((n) =>
            name === "tasks.json"
              ? v.label === n.label
              : name === "keybindings.json"
                ? v.key === n.key &&
                  v.when === n.when &&
                  v.command === n.command
                : JSON.stringify(v) === JSON.stringify(n),
          ),
      );
      incoming = [...keep, ...incoming];
    } else {
      incoming = { ...current, ...incoming };
    }
    if (!isDeepStrictEqual(current, incoming)) queue(name, json(incoming));
  }

  configFile(join(base, "settings.jsonc"), "settings.json");
  const snippets = join(shared, "snippets");
  for (const name of readdirSync(snippets))
    configFile(join(snippets, name), join("snippets", name));
  if (isZed) {
    configFile(join(base, "keymap.jsonc"), "keymap.json");
    configFile(join(base, "tasks.jsonc"), "tasks.json");
    for (const script of ["git-graph.cjs", "source-definition.cjs"])
      queue(script, text(join(shared, script)));
  } else {
    configFile(join(base, "keyboards.jsonc"), "keybindings.json");
    const args = [
      "--no-env-file",
      join(root, "profiles/profiles.ts"),
      "restore",
      app,
      "--platform",
      platform,
    ];
    if (sandbox) args.push("--sandbox", sandbox);
    if (values["skip-extensions"]) args.push("--skip-extensions");
    if (
      values.apply &&
      !values["skip-extensions"] &&
      !Bun.which(app === "agy" ? "antigravity-ide" : "code")
    )
      throw Error("找不到编辑器 CLI: " + app);
    jobs.push(args);
  }
}
function restore(args: string[]) {
  return Bun.spawnSync([process.execPath, ...args], {
    stdout: "inherit",
    stderr: "inherit",
    windowsHide: true,
  }).success;
}
console.log(platform, "待更新文件", writes.size);
for (const file of writes.keys()) console.log(file);
for (const args of jobs) if (!restore(args)) throw Error("Profile 预检失败");
if (!values.apply) {
  console.log("预览结束，加 --apply 执行同步。");
  process.exit(0);
}
for (const [file, { name, content }] of writes) {
  if (existsSync(file)) {
    const original = join(backup, name);
    mkdirSync(dirname(original), { recursive: true });
    copyFileSync(file, original);
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}
if (existsSync(backup)) console.log("旧配置已备份到", backup);
for (const args of jobs)
  if (!restore([...args, "--apply"])) process.exitCode = 1;
