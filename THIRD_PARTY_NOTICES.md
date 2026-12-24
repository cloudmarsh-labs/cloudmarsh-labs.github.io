# CloudMarsh 文档站 — 第三方说明

Copyright (c) 2026 CloudMarsh Contributors.

本仓库是云泽大数据管理平台（CloudMarsh）的独立文档站源码。项目原创文档、站点源码、页面与品牌标识适用仓库根目录 `LICENSE` 和 `NOTICE` 中的 Apache No Anthropic License（SPDX：`LicenseRef-Apache-No-Anthropic`）。该许可证不是标准 Apache License 2.0，也不是 OSI 认可的开源许可证；第三方组件仍适用各自的上游许可证，不被项目许可证重新授权。

## 站点内容与品牌来源

文档页面、导航、hash 路由和云泽大数据管理平台（CloudMarsh）品牌源自主项目 [`cloudmarsh-labs/cloudmarsh`](https://github.com/cloudmarsh-labs/cloudmarsh)；本独立文档站仓库在 `src/` 与 `docs/guide/` 中维护页面、导航与手册内容。`public/favicon.svg` 使用主项目 `frontend-vben/apps/web-antd/public/brand/logo.svg` 的原版标志。主项目原创材料适用上述项目许可证；相关第三方说明与归属声明的完整背景保留在主项目仓库中。

## npm 依赖

本仓库运行时页面不加载外部字体或 CDN。构建及页面脚本仅使用 `package.json` / `package-lock.json` 锁定的依赖；以下为锁文件中列出的全部包及许可证：

| 包 | 版本 | 许可证 |
| --- | --- | --- |
| `@esbuild/aix-ppc64` | 0.25.12 | MIT |
| `@esbuild/android-arm` | 0.25.12 | MIT |
| `@esbuild/android-arm64` | 0.25.12 | MIT |
| `@esbuild/android-x64` | 0.25.12 | MIT |
| `@esbuild/darwin-arm64` | 0.25.12 | MIT |
| `@esbuild/darwin-x64` | 0.25.12 | MIT |
| `@esbuild/freebsd-arm64` | 0.25.12 | MIT |
| `@esbuild/freebsd-x64` | 0.25.12 | MIT |
| `@esbuild/linux-arm` | 0.25.12 | MIT |
| `@esbuild/linux-arm64` | 0.25.12 | MIT |
| `@esbuild/linux-ia32` | 0.25.12 | MIT |
| `@esbuild/linux-loong64` | 0.25.12 | MIT |
| `@esbuild/linux-mips64el` | 0.25.12 | MIT |
| `@esbuild/linux-ppc64` | 0.25.12 | MIT |
| `@esbuild/linux-s390x` | 0.25.12 | MIT |
| `@esbuild/linux-x64` | 0.25.12 | MIT |
| `@esbuild/netbsd-arm64` | 0.25.12 | MIT |
| `@esbuild/netbsd-x64` | 0.25.12 | MIT |
| `@esbuild/openbsd-arm64` | 0.25.12 | MIT |
| `@esbuild/openbsd-x64` | 0.25.12 | MIT |
| `@esbuild/openharmony-arm64` | 0.25.12 | MIT |
| `@esbuild/sunos-x64` | 0.25.12 | MIT |
| `@esbuild/win32-arm64` | 0.25.12 | MIT |
| `@esbuild/win32-ia32` | 0.25.12 | MIT |
| `@esbuild/win32-x64` | 0.25.12 | MIT |
| `@rollup/rollup-android-arm-eabi` | 4.68.8 | MIT |
| `@rollup/rollup-android-arm64` | 4.68.8 | MIT |
| `@rollup/rollup-android-x64` | 4.68.8 | MIT |
| `@rollup/rollup-darwin-arm64` | 4.68.8 | MIT |
| `@rollup/rollup-darwin-x64` | 4.68.8 | MIT |
| `@rollup/rollup-freebsd-arm64` | 4.68.8 | MIT |
| `@rollup/rollup-freebsd-x64` | 4.68.8 | MIT |
| `@rollup/rollup-linux-arm-gnueabihf` | 4.68.8 | MIT |
| `@rollup/rollup-linux-arm-musleabihf` | 4.68.8 | MIT |
| `@rollup/rollup-linux-arm64-gnu` | 4.68.8 | MIT |
| `@rollup/rollup-linux-arm64-musl` | 4.68.8 | MIT |
| `@rollup/rollup-linux-loong64-gnu` | 4.68.8 | MIT |
| `@rollup/rollup-linux-ppc64-gnu` | 4.68.8 | MIT |
| `@rollup/rollup-linux-riscv64-gnu` | 4.68.8 | MIT |
| `@rollup/rollup-linux-riscv64-musl` | 4.68.8 | MIT |
| `@rollup/rollup-linux-s390x-gnu` | 4.68.8 | MIT |
| `@rollup/rollup-linux-x64-gnu` | 4.68.8 | MIT |
| `@rollup/rollup-linux-x64-musl` | 4.68.8 | MIT |
| `@rollup/rollup-openharmony-arm64` | 4.68.8 | MIT |
| `@rollup/rollup-win32-arm64-msvc` | 4.68.8 | MIT |
| `@rollup/rollup-win32-ia32-msvc` | 4.68.8 | MIT |
| `@rollup/rollup-win32-x64-gnu` | 4.68.8 | MIT |
| `@rollup/rollup-win32-x64-msvc` | 4.68.8 | MIT |
| `@types/estree` | 1.0.10 | MIT |
| `esbuild` | 0.25.12 | MIT |
| `fdir` | 6.5.0 | MIT |
| `fsevents` | 2.3.3 | MIT |
| `marked` | 18.4.4 | MIT |
| `nanoid` | 3.3.20 | MIT |
| `picocolors` | 1.1.1 | ISC |
| `picomatch` | 4.0.7 | MIT |
| `postcss` | 8.5.33 | MIT |
| `rollup` | 4.68.8 | MIT |
| `source-map-js` | 1.2.4 | BSD-3-Clause |
| `tinyglobby` | 0.2.17 | MIT |
| `vite` | 6.4.6 | MIT |

这些依赖使用 MIT、ISC 和 BSD-3-Clause 许可证；其中 `marked`（18.4.4，MIT）会被打包进浏览器端脚本，在浏览器中渲染 `docs/guide/*.md` 对应的 Markdown 页面内容。其许可证原文保存在 [`public/licenses/marked.txt`](public/licenses/marked.txt)（构建后位于 `dist/licenses/marked.txt`）。其他许可证全文保存在 `licenses/` 目录中，一并供查阅和分发时使用：

- `licenses/AGPL-3.0.txt`
- `licenses/Apache-2.0.txt`
- `licenses/BSD-2-Clause.txt`
- `licenses/BSD-3-Clause.txt`
- `licenses/Bitnami-LICENSE.md`
- `licenses/ISC.txt`
- `licenses/MIT.txt`
- `licenses/MPL-2.0.txt`

## 分发注意

- 保留 `LICENSE`、`NOTICE`、本文件及 `licenses/` 目录。
- 第三方组件不因本项目许可证而改变许可条款；如上游包或文件带有自己的许可证头或 LICENSE/NOTICE，以上游声明为准。
- 不将本项目或主项目称为标准 Apache 2.0 项目，不暗示与标准 Apache 2.0 项目相同。
