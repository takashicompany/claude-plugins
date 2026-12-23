---
description: 点検（tenken）の状態（全体の設定・起動したフォルダの設定・結果どちらが効いているか）を見る。「点検の状態は？」と聞かれたときに使う。
allowed-tools: Bash(node:*)
---

返事の点検（tenken）の今の状態を見ます。次のコマンドを1回だけ実行し、出力をそのままユーザーに伝えてください。ほかの作業はしないでください。

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/toggle.mjs" status
```
