# 部署、验证与运维

本文覆盖 `cloudmarshctl` 的安装后验证、排错、升级和卸载。命令均以 Release 包根目录的 `./bin/cloudmarshctl` 为例；全局选项、profile、命令清单和构件管理见 [CLI 使用、部署与运维](cli.md)。

## 验证

```bash
./bin/cloudmarshctl status -f lakehouse-install.yaml
./bin/cloudmarshctl access -f lakehouse-install.yaml
./bin/cloudmarshctl doctor -f lakehouse-install.yaml
kubectl get pods -n lakehouse -w
helm list -A
```

`status` 列出 Helm release 和命名空间资源；`access` 打印 Web/API 等入口；`doctor` 执行只读检查。就绪较慢时等待 Pod 变为 Ready。安装器只验证组件就绪和基础 bootstrap，不代表所有业务路径已验证。

## 排错

先看失败组件，再启用调试日志：

```bash
./bin/cloudmarshctl --log-level debug install -f lakehouse-install.yaml
kubectl get events -n lakehouse --sort-by=.lastTimestamp
kubectl describe pod -n lakehouse <pod>
kubectl logs -n lakehouse <pod> --tail=200
```

常见原因：

- 镜像拉取失败：仓库不可达、未登录、镜像不存在或 tag 不可变性校验失败。请使用自行构建并推送的镜像。
- StorageClass 或容量不足：确认默认 StorageClass、PVC 绑定和节点磁盘。
- 端口占用：NodePort 冲突或节点防火墙。可用 `--exposure ClusterIP|Ingress|NodePort|LoadBalancer` 调整。
- Flink Runtime 镜像检查失败：缺少驱动、CDC、SQL runner、S3 或 Prometheus 插件。按 [镜像构建](image-build.md) 准备依赖并重新构建推送镜像。
- Helm/Kubernetes 版本不满足：确认 Kubernetes 1.29+、`helm` 在 `PATH`，并在目标 context 操作。
- Pod 处于 ContainerCreating/Pending：查看 event，确认 Secret、PVC、RBAC、Ingress 和网络策略。

浏览器访问 NodePort 时，如 Web 与 API 分开暴露，可在 Web 地址后追加 `?apiUrl=http://<节点IP>:<API端口>/api/v1`。本机端口映射受限时可临时使用 `--developer`，它只建立本地 port-forward，不改变集群资源。

需要手工叠加 bootstrap 清单时，可执行：

```bash
./bin/cloudmarshctl bootstrap -f lakehouse-install.yaml -m manifests/bootstrap.yaml
```

## 升级

先备份数据库和对象存储，再修改配置中的镜像或组件参数：

```bash
./bin/cloudmarshctl plan -f lakehouse-install.yaml
./bin/cloudmarshctl upgrade -f lakehouse-install.yaml
```

`upgrade` 复用安装流程升级受管 release，数据面升级前应确认备份。仅滚动平台镜像时，可用 `upgrade-platform`（只改 API/Web Deployment 的镜像，不触碰 Helm release、Service、ConfigMap、PVC）：

```bash
NS=lakehouse; UID=$(kubectl get ns "$NS" -o jsonpath='{.metadata.uid}')
./bin/cloudmarshctl upgrade-platform --namespace "$NS" --namespace-uid "$UID"   --backend-image registry.example.com/cloudmarsh/backend:<tag>   --frontend-image registry.example.com/cloudmarsh/frontend:<tag> --timeout 5m
```

`upgrade-platform` 在更新前校验 namespace UID，失败会回滚本次补丁；请显式传入自建镜像，并可用 `--dry-run` 先查看命令。

## 卸载

```bash
./bin/cloudmarshctl uninstall -f lakehouse-install.yaml --yes
```

默认保留 PVC、Flink CR 和 CRD，便于保留数据或复用集群。只有一次性验证环境才删除命名空间或 CRD：

```bash
./bin/cloudmarshctl uninstall -f lakehouse-install.yaml --keep-data=false --delete-namespaces --yes
./bin/cloudmarshctl uninstall -f lakehouse-install.yaml --keep-data=false --delete-namespaces --delete-crds --yes
```

`--delete-namespaces` 仅删除带安装器归属标记的命名空间；`--delete-crds` 仅删除本次安装创建且无残留实例的 CRD。`--purge-data` 未实现，删除 PVC 必须走单独评审的数据清理流程。

相关：[快速开始](quickstart.md) · [CLI 使用、部署与运维](cli.md) · [镜像构建](image-build.md) · [能力边界](capabilities.md) · [源码布局](source-layout.md)
