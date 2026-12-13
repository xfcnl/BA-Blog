---
title: 用 Astro 把 Markdown 变成静态页面
date: '2026-06-28'
category: 技术
summary: 从一份纯文本到一篇能打开的文章，中间发生了什么？
cover: 12
---
这个博客没有数据库。所有文章都是 `src/posts/` 目录里的 Markdown 文件，每个文件名对应一个网址。

## 写一篇新文章

复制现有文件，改名为 `summer.md`，修改顶部的标题、日期、分类、摘要和封面编号，再写正文。日期用引号包起来，像这样：`'2026-06-28'`。

## 本地预览

```sh
pnpm dev
```

打开终端打印的网址，访问 `/posts/summer/`。构建时，Astro 会根据 `getStaticPaths()` 返回的列表给每篇文章生成独立的 HTML 文件。

最后执行 `pnpm build`，把 `dist/` 目录发布到静态托管服务即可。
