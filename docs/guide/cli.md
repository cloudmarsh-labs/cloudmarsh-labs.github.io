# CLI 使用、部署与运维

`cloudmarshctl` 是云泽大数据管理平台（CloudMarsh）的命令行部署与运维工具，单独维护在 [cloudmarsh-labs/cloudmarshctl](https://github.com/cloudmarsh-labs/cloudmarshctl)。它把 Helm release 与 Kustomize 清单收敛为一条安装流程：按依赖顺序编排组件、检查前置条件、运行 bootstrap，并支持状态查看、升级和卸载。

## 适用边界

- 负责部署与维护 Kubernetes Operators（Flink、CloudNativePG、ClickHouse、MinIO、cert-manager、Prometheus）、PostgreSQL、MinIO、ClickHouse、Kafka、Amoro、Flink Runtime 资源、Trino、可观测组件以及平台 API/Web。
- 不替代 Kubernetes、CNI、Ingress Controller、CSI 或镜像仓库，也不负责平台业务任务本身。
- CLI 发布包只包含可执行文件、部署配置和清单，**不包含任何容器镜像**。部署前必须自行构建并推送平台后端、平台 Web 和 Flink Runtime 三类镜像，并替换配置中的 3 个镜像地址。
- 安装器只验证组件就绪与基础 bootstrap，不代表所有业务路径都已经验证。

## 安装与源码构建

Release 提供 `linux`/`darwin` × `amd64`/`arm64` 包及 `SHA256SUMS`。以下为 Linux/amd64 的 v0.1.1 示例：

```bash
curl -fLO https://github.com/cloudmarsh-labs/cloudmarshctl/releases/download/v0.1.1/cloudmarshctl_0.1.1_linux_amd64.tar.gz
curl -fLO https://github.com/cloudmarsh-labs/cloudmarshctl/releases/download/v0.1.1/SHA256SUMS
sha256sum -c SHA256SUMS --ignore-missing
tar -xzf cloudmarshctl_0.1.1_linux_amd64.tar.gz
cd cloudmarshctl_0.1.1_linux_amd64
./bin/cloudmarshctl --help
```

macOS 使用 `shasum -a 256 -c SHA256SUMS --ignore-missing`。

从源码构建需要 Go 1.24+。在 `cloudmarshctl` 仓库根目录创建 `bin/`，进入 `installer` 编译并返回：

```bash
git clone https://github.com/cloudmarsh-labs/cloudmarshctl
cd cloudmarshctl
mkdir -p bin
cd installer
go build -o ../bin/cloudmarshctl ./cmd/cloudmarshctl
cd ..
./bin/cloudmarshctl --help
```

安装器读取 `installer/components.yaml`、`charts/`、`profiles/` 及内部平台清单路径；仅在源码目录构建运行时，建议同时检出平台主仓库或使用包含所需清单与配置的 Release 包，不要在缺少这些资源的目录中直接运行。

## 全局选项与 profile

全局选项：`-f, --file`（默认 `lakehouse-install.yaml`）、`--dry-run`、`--yes`、`--developer`、`--log-level info|debug`。`--developer` 仅用于本地 localhost 端口转发，不改变集群资源，部署本身不需要它。

| profile | 适用场景 | 要点 |
| --- | --- | --- |
| `demo` | 单机验证 | 使用 `lakehouse-install.yaml` 等配置，校验组件就绪与基础 bootstrap |
| `local` | 低资源单机体验 | 独立使用 `lakehouse-local.yaml`（不存在时自动生成），低资源规格和 NodePort |
| `production` | 正式部署 | 显式持久存储、Ingress TLS、备份、Secret、不可变镜像；替换全部占位值 |
| `production-reference` | 参考生产拓扑演练 | CNPG、MinIO Tenant、Altinity CHI 小规格参考拓扑 |
| `external` | 接管已有外部服务 | 跳过内置 bootstrap，可用 `bootstrap -m` 叠加自定义清单 |

`local` 与 `demo`/`lakehouse-install.yaml` 流程二选一，不要串行执行或混用配置文件。

## 首次配置与安装

```bash
# 生成 demo 配置；可选 profile：demo、local、production、production-reference、external 等
./bin/cloudmarshctl init --profile demo -f lakehouse-install.yaml
# 查看依赖计划（不改变集群）
./bin/cloudmarshctl plan -f lakehouse-install.yaml
# 离线渲染解析后的计划（不调用 kubectl/helm）
./bin/cloudmarshctl render -f lakehouse-install.yaml -o lakehouse-resolved-plan.yaml
```

编辑 `lakehouse-install.yaml` 中的 3 个镜像地址，使用不可变 tag 或 digest，再执行安装：

```bash
./bin/cloudmarshctl install -f lakehouse-install.yaml --exposure NodePort
./bin/cloudmarshctl status -f lakehouse-install.yaml
./bin/cloudmarshctl access -f lakehouse-install.yaml
./bin/cloudmarshctl doctor -f lakehouse-install.yaml
kubectl get pods -n lakehouse -w
```

`--exposure` 支持 `NodePort`、`LoadBalancer`、`ClusterIP`、`Ingress`。等待 Pod 就绪后打开 `access` 输出的 Web 地址。初始管理员凭据以安装输出或 Secret 为准，仅用于本地验证，首次登录后必须修改；正式环境通过 Secret 注入强密码。

`production` profile 还需替换全部 `REPLACE_WITH_*`，并提前准备模板引用的 Secret（平台、数据库、对象存储、镜像拉取、Trino JWT、Grafana、Alertmanager 与 WeCom 等）。安装前需导出 `AMORO_ADMIN_PASSWORD`，因为打包的 Amoro chart 尚不支持 `existingSecret`。若改用 `artifactMode: pvc`，保持 `artifactAccessMode: ReadWriteMany`。

## 命令与使用示例

```bash
# 低资源本地部署；默认使用 lakehouse-local.yaml，不存在时生成
./bin/cloudmarshctl local
# 使用现有配置安装；--exposure 支持 NodePort、LoadBalancer、ClusterIP、Ingress
./bin/cloudmarshctl install -f lakehouse-install.yaml --exposure NodePort
# 查看资源与访问入口
./bin/cloudmarshctl status -f lakehouse-install.yaml
./bin/cloudmarshctl access -f lakehouse-install.yaml
# 只读依赖检查
./bin/cloudmarshctl doctor -f lakehouse-install.yaml
# 应用 bootstrap 清单
./bin/cloudmarshctl bootstrap -f lakehouse-install.yaml -m manifests/bootstrap.yaml
```

`render` 完全离线展开打包的 chart、values 和 Kustomize 清单；`install` 才会执行安装，并在安装前创建临时检查 Pod 验证 Flink Runtime 镜像中的驱动、SQL Runner、CDC、S3 和 Prometheus 插件，检查失败会阻止安装。`--dry-run` 只打印将执行的命令。

### artifacts 构件管理

`artifacts` 用于校验或管理本地依赖包（仅 `artifactMode: pvc` 兼容路径需要发布）：

```bash
./bin/cloudmarshctl artifacts list
./bin/cloudmarshctl artifacts pull
./bin/cloudmarshctl artifacts verify
./bin/cloudmarshctl artifacts manifest -o lakehouse-artifacts.yaml
./bin/cloudmarshctl artifacts publish --namespace lakehouse
```

默认 `artifactMode: image` 使用 Runtime 镜像提供依赖；`artifactMode: pvc` 仅用于兼容已有部署。构建 Flink Runtime 时，`cloudmarshctl` 已自带内部资源路径 `lakehouse-platform/artifacts/artifacts.lock.json`，无需复制锁文件，锁中两个无公开下载地址的 unverified JAR 为可选依赖，缺失时会跳过。标准步骤为 `artifacts pull` 与 `artifacts verify`，然后执行 `installer/scripts/build-flink-runtime.sh`。

## 部署验证、排错与访问

```bash
kubectl get pods -n lakehouse -w
./bin/cloudmarshctl status -f lakehouse-install.yaml
./bin/cloudmarshctl access -f lakehouse-install.yaml
./bin/cloudmarshctl doctor -f lakehouse-install.yaml
```

Web/API 分离时可在 Web 地址后追加 `?apiUrl=http://<节点IP>:<API端口>/api/v1`。Docker Desktop 等本地环境端口映射受限时，可用 `--developer` 启动临时 port-forward：

```bash
./bin/cloudmarshctl --developer local
./bin/cloudmarshctl --developer access -f lakehouse-local.yaml
```

该进程需持续运行，按 `Ctrl-C` 停止且不改变集群资源。

排错时先启用调试日志并查看事件、Pod、日志与 Helm：

```bash
./bin/cloudmarshctl --log-level debug install -f lakehouse-install.yaml
kubectl get events -n lakehouse --sort-by=.lastTimestamp
kubectl describe pod -n lakehouse <pod>
kubectl logs -n lakehouse <pod> --tail=200
helm list -A
```

常见问题包括镜像拉取失败（仓库、凭据、tag）、StorageClass/PVC 未绑定、NodePort/防火墙冲突、Kubernetes 版本不足、Flink Runtime 检查失败、Secret/RBAC/Ingress 未就绪。Flink Runtime 缺少驱动、CDC、SQL runner、S3 或 Prometheus 插件时，按[镜像构建](image-build.md)准备依赖并重新构建推送镜像。

## 升级

先备份数据库和对象存储，再修改配置中的镜像或组件参数：

```bash
./bin/cloudmarshctl plan -f lakehouse-install.yaml
./bin/cloudmarshctl upgrade -f lakehouse-install.yaml
```

`upgrade` 复用安装流程升级受管 release，数据面升级前应确认备份。仅滚动平台 API/Web 镜像时用 `upgrade-platform`（不触碰 Helm release、Service、ConfigMap、PVC；更新前校验 namespace UID，失败会回滚本次补丁）：

```bash
NS=lakehouse; UID=$(kubectl get ns "$NS" -o jsonpath='{.metadata.uid}')
./bin/cloudmarshctl upgrade-platform --namespace "$NS" --namespace-uid "$UID" \
  --backend-image registry.example.com/cloudmarsh/backend:0.1.1 \
  --frontend-image registry.example.com/cloudmarsh/frontend:0.1.1 --timeout 5m
```

请显式传入自建镜像；可先用 `--dry-run` 查看命令。

## 卸载

默认卸载保留 PVC、Flink CR 和 CRD，便于保留数据或复用集群：

```bash
./bin/cloudmarshctl uninstall -f lakehouse-install.yaml --yes
```

仅一次性验证环境才删除数据、命名空间或 CRD：

```bash
./bin/cloudmarshctl uninstall -f lakehouse-install.yaml --keep-data=false --delete-namespaces --yes
./bin/cloudmarshctl uninstall -f lakehouse-install.yaml --keep-data=false --delete-namespaces --delete-crds --yes
```

`--delete-namespaces` 仅删除安装器创建的带归属标记的命名空间；`--delete-crds` 仅删除本次安装创建且无残留 CR 的 CRD。`--purge-data` 未实现，删除 PVC 必须走单独评审的数据清理流程。

相关：[快速开始](quickstart.md) · [部署、验证与运维](deployment.md) · [镜像构建](image-build.md) · [环境要求](requirements.md) · [源码布局](source-layout.md)
