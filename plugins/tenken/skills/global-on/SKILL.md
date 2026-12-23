---
description: 点検（tenken）の全体の設定をオンにする。起動したフォルダの設定があるフォルダでは、そちらが優先される。「点検を全体でオンにして」と頼まれたときに使う。
allowed-tools: Bash(node:*)
---

返事の点検（tenken）の全体の設定をオンにします。次のコマンドを1回だけ実行し、出力をそのままユーザーに伝えてください。ほかの作業はしないでください。

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/toggle.mjs" global-on
```
