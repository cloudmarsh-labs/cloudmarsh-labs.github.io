# 云泽大数据管理平台（CloudMarsh）文档站

云泽大数据管理平台（CloudMarsh）的独立组织文档站源码仓库，使用 Vite 和原生 HTML/CSS/JavaScript 构建，不加载外部字体或 CDN。

- 在线地址：<https://cloudmarsh-labs.github.io/>
- 本仓库：<https://github.com/cloudmarsh-labs/cloudmarsh-labs.github.io>
- 主项目：<https://github.com/cloudmarsh-labs/cloudmarsh>
- 安装器（CLI）：<https://github.com/cloudmarsh-labs/cloudmarshctl>
- CLI 下载：<https://github.com/cloudmarsh-labs/cloudmarshctl/releases>

文档站保留现有页面、导航、hash 路由和「云泽大数据管理平台（CloudMarsh）」品牌。文档源码来自主项目的 [`lakehouse-platform/docs-site/`](https://github.com/cloudmarsh-labs/cloudmarsh/tree/main/lakehouse-platform/docs-site)，本仓库只维护独立站点所需的源码、部署工作流和许可证文件。

## 本地开发与构建

需要兼容 Vite 6 的 Node.js（建议 Node.js 22）和 npm。

```bash
npm ci --ignore-scripts
npm run dev
```

构建并预览静态文件：

```bash
npm run build
npm run preview
```

构建输出位于 `dist/`，站点根路径为 `/`。`dist/`、缓存和本地依赖不应提交到 Git。

## 平台安装方式与版本

平台安装方式保持为使用 `cloudmarshctl` 在 Kubernetes 上安装；当前文档示例版本为 **v0.1.1**。安装器单独维护在 [cloudmarsh-labs/cloudmarshctl](https://github.com/cloudmarsh-labs/cloudmarshctl)，从 [cloudmarshctl Releases](https://github.com/cloudmarsh-labs/cloudmarshctl/releases) 下载对应平台的 v0.1.1 安装包和 `SHA256SUMS`，校验后解压使用 `./bin/cloudmarshctl`。CLI 发布包只包含可执行文件、部署配置和清单，**不包含容器镜像**；安装前需先构建并推送平台后端、平台 Web 和 Flink Runtime 三类镜像，再在安装 YAML 中替换 3 个镜像地址。

- 主项目 README：<https://github.com/cloudmarsh-labs/cloudmarsh#readme>
- 平台文档：<https://github.com/cloudmarsh-labs/cloudmarsh/tree/main/docs>
- 镜像构建：<https://github.com/cloudmarsh-labs/cloudmarsh/blob/main/docs/image-build.md>

平台本身随 Web 前端镜像发布文档时，文档入口是平台地址下的 `/guide/`，Swagger 是平台地址下的 `/docs/`，API 基础路径是平台地址下的 `/api/v1`；这些是**平台部署路径**，不是本 GitHub Pages 站点的 `/docs/` 等路径。独立预览本仓库文档站时，API 示例使用控制面地址，本地默认是 `http://localhost:8080/api/v1`。站点顶部的 GitHub 链接指向主项目仓库，下载链接指向 `cloudmarshctl/releases`。

## 部署到 GitHub Pages

仓库内的 `.github/workflows/pages.yml` 使用 GitHub 官方 actions 发布站点：

- 触发条件：推送到 `main` 分支以及 `workflow_dispatch` 手动触发
- 构建步骤：`npm ci --ignore-scripts` + `npm run build`
- 发布步骤：`actions/upload-pages-artifact` 上传 `dist/`，再由 `actions/deploy-pages` 发布到 GitHub Pages
- 权限：最小权限（`contents: read`、`pages: write`、`id-token: write`），不需要仓库密钥
- Pages 设置：将仓库 Pages 的 Source 设为 **GitHub Actions**
- 站点根路径：`/`（`vite.config.js` 中显式设置 `base: '/'`）

工作流只使用 `main` 分支；推送后由 GitHub Actions 执行构建和部署。

## 目录结构

```text
.
├── .github/workflows/pages.yml   # GitHub Pages 构建与部署
├── index.html                    # Vite 入口
├── package.json
├── package-lock.json
├── src/                          # 文档内容、导航与样式
├── public/favicon.svg            # 原版 CloudMarsh 标志
├── vite.config.js                # 站点根路径与构建输出
├── LICENSE
├── NOTICE
├── THIRD_PARTY_NOTICES.md
└── licenses/                     # 第三方许可证文本
```

## 许可证与第三方说明

本仓库原创文档和站点源码采用 `LICENSE` / `NOTICE` 中的 Apache No Anthropic License（SPDX：`LicenseRef-Apache-No-Anthropic`），它不是标准 Apache License 2.0，也不是 OSI 认可的开源许可证。第三方组件和构建依赖保持各自许可证。详见 [LICENSE](LICENSE)、[NOTICE](NOTICE) 和 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
