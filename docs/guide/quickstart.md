# 快速开始

## 1. 准备

需要 Kubernetes 1.29+、`kubectl`、`helm` 3、可用的默认 StorageClass，以及可拉取的平台、Flink Runtime 镜像。安装器负责编排组件，不替代集群、CNI、Ingress 或容器仓库。

> CLI 发布包只包含可执行文件、部署配置和清单，**不包含容器镜像**。请先自行构建并推送平台后端、平台 Web、Flink Runtime 三类镜像，再在配置中替换 `components.platform.backendImage`、`components.platform.frontendImage` 和 `components.flink.runtimeImage`，使用不可变 tag 或 digest。构建方法见 [镜像构建](image-build.md)。

## 2. 安装 cloudmarshctl

从 [v0.1.1 Release](https://github.com/cloudmarsh-labs/cloudmarshctl/releases/tag/v0.1.1) 下载对应包和 `SHA256SUMS`，以下为 Linux/amd64 示例：

```bash
curl -fLO https://github.com/cloudmarsh-labs/cloudmarshctl/releases/download/v0.1.1/cloudmarshctl_0.1.1_linux_amd64.tar.gz
curl -fLO https://github.com/cloudmarsh-labs/cloudmarshctl/releases/download/v0.1.1/SHA256SUMS
sha256sum -c SHA256SUMS --ignore-missing
tar -xzf cloudmarshctl_0.1.1_linux_amd64.tar.gz
cd cloudmarshctl_0.1.1_linux_amd64
./bin/cloudmarshctl --help
```

Release 提供 Linux 与 macOS 的 amd64/arm64 包；macOS 校验可使用 `shasum -a 256 -c SHA256SUMS --ignore-missing`。从源码构建时，在工具仓库根目录创建 `bin/`，进入 `installer` 编译后再返回：

```bash
git clone https://github.com/cloudmarsh-labs/cloudmarshctl
cd cloudmarshctl
mkdir -p bin
cd installer
go build -o ../bin/cloudmarshctl ./cmd/cloudmarshctl
cd ..
./bin/cloudmarshctl --help
```

## 3. 生成并检查配置

```bash
./bin/cloudmarshctl init --profile demo -f lakehouse-install.yaml
./bin/cloudmarshctl plan -f lakehouse-install.yaml
```

`demo` 适合单机验证，`production` 需要补齐持久存储、Ingress TLS、备份、Secret 和镜像占位值。编辑 `lakehouse-install.yaml` 中的 3 个镜像地址（`components.platform.backendImage`、`components.platform.frontendImage`、`components.flink.runtimeImage`）后，再执行安装：

```bash
./bin/cloudmarshctl install -f lakehouse-install.yaml
```

## 4. 本地体验

如使用低资源本地方式，可独立执行 `local`（使用 `lakehouse-local.yaml`，不存在时自动生成），不要与上面的 `demo`/`lakehouse-install.yaml` 流程串行或混用配置文件：

```bash
./bin/cloudmarshctl local
```

部署后按命令输出的地址访问；初始管理员凭据以安装输出或 Secret 为准，首次登录后请修改。

## 5. 验证与下一步

```bash
./bin/cloudmarshctl status -f lakehouse-install.yaml
./bin/cloudmarshctl access -f lakehouse-install.yaml
./bin/cloudmarshctl doctor -f lakehouse-install.yaml
```

首次登录后，先按 [数据源](data-source.md) 登记数据，再按 [SQL 查询](sql-query.md) 或 [使用示例](examples.md) 完成同步与查询。部署排错、升级和卸载见 [部署与运维](deployment.md)，完整命令与选项见 [CLI 使用、部署与运维](cli.md)，更多文档见 [文档索引](#/)。

相关：[能力边界](capabilities.md) · [环境要求](requirements.md) · [源码布局](source-layout.md)
