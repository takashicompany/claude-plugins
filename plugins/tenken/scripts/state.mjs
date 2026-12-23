// tenken のオン・オフの決まり（2段）。
// 1. 全体の設定: ~/.claude/tenken/global.on があればオン、なければオフ（初めはオフ）。
// 2. 起動したフォルダの設定: <起動したフォルダ>/.claude/tenken.on か tenken.off があれば、全体の設定より優先する。
//    両方あるときは tenken.off を優先する。
// 「起動したフォルダ」は Claude を起動したフォルダ（CLAUDE_PROJECT_DIR）。
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export function globalFlagPath() {
  const home = process.env.TENKEN_HOME || path.join(os.homedir(), ".claude", "tenken");
  return path.join(home, "global.on");
}

export function folderFlagPaths(folder) {
  const dir = path.join(folder, ".claude");
  return { on: path.join(dir, "tenken.on"), off: path.join(dir, "tenken.off") };
}

export function readState(folder) {
  const global = fs.existsSync(globalFlagPath()) ? "on" : "off";
  const f = folderFlagPaths(folder);
  const folderSetting = fs.existsSync(f.off) ? "off" : fs.existsSync(f.on) ? "on" : "none";
  const effective = folderSetting === "none" ? global : folderSetting;
  const source = folderSetting === "none" ? "global" : "folder";
  return { folder, global, folderSetting, effective, source };
}

export function describe(s) {
  const label = { on: "オン", off: "オフ", none: "なし（全体の設定に従う）" };
  return [
    `全体の設定: ${label[s.global]}`,
    `起動したフォルダの設定: ${label[s.folderSetting]}（${s.folder}）`,
    `結果: 点検は${label[s.effective]}（${s.source === "folder" ? "起動したフォルダの設定" : "全体の設定"}が効いています）`,
  ].join("\n");
}
