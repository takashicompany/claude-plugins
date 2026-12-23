#!/usr/bin/env node
// 点検のオン・オフを切り替える。
// 使い方: node toggle.mjs global-on|global-off|folder-on|folder-off|status [起動したフォルダ]
import fs from "node:fs";
import path from "node:path";
import { globalFlagPath, folderFlagPaths, readState, describe } from "./state.mjs";

const [mode, dirArg] = process.argv.slice(2);
const folder = dirArg || process.env.CLAUDE_PROJECT_DIR || process.cwd();
const stamp = () => `${new Date().toISOString()}\n`;
const put = (p) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, stamp()); };
const del = (p) => fs.rmSync(p, { force: true });
const f = folderFlagPaths(folder);

switch (mode) {
  case "global-on": put(globalFlagPath()); console.log("全体の設定をオンにしました。"); break;
  case "global-off": del(globalFlagPath()); console.log("全体の設定をオフにしました。"); break;
  case "folder-on": del(f.off); put(f.on); console.log("起動したフォルダの設定をオンにしました。"); break;
  case "folder-off": del(f.on); put(f.off); console.log("起動したフォルダの設定をオフにしました。"); break;
  case "status": break;
  default:
    console.error("使い方: toggle.mjs global-on|global-off|folder-on|folder-off|status [起動したフォルダ]");
    process.exit(1);
}
console.log(describe(readState(folder)));
