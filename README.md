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
    K[projects.json] --> D & H[About 作品展示]
    D & E & F & H --> I[静态 HTML]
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

## 维护精选项目

编辑 `src/projects.json`。首页展示数组前 3 项，About 的 Projects 区域展示全部。每个项目填写名称 `name`、GitHub 路径 `repo`（如 `xiaobin118/lilly-blog`）、一句话摘要 `summary`、详细介绍 `intro`、预览图文件名前缀 `preview` 和图片说明 `caption`。可选的 `series` 需要与文章的系列名一致。修改后重新构建即可。

项目预览来自各自仓库的演示素材，保存在 `public/showcase/`。列表使用缩略图，打开预览时再加载大图。

- [Cross-Harness Memory Manager 的记忆阅读页](https://github.com/xiaobin118/cross-harness-memory-manager/blob/main/desktop/screenshots/search.png)
- [Teacher 的波形互动课](https://github.com/xiaobin118/Teacher/blob/main/docs/images/waves.png)
- [Windows Which-Key 的快捷键提示面板](https://github.com/xiaobin118/windows-which-key/blob/master/docs/assets/demo.gif)取自演示的第 211 帧。

原画和专辑封面保存在 `public/image/`，轻量预览保存在 `public/preview/`。新增背景时可以只提供原图。需要适配多种屏宽时，在 `src/lib/artwork.ts` 中登记对应的预览图。英文字体和许可证随站点一起托管在 `src/styles/fonts/`。

## 评论与留言板

文章底部的评论和 About 的留言板共用 `Giscus.astro`。每篇文章使用 `post/<slug>` 作为讨论标识，留言板使用 `guestbook`。改标题或调整分类时保留原文件名即可。

1. 在 [仓库设置](https://github.com/xiaobin118/lilly-blog/settings) 开启 Discussions，保留默认的 Announcements 分类。
2. 为该仓库[安装 Giscus](https://github.com/apps/giscus)。
3. 合并后运行一次 Deploy to GitHub Pages。构建会查询公开的讨论分类 ID。未配置或查询失败时，页面提供 GitHub Issues 留言入口。

本地预览默认不加载第三方评论。需要联调时，可在本地环境变量中设置 `PUBLIC_GISCUS_CATEGORY_ID`，值取自 [Giscus 配置页](https://giscus.app/zh-CN) 的 `data-category-id`。该值是公开分类 ID，不要填写令牌。本地预览与线上共用讨论，提交评论或表情会公开显示。
