# Research Studio — 多方向科研项目管理与文献阅读工作台

Live site: https://charlie1552818.github.io/research-studio/

纯粹面向科研项目管理的个人工作台（延续 `*-exam-studio` 系列的暖纸黑墨档案风格），内置高清 PDF 原件阅读器、多方向扩展注册表、研究脉络映射与 GitHub 私有归档库索引。

## 当前已挂载科研方向

### `OPT-01` 衍射光学与精密干涉测量
- 私有原始归档库：[`charlie1552818/optics-diffraction-archive`](https://github.com/charlie1552818/optics-diffraction-archive)（1,516 个文件，646.87 MB，含源码、数据、TeX 工程与 65 篇本地文献）
- 内置 9 份可随时在线翻阅的 PDF 文档（共 239 页）：
  - 总括研究报告完整合册（78 页）与精简版预览（26 页）
  - **Paper 1 (EJP)**：英文投稿稿件（10 页）+ 中文完整报告（25 页）
  - **Paper 2 (JOSA A)**：英文投稿主文（13 页）+ 英文补充材料（11 页）+ 中文完整报告（42 页）
  - **Paper 3 (MST)**：英文投稿稿件（15 页）+ 中文同步报告（19 页）

## 扩展新科研方向

1. 将新课题的报告与论文明文 PDF 放入本地（已被 `.gitignore` 排除的）`docs-source/<domain-id>/`。
2. 运行加密脚本生成 AES-256-GCM 密文到 `public/docs-enc/<domain-id>/*.pdf.enc`（切勿向仓库提交明文 PDF 或明文密码）：
   ```powershell
   $env:RESEARCH_STUDIO_PASS = "<工作台访问密码>"
   npm run encrypt:docs
   Remove-Item Env:\RESEARCH_STUDIO_PASS
   ```
3. 在 `src/data/domains/<domain-id>.ts` 中按 `ResearchDomain` 接口定义该方向的论文台账、核心公式、章节目录（`pdfUrl` 指向 `./docs-enc/<domain-id>/<file>.pdf.enc`）与私有归档库 URL。
4. 在 `src/data/registry.ts` 的 `RESEARCH_DOMAINS` 数组中注册新模块。
5. 运行 `npm run deploy` 自动完成构建与 `gh-pages` 发布，并将源码推送至 `main`。

## 本地开发

```bash
npm install
npm run dev
npm run build
```
