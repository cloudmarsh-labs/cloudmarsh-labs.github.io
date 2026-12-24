# 能力边界

云泽大数据管理平台是湖仓接入与同步的控制面，负责配置、生成、发布、观测和编排；实际的 Flink 作业由 Kubernetes 上的 Flink Operator 运行。核心组成：平台主仓库根目录下的 `backend`（Go 后端）、`frontend-vben`（Vben 前端）、`deploy`（部署清单）与 `artifacts`（构件锁与依赖），以及独立的 `cloudmarshctl`（安装与运维 CLI）。

## 已提供的能力

- **数据源**：MySQL、PostgreSQL、ClickHouse、MongoDB、Kafka、Excel 的连接登记、测试与元数据发现（各类型能力不同）。
- **同步与加工**：外部库到湖仓的批同步、SQL 加工、MySQL/PostgreSQL/MongoDB 的 SQL CDC 与 CDC Pipeline YAML、Kafka 流式同步、Excel 入湖、湖仓到 ClickHouse 的数据加速。
- **编排与运维**：DAG（仅编排平台内任务）、CronJob 调度、手动补数、回溯感知、运行记录、日志、Flink Dashboard、Grafana（JWT SSO）和 WeCom 失败告警。
- **湖仓与查询**：Amoro REST Catalog + Iceberg、Trino SQL 工作台（只读查询、Catalog 浏览、结果导出、查询队列）、湖仓资产与血缘、租户与权限组、审计。
- **部署**：`cloudmarshctl` 管理 Helm/Kustomize 组件，支持 `init`/`plan`/`render`/`local`/`install`/`bootstrap`/`access`/`status`/`doctor`/`upgrade`/`upgrade-platform`/`uninstall` 与构件管理。

## 明确的边界

- MySQL、PostgreSQL、MongoDB 的 CDC 能力取决于源库权限和运行镜像；需要开启相应的日志或复制能力。
- 数据加速链路（湖仓 → ClickHouse）要求源表在湖仓、目标为 ClickHouse，且目标库表与源表同名；加速页面的独立管理入口尚未完整交付，现有链路通过任务管理创建。
- Paimon → Iceberg 为部分开发状态，需要外部 runner JAR、入口类和可用表结构，数据源页没有 Paimon 探表表单。
- 查询队列与近期结果保存在后端进程内存，重启清空，多副本不共享；SQL 工作台默认只读。
- 平台不是通用调度平台、数据开发 IDE 或 BI 工具；不替代 Airflow/DolphinScheduler，不做跨集群联邦调度、完整数仓建模、列级/行级数据安全治理。
- DSH Agent 和通用 AI 均为可选能力，默认不部署；未配置时对应菜单和诊断能力隐藏或报错。AI 控制台仍属实验性能力，会话状态不持久化。
- 安装器验证组件就绪和基础 bootstrap，不证明每条业务链路都通过；发布前仍需按 [部署与运维](deployment.md) 做业务验收。
- `installer/` 属于 `cloudmarshctl` 仓库；平台主仓库包含平台服务、部署清单与构件锁，不包含安装器和 Flink 任务样例。

相关：[环境要求](requirements.md) · [源码布局](source-layout.md) · [快速开始](quickstart.md) · [许可证](license.md)
