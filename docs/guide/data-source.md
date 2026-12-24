# 数据源使用指引

数据源页面用于登记连接、测试连通性和发现库表元数据。入口：左侧「数据开发 → 数据源」。新增数据源后先「测试」，再「探表」；探表结果写入平台元数据，供建任务时选择源表和字段。

![演示模式下的数据源操作：列表、新增表单与已有示例库表](/guide/assets/source.svg)

> 演示模式：填写 MySQL 连接信息，查看已有数据源的表。

## 支持的类型

| 类型 | 主要用途 | 连接要点 |
| --- | --- | --- |
| MySQL | 批同步、SQL 加工、SQL CDC | 主机、端口（默认 3306）、库、账号；CDC 需 binlog 与复制权限 |
| PostgreSQL | 批同步、SQL 加工、CDC | 主机、端口（默认 5432）、库、账号；CDC 需逻辑复制权限，并确保运行镜像包含 PostgreSQL CDC 连接器 |
| ClickHouse | SQL 加工、数据加速目标 | 支持 `http`（8123）、`https`（8443）、`native`（9000/9440） |
| MongoDB | 实时 CDC | 填写完整 MongoDB URI，如 `mongodb://user:pass@host:27017/admin` |
| Kafka | 流式同步 | 填 Brokers、Topic、Consumer Group 与安全协议（PLAINTEXT/SSL/SASL_*） |
| Excel | 一次性入湖 | 在「Excel 入湖」上传 `.xlsx`，每个 Sheet 生成源表并可发布入湖任务 |

## 操作步骤

1. 点击「新增数据源」，填写名称、类型和连接参数。`连接参数` 为可选的键值配置，例如 PostgreSQL 的 `sslmode=require`、MySQL 的 `charset=utf8mb4`、Kafka 的 `sasl.mechanism=SCRAM-SHA-512`。
2. 保存后点击「测试」。连接失败时先确认从平台后端 Pod 到目标地址、端口、防火墙和账号权限均可达。
3. 点击「探表」，选择数据库并查看表与字段。探表按库替换已有元数据；删除源表不会自动修改已引用它的任务，发布时会重新校验。
4. 需要更新时重新「探表」；删除数据源前确认没有任务引用，否则后端会拒绝。

## 权限与网络

- 账号只需所需库表的读取和元数据访问权限；CDC 账号还需要复制/读取 binlog、WAL 或 MongoDB oplog 的权限。
- 平台后端运行在集群内，连接地址应使用集群可达的 DNS/IP，不要填本机 `localhost`。
- 密码等敏感字段只保存在平台数据库；不要在连接参数或任务 SQL 中放置明文密钥。
- Excel 入湖依赖对象存储和 Flink 运行环境，需先完成平台部署。

## 常见问题

- ClickHouse 连不上：确认协议与端口匹配，`http` 用 8123、`https` 用 8443、`native` 用 9000/9440。
- 探表为空：核对默认数据库名、账号对 `information_schema`/系统表的权限，以及库中是否确有表。
- MongoDB 连接失败：确认 URI 中的库名与认证库正确，并检查网络访问白名单。
- Kafka 认证失败：确认安全协议与 SASL 机制匹配，用户名密码和连接参数完整。
- PostgreSQL CDC 无法启动：确认已开启逻辑复制、账号具备复制权限，并检查 Flink Runtime 镜像中的 PostgreSQL CDC 连接器。

相关：[SQL 查询](sql-query.md) · [使用示例](examples.md) · [能力边界](capabilities.md) · [部署与运维](deployment.md)
