---
description: 点検（tenken）をこのプロジェクトでオンにする（初めはオフ）。「点検をオンにして」「tenken on」と頼まれたときに使う。
allowed-tools: Bash(node:*)
---

返事の点検（tenken）を、このプロジェクトでオンにします（`.claude/tenken.on` を置きます）。次のコマンドを1回だけ実行し、出力された1行をそのままユーザーに伝えてください。ほかの作業はしないでください。

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/toggle.mjs" on
```
