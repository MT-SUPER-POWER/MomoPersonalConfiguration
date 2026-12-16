// Zed 没有独立的源码跳转动作。使用 Zed 已安装的 TypeScript，避免改变 gd 的行为。
const { spawn, execFileSync } = require("node:child_process");
const { existsSync, readFileSync } = require("node:fs");
const { homedir } = require("node:os");
const { join } = require("node:path");
const { createInterface } = require("node:readline");
const { env, platform } = process;

function findServer() {
  if (env.ZED_TSSERVER_PATH) return env.ZED_TSSERVER_PATH;
  const data =
    platform === "win32"
      ? join(env.LOCALAPPDATA, "Zed")
      : platform === "darwin"
        ? join(homedir(), "Library/Application Support/Zed")
        : join(env.XDG_DATA_HOME || join(homedir(), ".local/share"), "zed");
  for (const name of ["vtsls", "typescript-language-server"]) {
    const path = join(
      data,
      "languages",
      name,
      "node_modules/typescript/lib/tsserver.js",
    );
    if (existsSync(path)) return path;
  }
  throw new Error(
    "找不到 Zed 的 TypeScript，请用 ZED_TSSERVER_PATH 指定 tsserver.js。",
  );
}

async function sourceDefinition(file, line, column) {
  // Zed 给出从 1 开始的 UTF-8 字节列，tsserver 使用从 1 开始的 UTF-16 列。
  const text = readFileSync(file, "utf8").split("\n")[line - 1];
  if (text === undefined || !(column >= 1))
    throw new Error("请先保存当前文件。");
  const offset =
    Buffer.from(text)
      .subarray(0, column - 1)
      .toString().length + 1;
  const server = spawn(
    process.execPath,
    [findServer(), "--disableAutomaticTypingAcquisition"],
    {
      stdio: ["pipe", "pipe", "inherit"],
      windowsHide: true,
    },
  );
  const timeout = setTimeout(() => server.kill(), 15000);
  try {
    const replies = createInterface({ input: server.stdout });
    const send = (seq, command, args) =>
      server.stdin.write(
        JSON.stringify({ seq, type: "request", command, arguments: args }) +
          "\n",
      );
    send(1, "open", { file });
    send(2, "findSourceDefinition", { file, line, offset });
    for await (const message of replies) {
      if (!message.startsWith("{")) continue;
      const reply = JSON.parse(message);
      if (reply.request_seq !== 2) continue;
      if (!reply.success) throw new Error(reply.message);
      return reply.body?.[0];
    }
    throw new Error("TypeScript 未返回源码位置。");
  } finally {
    clearTimeout(timeout);
    server.kill();
  }
}

sourceDefinition(env.ZED_FILE, Number(env.ZED_ROW), Number(env.ZED_COLUMN))
  .then((target) => {
    if (!target) throw new Error("没有可用源码，可用 gd 查看定义。");
    const { file, start } = target;
    execFileSync("zed", ["-e", `${file}:${start.line}:${start.offset}`], {
      windowsHide: true,
    });
  })
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
