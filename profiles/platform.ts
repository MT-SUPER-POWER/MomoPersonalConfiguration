import { join } from "node:path";

export function editorDir(root: string, editor: string) {
  return join(root, editor === "agy" ? "agy ide" : editor);
}

// 跨系统预演只允许在隔离目录中进行，不调用真实编辑器安装扩展。
export function selectPlatform(options: {
  platform?: string;
  sandbox?: string;
  "skip-extensions"?: boolean;
}) {
  const host = process.platform === "darwin" ? "macos" : "windows";
  const target = options.platform ?? host;
  if (target !== "windows" && target !== "macos")
    throw Error("--platform 只接受 windows 或 macos");
  if (target !== host && !(options.sandbox && options["skip-extensions"]))
    throw Error("跨系统预演请同时提供 --sandbox DIR 和 --skip-extensions");
  return target;
}
