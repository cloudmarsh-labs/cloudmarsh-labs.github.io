# 环境要求

## 运行环境

| 项目 | 要求 |
| --- | --- |
| Kubernetes | 1.29 及以上（内置 CloudNativePG chart 的最低要求）；kubeconfig 具备目标 namespace 及集群级 CRD/ClusterRole 所需权限 |
| 客户端 | `kubectl`、`helm` 3 在 `PATH`；`cloudmarshctl` 自身不内置 kubectl/helm（离线包可能随附 helm） |
| 存储 | 默认 StorageClass；demo/local 可用 `local-path`，production 必须使用持久存储类并配置备份 |
| 网络 | 节点/集群可拉取镜像仓库；内部 DNS 可达；NodePort、LoadBalancer 或 Ingress 按部署方式准备 |
| 入口 | production 需要 Ingress Controller（示例为 traefik）和 TLS；本地演示默认 NodePort，无需 port-forward |
| 容量 | 演示环境建议预留数 GiB 内存与 10 GiB 以上磁盘；实际按组件 profile 和任务规模扩容 |

`local` profile 的默认请求为 PostgreSQL 2Gi、MinIO 5Gi、ClickHouse 2Gi，Kafka 5Gi，关闭 Loki/Vector，适合单机 Kubernetes（kind、Docker Desktop、k3s 等）。`demo` 默认规格更大（PostgreSQL 20Gi、MinIO 50Gi、ClickHouse 20Gi 等），仍需可用的默认 StorageClass。`production` 要求显式镜像、持久存储、Ingress TLS、备份目的地、Secret 和 WeCom 配置，不能使用占位值或 `local-path`。

## 源码构建环境

- 安装器：Go 1.24+，在 `cloudmarshctl` 仓库根目录创建 `bin/`，进入 `installer` 执行 `go build -o ../bin/cloudmarshctl ./cmd/cloudmarshctl` 后返回。
- 平台主仓库：检出 `cloudmarsh` 后在其根目录操作，`backend/` 为 Go 后端，`frontend-vben/` 为默认前端，`deploy/` 为部署清单，`artifacts/` 为构件锁与依赖。
- 平台后端：Go 1.24+，或 Docker Buildx 多架构构建。
- 平台前端：Node.js 22+、pnpm（Dockerfile 固定 pnpm 10.33.4）；推荐直接用 Docker 构建。
- Flink Runtime：Docker Buildx，能拉取 `flink:1.20.3-java17` 并推送目标仓库。
- 可选：`openssl`（生成 Trino JWT 密钥）、`sha256sum`/`shasum`（校验 Release 与构件）。

## 镜像与依赖

CLI 发布包不包含容器镜像。部署前必须自行构建平台前后端与 Flink Runtime 镜像并替换配置中的 3 个镜像地址，详见 [镜像构建](image-build.md)。Platform 容器镜像和 Flink Runtime 镜像都需要可拉取的仓库地址。Helm chart 已随仓库或 Release 包提供，但运行时仍从镜像仓库拉取各组件镜像；离线环境需提前同步这些镜像。

## 浏览器与账号

平台 Web 使用现代浏览器；SQL 工作台建议桌面端。演示环境的管理员凭据以安装输出或 Secret 为准，仅用于本地演示，首次登录后必须修改；正式环境必须通过 Secret 提供满足复杂度要求的强密码，不要把密钥写入 YAML 或 Git。

相关：[快速开始](quickstart.md) · [部署与运维](deployment.md) · [能力边界](capabilities.md) · [许可证](license.md)
