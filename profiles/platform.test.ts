import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { editorDir, selectPlatform } from "./platform";

const root = join(import.meta.dir, "..");
const jumps = {
  "g d": "editor.action.revealDefinition",
  "g y": "editor.action.goToTypeDefinition",
  "g s": "typescript.goToSourceDefinition",
  "g i": "editor.action.goToImplementation",
  "g r": "editor.action.goToReferences",
};

for (const platform of ["macos", "windows"]) {
  const mac = platform === "macos";
  function read(app: string, file: string) {
    const path = join(editorDir(root, app), platform, file);
    return Bun.JSONC.parse(readFileSync(path, "utf8")) as any;
  }

  for (const app of ["agy", "vscode"]) {
    test(`${app}/${platform} 使用自己的终端、Neovim 和跳转键`, () => {
      const settings = read(app, "settings.jsonc");
      const os = mac ? "darwin" : "win32";
      expect(settings["vscode-neovim.neovimInitVimPaths." + os]).toBeTruthy();
      expect(
        settings[
          "terminal.integrated.defaultProfile." + (mac ? "osx" : "windows")
        ],
      ).toBe(mac ? "zsh" : "PowerShell");
      expect(JSON.stringify(settings)).not.toMatch(
        mac
          ? /\.win32|\.windows|[A-Z]:[\\/]/
          : /\.darwin|\.osx|\/opt\/homebrew/,
      );
      const keys = read(app, "keyboards.jsonc");
      for (const [key, command] of Object.entries(jumps)) {
        expect(
          keys.filter((b: any) => b.key === key).map((b: any) => b.command),
        ).toEqual([command]);
      }
      expect(keys.some((b: any) => b.key === "cmd+shift+n")).toBe(mac);
      expect(read(app, "profiles.json").profiles.length).toBeGreaterThan(0);
    });
  }

  test(`zed/${platform} 保持相同的跳转语义，并使用本端的任务`, () => {
    const groups = read("zed", "keymap.jsonc");
    const normal = groups.find(
      (group: any) => group.bindings?.["g d"],
    ).bindings;
    expect(normal["g d"]).toBe("editor::GoToDefinition");
    expect(normal["g y"]).toBe("editor::GoToTypeDefinition");
    expect(normal["g i"]).toBe("editor::GoToImplementation");
    expect(normal["g r"]).toBe("editor::FindAllReferences");
    const source = groups.find((group: any) =>
      Array.isArray(group.bindings?.["g s"]),
    ).bindings["g s"];
    expect(source[0]).toBe("task::Spawn");
    const tasks = read("zed", "tasks.jsonc");
    const task = tasks.find((t: any) => t.label === source[1].task_name);
    expect(task.command).toContain("source-definition.cjs");
    expect(task.command.includes("APPDATA")).toBe(!mac);
    expect(JSON.stringify(groups)).not.toContain(
      mac ? "os == windows" : "os == macos",
    );
    const modifiers = read("zed", "settings.jsonc").inlay_hints
      .toggle_on_modifiers_press;
    expect(modifiers[mac ? "platform" : "control"]).toBe(true);
  });
}

test("跨系统预演不能写真实用户目录或安装扩展", () => {
  const platform = process.platform === "darwin" ? "windows" : "macos";
  expect(() => selectPlatform({ platform })).toThrow();
  expect(() => selectPlatform({ platform, sandbox: "preview" })).toThrow();
  expect(
    selectPlatform({ platform, sandbox: "preview", "skip-extensions": true }),
  ).toBe(platform);
});
