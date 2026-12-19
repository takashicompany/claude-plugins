# Claude / Codex Plugins

Claude Code と Codex の両方で使うためのローカルプラグイン集です。

## Claude Code で使う

```bash
# マーケットプレイスを追加
/plugin marketplace add takashicompany/claude-plugins

# プラグイン一覧から選んでインストール
/plugin
```

Claude Code 用の marketplace は `.claude-plugin/marketplace.json` です。

## Codex で使う

Codex 用の repo marketplace は `.agents/plugins/marketplace.json` です。

```bash
# このリポジトリを marketplace として追加
codex plugin marketplace add ./.

# Codex CLI 内でプラグイン一覧を開く
/plugins
```

各プラグインには Claude Code 用の `.claude-plugin/plugin.json` と Codex 用の `.codex-plugin/plugin.json` を同居させています。

## プラグイン一覧

| プラグイン | 説明 |
|-----------|------|
| [yesman](https://github.com/takashicompany/yesman) | Claude Codeの承諾プロンプトを条件に応じて自動承認するHookプラグイン |
| [tush-push](https://github.com/takashicompany/tush-push) | Claude Codeの応答完了時・承認待ち時にPushover経由でプッシュ通知を送る |
| playbook | プロンプト送信時にルールファイルを自動で注入するHookプラグイン |
| booth-review | 回答完了時に根拠チェックを強制するHookプラグイン |
| tenken | 返事を終える前に別のAIが返事と会話の記録を点検し、裏付けのない言い切り・止められた作業・頼まれていない作業・分かりにくい長文を差し戻すHookプラグイン（Claude Code のみ。入れたいプロジェクトだけで有効にする） |
| google-play-assets-unity | Unity Editorを操作できるツール（Unity MCP・uLoop CLI等）を使ってGoogle Play公開用画像素材を生成するスキル |
| google-play-assets-playwright | Playwright（CLI・MCP等）を使ってWebゲームのGoogle Play公開用画像素材を生成するスキル |
| claude-utils / codex-utils | AIコミット・コミット前チェック・ユーザーへの質問などの汎用ユーティリティ |
| game-planner | 曖昧なゲームアイデアから仕様書 `plan.md` を作るスキル |
| image-gen-codex | Codex CLIの画像生成機能を使ってAI画像を生成するスキル |
| codex-quota | Codex CLIの残り利用量を確認するスキル |
| html-game-recorder | HTMLゲームのプレイ動画を音声込みの縦動画MP4に録画するスキル（AIがヘッドレスで撮る／ゲームに組み込んで人が撮る。Claude Code のみ） |
| store-listing-writer | ゲームのGoogle Playストア掲載文（一行説明・説明文）を決まった書き方で英語で書くスキル |
| html-report | 作業経過・調査・一覧などをHTMLにまとめるときの入れ物の作り方（サーバー無し・版の積み方・並べ方・ローカルのファイルをFinderで表示） |
