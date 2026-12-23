---
description: Claude を起動したフォルダだけ、点検（tenken）をオンにする。全体の設定より優先される。「このフォルダで点検をオンにして」と頼まれたときに使う。
allowed-tools: Bash(node:*)
---

Claude を起動したフォルダの点検（tenken）をオンにします。次のコマンドを1回だけ実行し、出力をそのままユーザーに伝えてください。ほかの作業はしないでください。

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/toggle.mjs" folder-on
```
