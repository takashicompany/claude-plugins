#!/usr/bin/env node
// 点検のオン・オフを、プロジェクトのフォルダ単位で切り替える。初めはオフ。
// 使い方: node toggle.mjs on|off|status [プロジェクトのフォルダ]
// オンのときは <プロジェクト>/.claude/tenken.on を置く。オフにするとこのファイルを消す。
import fs from "node:fs";
import path from "node:path";

const [mode, dirArg] = process.argv.slice(2);
const projectDir = dirArg || process.env.CLAUDE_PROJECT_DIR || process.cwd();
const flag = path.join(projectDir, ".claude", "tenken.on");

if (mode === "on") {
  fs.mkdirSync(path.dirname(flag), { recursive: true });
  fs.writeFileSync(flag, `on since ${new Date().toISOString()}\n`);
  console.log(`点検をオンにしました（${projectDir}）`);
} else if (mode === "off") {
  fs.rmSync(flag, { force: true });
  console.log(`点検をオフにしました（${projectDir}）`);
} else if (mode === "status") {
  console.log(fs.existsSync(flag) ? `点検はオンです（${projectDir}）` : `点検はオフです（${projectDir}）`);
} else {
  console.error("使い方: toggle.mjs on|off|status [プロジェクトのフォルダ]");
  process.exit(1);
}
