# Lilly Blog

- Astro 5、Tailwind CSS 4、TypeScript。静态部署到 /lilly-blog/，站内链接使用 import.meta.env.BASE_URL。
- 修改内容前读取 [rule.md](rule.md)。统一使用 src/content/posts/<category>/<slug>.md。保留已有网址，分类来自目录，系列可选。
- 原生多页导航。脚本在当前页面初始化。使用语义化 HTML，避免嵌套链接，保持深浅主题与移动端可用。
- 使用 npm run check 和 npm run build 验证。UPDATE.ps1 默认会提交并推送，验证时用 -CheckOnly。
