# 镜像构建与配置

云泽大数据管理平台部署需要三类镜像：平台后端、平台 Web、Flink Runtime。CLI 发布包不包含任何镜像，请构建并推送到自己的仓库，再通过配置替换默认镜像地址。

## 平台后端

先检出平台主仓库，在其根目录执行；构建上下文为 `backend/`，需要 Go 1.24：

```bash
git clone https://github.com/cloudmarsh-labs/cloudmarsh
cd cloudmarsh
docker buildx build --platform linux/amd64 \
  -t registry.example.com/cloudmarsh/backend:0.1.0 \
  ./backend --push
```

默认使用 `golang:1.24-alpine` 和 `alpine:3.20`，可通过 `GO_BUILDER_IMAGE`、`RUNTIME_BASE_IMAGE`、`GOPROXY` 覆盖。入口为 `/app/lakehouse-platform serve`。

## 平台 Web

在同一平台主仓库根目录执行，Dockerfile 路径为 `frontend-vben/apps/web-antd/Dockerfile.k8s`，构建上下文为仓库根目录 `.`：

```bash
docker buildx build --platform linux/amd64 \
  -f frontend-vben/apps/web-antd/Dockerfile.k8s \
  -t registry.example.com/cloudmarsh/frontend:0.1.0 \
  . --push
```

镜像包含平台 Web；平台 `/guide/` 仅跳转到独立文档站 <https://cloudmarsh-labs.github.io/>，`/docs/` 仍是后端 Swagger。需要启用 DSH 时追加 `--build-arg VITE_DSH_ENABLED=true`，并同时部署 DSH Agent 和匹配 Token；未部署时保持默认 `false`。

## Flink Runtime

构建脚本位于部署工具仓库 `cloudmarshctl` 的 `installer/scripts/build-flink-runtime.sh`，仅存在于工具源码中。`cloudmarshctl` 仓库已自带内部资源路径 `lakehouse-platform/artifacts/artifacts.lock.json`，无需从主仓库复制锁文件；脚本按工具仓库根目录定位并校验该 lock。

lock 中除有公开下载地址的官方构件外，还包含两个无公开下载地址的 unverified 依赖：`unverified/flink-connector-jdbc-clickhouse-4.0-SNAPSHOT.jar` 与 `unverified/lakehouse-acceleration-runner-1.0.18.jar`。二者均为可选依赖，缺失时会跳过，不影响 `artifacts pull`、`artifacts verify` 和镜像构建。标准步骤在工具仓库根目录执行：

```bash
./bin/cloudmarshctl artifacts pull
./bin/cloudmarshctl artifacts verify
```

校验通过后，从工具仓库根目录执行构建（`PUSH=true` 时推送多架构镜像）：

```bash
IMAGE_REPOSITORY=registry.example.com/cloudmarsh/flink-runtime \
IMAGE_TAG=1.20.3-cdc-3.7.0-postgresql \
PUSH=true ./installer/scripts/build-flink-runtime.sh
```

脚本只把 Dockerfile 和锁定构件放入临时构建目录，构建多架构镜像并推送。构件或 Dockerfile 改变时换新 tag，不要覆盖运行中环境已拉取的 tag。Runtime 镜像内含 Flink SQL Runner、CDC、Iceberg、S3、Kafka、JDBC 及 MySQL/PostgreSQL/ClickHouse 连接器；未验证的 ClickHouse 兼容包和 acceleration runner 为可选依赖，缺失时跳过。安装前会创建临时检查 Pod 验证 Flink Runtime 镜像中的驱动、SQL Runner、CDC、S3 和 Prometheus 插件；检查失败会阻止安装。

## 配置替换

在安装 YAML 中设置不可变引用（共 3 个镜像地址）：

```yaml
components:
  platform:
    backendImage: registry.example.com/cloudmarsh/backend:0.1.0
    frontendImage: registry.example.com/cloudmarsh/frontend:0.1.0
    imagePullPolicy: IfNotPresent
  flink:
    artifactMode: image
    runtimeImage: registry.example.com/cloudmarsh/flink-runtime:1.20.3-cdc-3.7.0-postgresql
```

不要使用 `latest` 或省略 tag；digest 也可接受。私有仓库需要在目标命名空间配置 `imagePullSecrets`，或使节点可拉取。`production` profile 中的镜像占位值必须全部替换。

详细的组件与环境说明见[部署与运维](deployment.md)、[快速开始](quickstart.md)、[CLI 使用、部署与运维](cli.md) 以及 [cloudmarshctl 仓库](https://github.com/cloudmarsh-labs/cloudmarshctl#readme)。
