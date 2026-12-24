# 使用示例

以下示例假设已按 [快速开始](quickstart.md) 完成部署并登录平台。页面入口以默认 Vben 前端为准。

## 示例 1：MySQL 数据入湖

1. 打开「数据源 → 新增数据源」，类型选 MySQL，填写主机、端口、库名和只读账号，保存后测试连接。
2. 点击「探表」，确认源表与字段已出现。
3. 打开「任务管理」，新建 SQL 加工或批同步任务：源选 MySQL 表，目标选平台湖仓，选择全量覆盖或按字段增量。
4. 预览 SQL 和 FlinkDeployment，按需调整资源配置与调度，保存并发布。
5. 在任务详情查看运行状态、Flink Dashboard 和日志，确认成功后可查询目标表。

## 示例 2：MySQL CDC 到湖仓

1. 确认 MySQL 开启 binlog，账号具备复制权限；在数据源中登记并探表。
2. 新建「实时同步 → CDC 任务」，选择源库表与目标湖仓库表，设置表映射和启动模式（首次使用默认快照）。
3. 预览 `pipeline.yaml` 和 FlinkDeployment，发布后任务常驻运行；CDC 任务不参与定时调度和 DAG。
4. 对源表执行新增、更新、删除，核对湖仓结果；重启后确认能从 savepoint/offset 恢复。

## 示例 3：Excel 一次入湖

1. 在数据源页面点击「Excel 入湖」，上传 `.xlsx`。
2. 填目标 Catalog（如 `lakehouse`）、Database 和表/表前缀，选择覆盖或追加。
3. 点击「开始入湖」，平台按 Sheet 生成源表并发布任务；在任务列表查看每个 Sheet 的执行结果。

## 示例 4：湖仓 SQL 查询

1. 打开「SQL 工作台」，Catalog 选 `lakehouse`。
2. 展开 `ods` 库，选择表并运行 `SELECT * FROM lakehouse.ods.orders LIMIT 20;`。
3. 选择查询资源组后运行，查看结果并导出 CSV。详见 [SQL 查询](sql-query.md)。

## 示例 5：湖仓到 ClickHouse 加速

1. 在数据源中登记 ClickHouse（HTTP/HTTPS/Native 协议与端口要匹配）并探表。
2. 新建数据加速任务：源为湖仓 `lakehouse` 表，目标为 ClickHouse，目标库表名与源表保持一致；选择引擎模式、分区/TTL。
3. 预览并发布，通过任务详情查看 Runner 运行状态；当前加速任务入口在任务管理中，资产页独立加速管理尚未完整交付。

## 示例 6：命令行安装与检查

```bash
./bin/cloudmarshctl init --profile demo -f lakehouse-install.yaml
./bin/cloudmarshctl plan -f lakehouse-install.yaml
./bin/cloudmarshctl install -f lakehouse-install.yaml --exposure NodePort
./bin/cloudmarshctl doctor -f lakehouse-install.yaml
```

相关：[数据源](data-source.md) · [SQL 查询](sql-query.md) · [部署与运维](deployment.md) · [能力边界](capabilities.md)
