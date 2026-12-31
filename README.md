# Lilly Blog

Astro 5、TypeScript 和 Tailwind CSS 4 构建的静态博客，部署于 [GitHub Pages](https://xiaobin118.github.io/lilly-blog/)。

```mermaid
flowchart LR
    A[分类目录中的 Markdown] --> B[posts 集合]
    B --> C[按日期排序并检查网址]
    C --> D[Home 最近五篇]
    C --> E[Blog 年份归档与筛选]
    C --> F[文章详情]
    C --> G[RSS]
    D & E & F & H[About] --> I[静态 HTML]
    I & G --> J[GitHub Pages]
```

## 本地开发

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

本地首页为 http://localhost:4321/lilly-blog/ 。页面使用浏览器原生导航。按 Ctrl 或 Cmd + K 搜索标题、摘要、分类和系列，筛选条件可以通过网址分享。旧归档、笔记、标签和项目网址由 `src/legacy.json` 保留。

## 写作

在 `src/content/posts/<category>/<slug>.md` 写一篇文章。文件名决定网址，移动分类不改变网址。只需填写标题和日期。

```md
---
title: 反向传播算法详解
date: 2026-12-31
---

正文……
```

可选字段、图片和公式见 [写作规则](rule.md)。

## 发布

```powershell
# 导入文件并构建，不提交
.\UPDATE.ps1 .\example.md -Category cpp -CheckOnly
# 构建并发布 posts 目录内的改动到当前分支
.\UPDATE.ps1
```

只有推送至上游 main 才会更新正式站点。贡献者请从自己的分支创建 PR。
