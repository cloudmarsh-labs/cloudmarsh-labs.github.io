export function engineeringPages({ section, table }) {
  const architecture = {
    title: '架构设计',
    description: '控制面保存配置与发布版本；Flink 作业在 Kubernetes 上直接读写数据',
    aliases: '架构 分层 控制面 执行面 数据流 版本化 发布 权限 边界',
    toc: [['系统分层', 'layers'], ['控制流与数据流', 'topology'], ['版本化发布', 'release'], ['编排与数据加速', 'versioning'], ['状态与权限边界', 'boundaries']],
    html: `
      ${section('layers', '系统分层', table(['层', '组件', '职责'], [
        ['控制面', 'Vben、Go API、PostgreSQL', '租户权限、数据源、任务配置、版本历史与运行记录'],
        ['执行面', 'Kubernetes、Flink Operator、Flink 1.20', '接收声明式资源，调度并运行 SQL、CDC 与加速作业'],
        ['湖仓与查询', 'S3 / MinIO、Iceberg、Amoro、Trino', '保存数据文件和快照，提供表目录与交互查询'],
        ['扩展', 'ClickHouse、Kafka、Prometheus、Grafana、Loki', '按需提供查询加速、消息接入、监控和日志'],
      ]))}
      ${section('topology', '控制流与数据流', `
        <figure class="architecture-map" aria-label="控制流与数据流">
          <div class="architecture-lane focus-lane"><span class="lane-label">发布</span><span>任务配置与版本</span><span class="lane-arrow" aria-hidden="true">→</span><span>Kubernetes API</span><span class="lane-arrow" aria-hidden="true">→</span><span>Operator 与 Flink 作业</span></div>
          <div class="architecture-lane"><span class="lane-label">数据流</span><span>源库 / Kafka</span><span class="lane-arrow" aria-hidden="true">→</span><span>Flink SQL / CDC</span><span class="lane-arrow" aria-hidden="true">→</span><span>Iceberg 或其他目标</span></div>
          <div class="architecture-lane"><span class="lane-label">查询</span><span>Trino</span><span class="lane-arrow" aria-hidden="true">→</span><span>从 Amoro 获取表元数据</span><span class="lane-arrow" aria-hidden="true">＋</span><span>从 S3 读取数据文件</span></div>
          <div class="architecture-lane"><span class="lane-label">回写</span><span>Kubernetes 资源事件</span><span class="lane-arrow" aria-hidden="true">→</span><span>运行状态同步</span><span class="lane-arrow" aria-hidden="true">→</span><span>PostgreSQL</span></div>
        </figure>
      `)}
      ${section('release', '版本化发布', `
        <ol class="numbered-list">
          <li>控制面根据任务类型和配置生成所需的 SQL、CDC YAML 和 Kubernetes 资源。</li>
          <li>发布先将产物写入版本快照。默认发布入口保存版本后，异步提交 ConfigMap、FlinkDeployment 和可选 CronJob。</li>
          <li>用发布 ID 和 <code>restartNonce</code> 将资源变更与运行记录关联。回滚时取出历史版本的文件并重新发布。</li>
          <li>控制面监听已标记的 Job、CronJob 和 FlinkDeployment，再结合 Flink 状态更新运行记录。</li>
        </ol>
        <p>验证发布时，核对版本记录、Operator 接纳状态、作业运行状态和目标数据。</p>
      `)}
      ${section('versioning', '编排与数据加速', `
        ${table(['场景', '设计'], [
          ['批处理与补数', '批任务可由 CronJob 调度，DAG 复用平台任务做依赖编排。补数按时间范围拆分实例，用 <code>execution_key</code> 关联执行。'],
          ['常驻 CDC', 'FlinkDeployment 运行持续同步任务。按源端与目标选择 Connector，并在运行环境配置 checkpoint 与恢复策略。'],
          ['Iceberg 到 ClickHouse', '全量加速跟踪 Iceberg 快照，先写 ClickHouse 影子表，再切换在线表。字段增量模式按配置的游标推进。'],
          ['Paimon 到 Iceberg', '专用 Runner 支持该链路，需要部署方提供对应 Runner 和源 Connector。'],
        ])}
      `)}
      ${section('boundaries', '状态与权限边界', `
        <p>平台按租户校验数据源和任务访问；发布使用目标命名空间的 ServiceAccount 和 RBAC。Trino 使用独立的 RS256 JWT，Coordinator 从集群内 API 获取 JWKS。</p>
        <p>恢复时分别检查三处状态：PostgreSQL 保存控制面状态，Flink checkpoint 和 savepoint 保存作业状态，对象存储和目录保存湖仓数据与表元数据。</p>
      `)}
    `,
  };

  const versions = {
    title: '组件与版本',
    description: '按安装清单核对 Helm chart、应用镜像和 Flink 连接器版本',
    aliases: 'Flink Iceberg Trino PostgreSQL Amoro Kafka ClickHouse MinIO Grafana Helm 版本',
    toc: [['版本口径', 'scope'], ['控制面', 'source'], ['数据服务', 'data'], ['计算与连接器', 'compute'], ['观测', 'observability'], ['参考拓扑', 'production'], ['升级验收', 'validation']],
    html: `
      ${section('scope', '版本口径', '<p>Helm chart 决定资源模板，应用版本取自 chart metadata。配置单独覆盖镜像时，以实际镜像 tag 或 digest 为准；交付时保留渲染结果中的镜像标识。</p>')}
      ${section('source', '控制面', table(['组件', '版本或要求'], [
        ['后端', 'Go 1.24.9+，Kubernetes client-go 0.31.5'],
        ['Web', 'Vben 5.7.0，Vue ^3.5.34，Ant Design Vue ^4.2.6'],
        ['Web 构建', 'Node ^22.18 或 ^24，pnpm 10.33.4'],
        ['本地 Compose 数据库', 'PostgreSQL 16 Alpine'],
      ]))}
      ${section('data', '数据服务', table(['组件', '默认 chart / 应用版本', '用途'], [
        ['PostgreSQL', '18.12.23 / 18.7.0', '控制面持久状态。local 镜像由 values 覆盖。'],
        ['CloudNativePG', '0.29.2 / 1.30.2', 'Operator。参考拓扑使用 CNPG Cluster。'],
        ['MinIO / Operator', '17.0.21 / 2025.7.23，Operator 0.2.9 / 7.1.1', 'S3 兼容对象存储。local 使用独立 MinIO。'],
        ['ClickHouse / Altinity', '0.3.13 / 25.3.6.10034，Altinity 0.27.4', '可选的数据加速目标。'],
        ['Kafka', '32.4.3 / 4.0.0', '按任务选用的消息接入组件。'],
        ['Amoro', '0.1.0 / 1.0.0-SNAPSHOT', 'Iceberg REST catalog。默认 values 镜像 tag 为 0.9.0-incubating-hadoop3。'],
        ['Trino', '1.45.0 / 484，values 镜像 tag 为 483', '按需启用的查询引擎。'],
      ]))}
      ${section('compute', '计算与连接器', table(['组件', '锁定版本', '配套要求'], [
        ['Flink Operator', '1.16.1', '配套 FlinkDeployment CRD。'],
        ['Flink 运行时', '1.20.3 / Java 17', '按任务选择含所需 Runner 与 JAR 的镜像。'],
        ['Flink CDC', '3.7.0-1.20', '按源端启用 MySQL 或 MongoDB CDC 等连接器。'],
        ['Iceberg / S3', 'Iceberg 1.10.1，S3 FS Presto 1.20.3', 'Iceberg Flink Runtime 与 AWS bundle 配套。'],
        ['Flink SQL Runner / JDBC', 'Runner 1.2.0，Flink JDBC 3.4.0-1.20', '按任务目标选择 JDBC 驱动。ClickHouse JDBC 兼容方言另行核验。'],
        ['Paimon', '按部署配置提供', 'Paimon Runner 与连接器按部署配置提供。'],
      ]))}
      ${section('observability', '观测', table(['组件', '默认版本', '用途'], [
        ['kube-prometheus-stack', 'Chart 93.6.1 / app 0.95.2', 'Prometheus、Grafana 与可选 Alertmanager。'],
        ['Loki', 'Chart 7.7.0 / app 3.6.20', '日志查询，local 默认关闭。'],
        ['Vector', 'Chart 0.62.1 / app 0.62.0-distroless-libc', '日志采集，local 默认关闭。'],
        ['cert-manager', 'Chart 1.21.3', '为需要证书的组件提供签发能力。'],
      ]))}
      ${section('production', '参考拓扑', `
        <p><code>production-reference</code> 使用单独的锁定包和 values，主要调整 CNPG Cluster、MinIO Tenant、Altinity ClickHouseInstallation 和配套服务。</p>
        ${table(['组件', '参考 chart'], [
          ['CNPG / Flink Operator', '0.29.0 / 1.15.0'],
          ['Trino', '1.42.2，values 镜像 tag 为 483'],
          ['Prometheus / Grafana', 'kube-prometheus 11.3.11 / Grafana 12.1.9'],
          ['Loki / Vector / Alloy', '7.3.0 / 0.58.0 / 1.0.8，可选'],
        ])}
      `)}
      ${section('validation', '升级验收', `
        <p>升级时将 Operator、CRD、Flink 镜像和 Connector 作为一组变更。先渲染目标 profile，再验证最小发布、目标写入和持久状态恢复。</p>
        <p>版本来源：<code>cloudmarshctl</code> 仓库的 <code>installer/charts/{releases,releases-production-reference}.yaml</code>、<code>installer/flink-runtime/Dockerfile</code>，以及平台仓库各应用构建文件。安装器与平台主仓库分开维护，发布包不包含容器镜像；升级前按<a href="#/requirements">部署要求与资源</a>核对镜像与资源条件。</p>
      `)}
    `,
  };

  return { architecture, versions };
}
