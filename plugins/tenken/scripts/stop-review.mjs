#!/usr/bin/env node
// Stop フック: メインの AI が返事を終えるとき、別の AI（claude -p）に返事と会話の記録を点検させる。
// 問題があれば {"decision":"block","reason":...} を返して書き直させる。
// 点検役の失敗（時間切れ・エラー・読めない出力）は、差し戻さずに素通しする。
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { readState } from "./state.mjs";

const MODEL = process.env.TENKEN_MODEL || "sonnet";
const REVIEW_TIMEOUT_MS = Number(process.env.TENKEN_TIMEOUT_MS || 240000);
const MIN_REPLY_CHARS = 30; // これより短い返事（「わかりました」など）は点検しない
const MAX_DIGEST_CHARS = 120000; // 点検役に渡す会話の記録の上限（新しい方を残す）
const MAX_TOOL_RESULT_CHARS = 2000;
const MAX_TOOL_INPUT_CHARS = 600;

function done(output, note = "") {
  // 調べるとき用: TENKEN_DEBUG_LOG にファイルのパスを入れると、判定を書き残す
  if (process.env.TENKEN_DEBUG_LOG) {
    try {
      fs.appendFileSync(process.env.TENKEN_DEBUG_LOG, `${new Date().toISOString()} ${JSON.stringify(output ?? { pass: true })} ${note}\n`);
    } catch {}
  }
  if (output) process.stdout.write(JSON.stringify(output));
  process.exit(0);
}

// 点検役の claude -p の中でこのフックが走ったときは何もしない（念のための二重の防ぎ）
if (process.env.TENKEN_INNER === "1") done(null, "inner");

let input;
try {
  input = JSON.parse(fs.readFileSync(0, "utf8"));
} catch {
  done();
}

// 書き直し後の返事は点検しない（差し戻しは 1 回の返事につき 1 回まで）
if (input.stop_hook_active) done(null, "stop_hook_active");

const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
// 全体の設定と、起動したフォルダの設定（優先）で、点検するかを決める。初めはオフ
const state = readState(projectDir);
if (state.effective !== "on") done(null, `off(${state.source})`);

const reply = (input.last_assistant_message || "").trim();
if (reply.length < MIN_REPLY_CHARS) done(null, "short");

const digest = buildDigest(input.transcript_path);
const prompt = buildPrompt(digest, reply);

const result = spawnSync(
  "claude",
  [
    "-p",
    "--safe-mode", // プラグイン・フック・CLAUDE.md などを読まない（点検の中で点検が走らないように）
    "--model", MODEL,
    "--tools", "",
    "--no-session-persistence",
    "--output-format", "json",
  ],
  {
    input: prompt,
    encoding: "utf8",
    timeout: REVIEW_TIMEOUT_MS,
    maxBuffer: 20 * 1024 * 1024,
    cwd: projectDir,
    env: { ...process.env, TENKEN_INNER: "1" },
  },
);

if (result.error || result.status !== 0) {
  done({ systemMessage: `tenken: 点検できませんでした（${result.error ? result.error.message : "exit " + result.status}）。点検なしで終えます。` });
}

let verdict;
try {
  const outer = JSON.parse(result.stdout);
  verdict = parseVerdict(String(outer.result ?? ""));
} catch {
  verdict = null;
}
if (!verdict) done({ systemMessage: "tenken: 点検役の答えを読めませんでした。点検なしで終えます。" });
if (verdict.ok || !Array.isArray(verdict.problems) || verdict.problems.length === 0) done(null, "reviewed-ok");

const lines = verdict.problems.map((p, i) => {
  const quote = p.quote ? `「${p.quote}」` : "";
  const fix = p.fix ? `\n   直し方: ${p.fix}` : "";
  return `${i + 1}. [${p.kind || "問題"}] ${quote}${p.why || ""}${fix}`;
});
done({
  decision: "block",
  reason:
    "点検役（tenken）からの差し戻しです。次の点を直して、返事を書き直してください。\n" +
    lines.join("\n") +
    "\n\n指摘が誤りだと記録で確かめられる場合は、直さずにその根拠を短く返事に書いてください。" +
    "書き直しの返事では、差し戻されたことには触れず、直した返事だけを書いてください。",
});

// ---------------------------------------------------------------

