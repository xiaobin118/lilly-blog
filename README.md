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
    K[projects.json] --> D & H[Projects 作品展示]
    D & E & F & H --> I[静态 HTML]
    I --> L[Pagefind 全文索引]
    C --> M[Sitemap 与分享封面]
    I & G & L & M --> N[链接校验与浏览器测试]
    N --> O[Lighthouse 移动端检查]
    O -->|main| J[GitHub Pages]
    J -->|可选| P[IndexNow 变更通知]
```

## 本地开发

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

本地首页为 http://localhost:4321/lilly-blog/ 。开发模式下 Blog 支持标题、摘要、分类和系列筛选，筛选网址可以分享。旧归档、笔记、标签和项目网址由 `src/legacy.json` 保留。

## 搜索与收录

`npm run build` 先生成静态页面，再由 Pagefind 索引文章正文。用 `npm run preview` 预览完整搜索。按 Ctrl 或 Cmd + K 打开搜索框，上下键选择，回车打开文章。索引加载失败时仍可在 Blog 搜索文章元数据。

构建时自动生成 `sitemap.xml`、RSS 和每篇文章的 1200 × 630 分享封面。封面复用现有绘画，Linux 构建机需安装中文字体，例如 Ubuntu 的 `fonts-noto-cjk`。文章有实质性更新时可在 frontmatter 中填写 `updated: YYYY-MM-DD`。

要接入 Google Search Console，请添加网址前缀资源 `https://xiaobin118.github.io/lilly-blog/`。选择 HTML 标记验证，将验证标签的 content 值设为 GitHub Actions 仓库变量 `PUBLIC_GOOGLE_SITE_VERIFICATION`。部署后在 Search Console 验证所有权并提交 [Sitemap](https://xiaobin118.github.io/lilly-blog/sitemap.xml)。

## 自动检查与部署

PR 和 main 使用同一套检查。运行 `npm run verify` 完成类型检查、构建和站点校验。首次执行端到端测试前运行 `npx playwright install chromium`，随后运行 `npm run test:e2e`。已安装 Edge 的 Windows 用户也可在 PowerShell 中设置 `$env:PW_CHANNEL='msedge'`。

PR 不部署。main 检查通过后，GitHub Actions 将本次测试的构建产物发布到 Pages，再确认首页、Sitemap 和搜索脚本可访问。

### Lighthouse 报告

先运行 `npm run build`，再运行 `npm run audit:site`。首次运行会通过 npx 下载指定版本的 Lighthouse CI。需要安装 Chrome 或将 `CHROME_PATH` 指向兼容的 Chromium 浏览器。报告位于 `.lighthouseci/reports/`，GitHub Actions 将其作为 `lighthouse-reports` 工件保存 7 天。

每次检查首页、文章列表和 RabbitMQ 文章的移动端表现。页面请求失败或缺少标题时检查失败。性能低于 80 分、无障碍或 SEO 低于 90 分时发出警告。单次实验室测量受运行环境影响，适合定位问题，不能代表所有访客的体验。

### 可选的访问统计和收录通知

以下两项默认关闭。在 GitHub 仓库 Settings → Secrets and variables → Actions → Variables 配置，下一次部署生效。

| 仓库变量 | 作用 |
| --- | --- |
| `PUBLIC_UMAMI_WEBSITE_ID` | 填写 Umami Cloud 网站 ID。仅正式站点记录页面访问，忽略预览、404、DNT 和 GPC。上报网站 ID、主机名、路径和标题，不附带来源、查询参数或锚点。 |
| `INDEXNOW_KEY` | 单独生成 8 到 128 位的字母、数字或连字符，例如用 `openssl rand -hex 16`。验证文件会公开在站点目录，不能使用个人令牌或其他服务的密钥。 |

上游 main 推送且部署完成后，IndexNow 任务先读取线上验证文件。内容匹配才提交本次变更涉及的文章、文章配图所属页面、主页、Blog、Projects 和 About，重命名时包含旧网址。不会在 PR、手动重新部署或本地构建时自动通知。通知成功只表示服务已接收网址。运行 `node --test scripts/indexnow.test.mjs` 可以离线检查该逻辑。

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

编辑 `src/projects.json`。首页展示数组前 3 项，独立的 Projects 页面展示全部。每个项目填写名称 `name`、GitHub 路径 `repo`（如 `xiaobin118/lilly-blog`）、一句话摘要 `summary`、详细介绍 `intro`、预览图文件名前缀 `preview` 和图片说明 `caption`。可选的 `series` 需要与文章的系列名一致。修改后重新构建即可。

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
