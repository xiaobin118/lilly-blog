# 写作规则

所有内容都是文章，每篇一个文件。目录为 `src/content/posts/<category>/<slug>.md`。
分类和文件名使用小写英文、数字、连字符。文件名全站唯一，网址为 `/lilly-blog/post/<slug>/`。

优先使用已有目录 `machine-learning`、`cpp`、`engineering`、`ai`。新目录自动成为分类，可在 `src/lib/content.ts` 设置显示名。

```yaml
---
title: 反向传播算法详解
date: 2026-12-31
description: 从数值例子理解链式法则
series: HIT ML Lab
---
```

只需 title、date。description 用于摘要和搜索。连续阅读的文章可以共享 series 名称。正文从段落或二级标题开始，避免重复一级标题。

图片放在文章旁的同名文件夹，使用 `![图示说明](./<slug>/fig01.png)`。移动文章时连同图片一起移动。
**公式**（remark-math + KaTeX）：

- 行内：`\(...\)`
- 显示公式必须三行式，`$$` 与公式各占一行，前后留空行：

  ```
  $$
  \ln p(X \mid \theta) = \sum_{n=1}^{N} \ln \left( \sum_{k=1}^{K} \pi_k \mathcal{N}(x_n \mid \mu_k, \Sigma_k) \right)
  $$
  ```

- 禁止 `$$公式$$` 写在同一行：会被当作行内公式，排版塌掉。
- 长公式要主动断行：`$$` 内单行源码超过约 90 个字符，或顶层 `+`、`=` 超过 4 个时，用 `\begin{aligned}` 在 `=`、`+` 处换行。KaTeX 不会自动换行，超宽公式会溢出卡片；页面有横向滚动兜底，但滚动条不是可接受的阅读方式。
- 公式里出现中文时包在 `\text{...}` 里。

## 发布

在仓库根目录运行 `npm run check` 和 `npm run build`。只有用户明确要求发布时才提交并推送。

- 直接编辑 posts 后执行 `.\UPDATE.ps1` 会构建、提交该目录的变更并推送当前分支。
- 导入外部文件可用 `.\UPDATE.ps1 .\example.md -Category cpp -CheckOnly`。同路径文件会被覆盖。图片另行放入同名文件夹。
- 导入时已有 frontmatter 会原样保留。没有时可用 -Title、-Date、-Series 设置元数据。去掉 -CheckOnly 会提交并推送该文件。
