---
description: 点検（tenken）をこのプロジェクトでオフに戻す。「点検を外して」「点検をオフにして」「tenken off」と頼まれたときに使う。
allowed-tools: Bash(node:*)
---

返事の点検（tenken）を、このプロジェクトでオフにします（`.claude/tenken.on` を消します）。次のコマンドを1回だけ実行し、出力された1行をそのままユーザーに伝えてください。ほかの作業はしないでください。

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/toggle.mjs" off
```
