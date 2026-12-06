---
title: "MCP に入門した"
description: "MCP (Model Context Protocol) に入門してみました"
publishedAt: "2025-04-11T00:51:06+09:00"
draft: false
categories:
  - "blog"
  - "tech-ai"
sourceUrl: "https://i9wa4.github.io/blog/2025-04-11-mcp-hands-on.html"
sourcePath: "blog/2025-04-11-mcp-hands-on.qmd"
sourceRevision: "91cdbb721267b656bfbf28474713757c80010ad0"
---

## 1. 直近 MCP でやりたいこと

非エンジニアに Databricks でデータ分析をしてもらう

## 2. 参考リンク

以下の順に触っていけばよいはず

1. [MCP入門](https://zenn.dev/mkj/articles/0ed4d02ef3439c)
1. [MCP (Model Context Protocol) の仕組みを知りたい！ #Python - Qiita](https://qiita.com/megmogmog1965/items/79ec6a47d9c223e8cffc)
1. [SiteMCP: 任意のサイトを丸ごとMCPサーバー化](https://zenn.dev/ryoppippi/articles/1eb7fbe9042a88)
   - Databricks 公式ドキュメントを投げつける用途で使いたい
1. [CursorにおけるDatabricks MCPサーバーの活用 #cursor - Qiita](https://qiita.com/taka_yayoi/items/eea79a88bd638847beb8)
1. [CursorでDatabricks Connect(とMCPサーバー)を使ってみる #cursor - Qiita](https://qiita.com/taka_yayoi/items/dae7053118c7f60e980d)

## 3. MCP 入門

全体を読みサンプルコードを実行してみる

### 3.1. MCPクライアントを実行する

```bash
(myenv3.12) [2025-04-10 22:50:25] -zsh [~/ghq/github.com/i9wa4/mcp-hands-on] (main) 9e297f01
$ python mini_client.py
Processing request of type CallToolRequest
Tool result: [TextContent(type='text', text='Hello, MCP!', annotations=None)]
```

## 4. MCP (Model Context Protocol) の仕組みを知りたい！

ちょこっと理解が深まった

## 5. Cursor を MCP クライアントとして使う (SiteMCP)

```json
{
  "mcpServers": {
    "sitemcp": {
      "command": "npx",
      "args": [
        "-y",
        "sitemcp@latest",
        "https://i9wa4.github.io/"
      ]
    }
  }
}
```

MCPサーバ設定をこのように記載して Cursor の Agent でサイトのインデックス取得を命令していくことで内容に関する質問ができるようになりました。

![Cursor Sitemcp image](https://i9wa4.github.io/assets/2025-04-11-mcp-hands-on/cursor-sitemcp.png)
