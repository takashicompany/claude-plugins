#!/usr/bin/env node
// 点検のオン・オフを、プロジェクトのフォルダ単位で切り替える。
// 使い方: node toggle.mjs on|off|status [プロジェクトのフォルダ]
// オフのときは <プロジェクト>/.claude/tenken.off を置く。
import fs from "node:fs";
import path from "node:path";

const [mode, dirArg] = process.argv.slice(2);
const projectDir = dirArg || process.env.CLAUDE_PROJECT_DIR || process.cwd();
const flag = path.join(projectDir, ".claude", "tenken.off");

if (mode === "off") {
  fs.mkdirSync(path.dirname(flag), { recursive: true });
  fs.writeFileSync(flag, `off since ${new Date().toISOString()}\n`);
  console.log(`点検をオフにしました（${projectDir}）`);
} else if (mode === "on") {
  fs.rmSync(flag, { force: true });
  console.log(`点検をオンにしました（${projectDir}）`);
} else if (mode === "status") {
  console.log(fs.existsSync(flag) ? `点検はオフです（${projectDir}）` : `点検はオンです（${projectDir}）`);
} else {
  console.error("使い方: toggle.mjs on|off|status [プロジェクトのフォルダ]");
  process.exit(1);
}
