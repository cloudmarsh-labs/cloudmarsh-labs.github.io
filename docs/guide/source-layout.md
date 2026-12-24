# 源码布局

项目拆分为两个公开代码仓库和一个独立文档站：

- [cloudmarsh-labs/cloudmarsh](https://github.com/cloudmarsh-labs/cloudmarsh)：平台主仓库，包含 `backend/`、`frontend-vben/`、`frontend/`、`deploy/`、`artifacts/` 和 `docker-compose.yml`。
- [cloudmarsh-labs/cloudmarshctl](https://github.com/cloudmarsh-labs/cloudmarshctl)：部署工具仓库，包含 `installer/` 目录层级，命令入口为 `installer/cmd/cloudmarshctl`。
- [cloudmarsh-labs/cloudmarsh-labs.github.io](https://github.com/cloudmarsh-labs/cloudmarsh-labs.github.io)：独立文档站源码，在线地址为 <https://cloudmarsh-labs.github.io/>；本手册页面即由该站点发布。

## cloudmarsh 仓库

```text
cloudmarsh/
├── backend/                     # Go 控制面 API（Cobra + Gin + GORM）
├── frontend-vben/               # 默认 Vben 前端；镜像构建入口 apps/web-antd/Dockerfile.k8s
├── frontend/                    # 前端相关目录
├── deploy/                      # Kustomize 基础清单、Grafana/Trino JWT 配置
├── artifacts/                   # Flink 依赖锁 artifacts.lock.json 与构件
├── docker-compose.yml           # 本地 PostgreSQL + 后端 + 前端
├── README.md
├── LICENSE
├── NOTICE
└── THIRD_PARTY_NOTICES.md
```

平台使用文档统一在本独立文档站维护。

## cloudmarshctl 仓库

```text
cloudmarshctl/
├── README.md                    # CLI 说明
├── bin/                         # 源码构建产物，运行 mkdir -p bin 后生成
└── installer/
    ├── cmd/cloudmarshctl/          # CLI 入口
    ├── internal/installer/      # 命令、配置解析、编排、镜像校验、升级与卸载
    ├── charts/                  # 内置 Helm chart、values、release catalog
    ├── profiles/                # demo、local、production、production-reference 等 profile
    ├── manifests/               # bootstrap、Flink runtime 等 Kustomize 清单
    ├── scripts/                 # 镜像构建、本地部署与验收脚本
    ├── flink-runtime/           # Flink Runtime Dockerfile 与说明
    ├── tools/                   # Kafka 事件辅助工具
    ├── components.yaml          # 组件依赖与安装顺序
    ├── go.mod / go.sum
    └── lakehouse-local.yaml     # local profile 示例配置
```

部署时安装器会读取 `installer/components.yaml` 和 `installer/charts/`，并引用内部资源路径；`cloudmarshctl` 仓库使用 `lakehouse-platform/artifacts/artifacts.lock.json`、`lakehouse-platform/deploy/base` 等安装器内部资源路径。建议通过 Release 包或完整检出 `cloudmarshctl` 仓库使用，避免缺少清单与构件。

构建 Flink Runtime 时，`cloudmarshctl` 已自带 `lakehouse-platform/artifacts/artifacts.lock.json`，按[镜像构建](image-build.md)执行标准 `artifacts pull` 与 `artifacts verify` 步骤即可。

## 文档与产物

- 平台使用手册统一在本独立文档站发布，可通过各页面的相对链接或顶部导航访问；平台部署后的 `/guide/` 会转发到 <https://cloudmarsh-labs.github.io/>。
- `cloudmarshctl` 的 Release 包提供 `linux/darwin` × `amd64/arm64` 二进制包及 `SHA256SUMS`；包内包含 `bin/cloudmarshctl`、`installer/` 和部署配置，不包含容器镜像。

相关：[快速开始](quickstart.md) · [部署与运维](deployment.md) · [CLI 使用、部署与运维](cli.md) · [许可证](license.md)