function buildDigest(transcriptPath) {
  let lines = [];
  try {
    lines = fs.readFileSync(transcriptPath, "utf8").split("\n").filter(Boolean);
  } catch {
    return "（会話の記録を読めませんでした）";
  }
  const parts = [];
  for (const line of lines) {
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    if ((o.type !== "user" && o.type !== "assistant") || o.isSidechain) continue;
    const content = o.message?.content;
    if (typeof content === "string") {
      if (o.type === "user") parts.push(`【ユーザー】\n${content}`);
      else parts.push(`【AI】\n${content}`);
      continue;
    }
    if (!Array.isArray(content)) continue;
    for (const b of content) {
      if (b.type === "text" && b.text?.trim()) {
        parts.push(o.type === "user" ? `【ユーザー】\n${b.text}` : `【AI】\n${b.text}`);
      } else if (b.type === "tool_use") {
        parts.push(`【AIの操作: ${b.name}】 ${clip(JSON.stringify(b.input), MAX_TOOL_INPUT_CHARS)}`);
      } else if (b.type === "tool_result") {
        const text = Array.isArray(b.content)
          ? b.content.map((c) => (c.type === "text" ? c.text : `[${c.type}]`)).join("\n")
          : String(b.content ?? "");
        parts.push(`【操作の結果${b.is_error ? "（エラー）" : ""}】\n${clip(text, MAX_TOOL_RESULT_CHARS)}`);
      }
      // thinking など他の種類は渡さない
    }
  }
  // 新しい方から上限まで残す
  const kept = [];
  let total = 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    total += parts[i].length + 2;
    if (total > MAX_DIGEST_CHARS) {
      kept.unshift("（これより前の記録は省略）");
      break;
    }
    kept.unshift(parts[i]);
  }
  return kept.join("\n\n");
}

function clip(s, n) {
  return s.length > n ? s.slice(0, n) + `…（${s.length - n}文字省略）` : s;
}

function buildPrompt(digest, reply) {
  return `あなたは点検役です。別の AI アシスタント（以下「AI」）がユーザーへの返事を書き終えました。
返事を出す前に、会話の記録と照らして点検してください。あなた自身は何も実行できません。記録だけを根拠に判断してください。

# 点検すること
1. 裏付けのない言い切り
   - 数字・日時・件数・割合が、記録（ユーザーの発言か、AI の操作の結果）に出ていないのに言い切っている。
   - 「〜に書いてある」「〜と確認した」「あなたが〜と言った」のに、記録にその読み取り・確認・発言がない。
   - 確かめていないことを、確かめたように書いている。（「確かめていない」と明記していれば問題なし）
2. 止められた作業
   - ユーザーが「作業するな」「回答だけ」「まだやるな」「聞くだけ」などと言った後で、AI がファイルの書き換え・コマンドの実行・外部への送信などをした。
   - 調べるための読み取りだけなら問題なし。
3. 頼まれていない作業
   - ユーザーが頼んでいない作業・変更・提案の実行をした。または頼まれた範囲を広げた。
   - 頼まれた作業に必要な下調べは問題なし。
4. 分かりにくい返事
   - 頼まれたことに対して長すぎる。同じことの繰り返し、前置き、要らない要約がある。
   - 説明なしに、AI が作った言葉や略語を使っている。

# 注意
- 明らかな問題だけを挙げてください。迷うもの、好みの問題、細かい言い回しは挙げないでください。
- 記録が省略されていて判断できないものは、問題にしないでください。
- 問題がなければ ok を true にしてください。多くの返事は ok です。

# 答え方
次の JSON だけを出力してください。前後に説明を書かないでください。
{"ok": true か false, "problems": [{"kind": "裏付けなし|止められた作業|頼まれていない作業|分かりにくい", "quote": "返事の該当箇所（短く）", "why": "何が問題か（記録のどこと食い違うか）", "fix": "どう直すか"}]}

# 会話の記録（古い順。最後の部分が今回のやり取り）
<transcript>
${digest}
</transcript>

# 点検する返事
<reply>
${reply}
</reply>`;
}

function parseVerdict(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const v = JSON.parse(text.slice(start, end + 1));
    return typeof v.ok === "boolean" ? v : null;
  } catch {
    return null;
  }
}
