# SQL 查询使用指引

SQL 工作台通过 Trino 对湖仓和已配置的 Catalog 执行只读查询。入口：左侧「数据开发 → SQL 工作台」。

![演示模式下的 SQL 工作台：打开工作台、输入并选中 SELECT 1 AS example](/guide/assets/query.svg)

> 演示模式：选中一段 SQL 后，运行按钮会变成「运行选中 SQL」。

## 页面能力

- **数据目录**：左侧展示当前 Catalog 的 Schema 和表，可搜索、展开、点击表名补全 SQL，点击「刷新元数据」重新读取。
- **Catalog 切换**：编辑器上方选择 Catalog。`lakehouse` 读取平台湖仓元数据；其他 Catalog（例如 ClickHouse）通过 Trino 读取库表，自动使用 `catalog.schema.table` 写法。
- **编辑与运行**：支持 Trino SQL 语法高亮、格式化、清空、保存和下载 `.sql`。`⌘/Ctrl + Enter` 运行；选中文本后只执行选中内容。
- **查询队列**：选择资源组和优先级（交互优先/普通）后提交。资源组有并发上限和最大运行时间，页面展示运行中、等待中、P95 等待及队列位置，可取消查询。
- **结果**：支持结果表格分页和「导出 CSV」；部分典型查询会展示趋势图。单次返回行数由后端配置限制，前端分页仅针对本次返回数据。
- **已保存查询与最近查询**：保存当前 SQL 便于复用；最近查询显示已执行记录，可重新载入编辑器。

## 使用步骤

1. 打开 SQL 工作台，确认右上角为「只读查询」（演示模式会显示「演示数据」）。
2. 在左侧选择 Catalog，展开数据库并确认表与字段；也可以直接手写 SQL。
3. 选择查询资源组，按需设置优先级，点击「运行」或按快捷键。
4. 等待查询完成，查看结果、耗时和返回行数；需要留档时导出 CSV。
5. 常用 SQL 可点击「保存」并命名；复杂查询先选中片段再运行，避免整段提交。

## 可只读查询的示例

```sql
SHOW SCHEMAS IN lakehouse;
SHOW TABLES IN lakehouse.ods;
DESCRIBE lakehouse.ods.orders;
SELECT * FROM lakehouse.ods.orders LIMIT 20;
```

ClickHouse Catalog 的写法取决于 Trino Catalog 配置，例如：

```sql
SHOW SCHEMAS IN clickhouse;
SELECT count(*) FROM clickhouse.default.orders;
```

## 配置与边界

- 查询地址、超时、最大返回行数和只读限制由后端 `TRINO_BASE_URL`、`TRINO_QUERY_TIMEOUT_SECONDS`、`TRINO_QUERY_MAX_ROWS`、`TRINO_QUERY_READ_ONLY` 控制；默认只读，不要依赖工作台执行 DDL/DML。
- 查询队列支持资源组并发控制；当前队列、结果和近期记录保存在后端进程内，重启会清空，多副本之间不共享。
- 结果按当前租户和权限过滤；Trino JWT 与权限组由部署和平台管理配置，详见 [部署与运维](deployment.md) 及平台 SQL 工作台相关文档。
- 大数据量查询请加分区过滤和 `LIMIT`；导出 CSV 只包含当前返回的结果，不是全量导出。

相关：[数据源](data-source.md) · [使用示例](examples.md) · [能力边界](capabilities.md) · [部署与运维](deployment.md)
