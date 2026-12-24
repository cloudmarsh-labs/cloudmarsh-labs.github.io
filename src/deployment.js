export function deploymentPages({ section, table, code }) {
  const deployment = {
    title: '安装部署',
    intro: '用 cloudmarshctl 在 Kubernetes 上安装 CloudMarsh；Docker Compose 只用于运行控制面。',
    aliases: '安装 部署 cloudmarshctl compose kubernetes 生产 升级 验收 镜像 下载',
    toc: [['安装方式', 'modes'], ['下载与镜像准备', 'installer'], ['本地 Kubernetes', 'kubernetes'], ['生产安装', 'production'], ['文档入口 /guide/', 'guide-entry'], ['验收', 'verify'], ['Docker Compose（开发用）', 'source']],
    html: `
      ${section('modes', '安装方式', `
        <p><code>cloudmarshctl</code> 是推荐的安装入口，安装器单独维护在 <a href="https://github.com/cloudmarsh-labs/cloudmarshctl" target="_blank" rel="noreferrer">cloudmarsh-labs/cloudmarshctl</a>，平台主仓库不包含安装器。下载安装包后即可使用 <code>./bin/cloudmarshctl</code>；从源码运行时，先在 <code>cloudmarshctl</code> 仓库根目录创建 <code>bin/</code>，再进入 <code>installer</code> 编译。</p>
        <p><code>local</code> 使用低资源配置，在单节点 Kubernetes 上安装控制面、Flink Operator、数据组件和基础监控；<code>production</code> 模板使用持久存储、Ingress TLS、外部凭据和不可变镜像，<code>production-reference</code> 则是 CNPG、MinIO Tenant、Altinity CHI 的小规格参考拓扑，适合在独立命名空间演练。</p>
        <p>Docker Compose 只启动控制面（Web、API、PostgreSQL），用于页面开发、数据源配置和产物预览，不能运行 Flink 作业。以下 CLI 命令均在 <code>cloudmarshctl</code> 仓库根目录或 Release 包根目录执行。</p>
      `)}
      ${section('installer', '下载与镜像准备', `
        <p>部署工具单独维护在 <a href="https://github.com/cloudmarsh-labs/cloudmarshctl" target="_blank" rel="noreferrer">cloudmarsh-labs/cloudmarshctl</a>。从 <a href="https://github.com/cloudmarsh-labs/cloudmarshctl/releases" target="_blank" rel="noreferrer">Releases</a> 下载对应平台包和 <code>SHA256SUMS</code>，以下为 Linux/amd64 的 v0.1.1 示例：</p>
        ${code('curl -fLO https://github.com/cloudmarsh-labs/cloudmarshctl/releases/download/v0.1.1/cloudmarshctl_0.1.1_linux_amd64.tar.gz\ncurl -fLO https://github.com/cloudmarsh-labs/cloudmarshctl/releases/download/v0.1.1/SHA256SUMS\nsha256sum -c SHA256SUMS --ignore-missing\ntar -xzf cloudmarshctl_0.1.1_linux_amd64.tar.gz\ncd cloudmarshctl_0.1.1_linux_amd64\n./bin/cloudmarshctl --help', 'Shell')}
        <p>macOS 校验使用 <code>shasum -a 256 -c SHA256SUMS --ignore-missing</code>。Release 提供 Linux 与 macOS 的 amd64/arm64 包。CLI 发布包只包含可执行文件、部署配置和清单，<strong>不包含容器镜像</strong>：安装前必须先构建并推送平台后端、平台 Web 和 Flink Runtime 三类镜像，再在安装 YAML 中替换 <code>components.platform.backendImage</code>、<code>components.platform.frontendImage</code> 和 <code>components.flink.runtimeImage</code>，使用不可变 tag 或 digest；<code>production</code> profile 中的镜像占位值也必须全部替换。构建方法见 <a href="https://github.com/cloudmarsh-labs/cloudmarsh/blob/main/docs/image-build.md" target="_blank" rel="noreferrer">镜像构建</a>。</p>
        <p>从源码构建 CLI 需要 Go 1.24+，在 <code>cloudmarshctl</code> 仓库根目录执行：</p>
        ${code('git clone https://github.com/cloudmarsh-labs/cloudmarshctl\ncd cloudmarshctl\nmkdir -p bin\ncd installer\ngo build -o ../bin/cloudmarshctl ./cmd/cloudmarshctl\ncd ..\n./bin/cloudmarshctl --help', 'Shell')}
        <p>Flink Runtime 的构建脚本和 <code>artifacts.lock.json</code> 都在 <code>cloudmarshctl</code> 仓库中；按仓库 README 执行 <code>artifacts pull</code>、<code>artifacts verify</code>，再用 <code>installer/scripts/build-flink-runtime.sh</code> 构建并推送镜像。</p>
      `)}
      ${section('kubernetes', '本地 Kubernetes：cloudmarshctl local', `
        <p>需要 Kubernetes 1.29+、<code>kubectl</code>、Helm 3、可用的默认 StorageClass（demo/local 可用 <code>local-path</code>）、可拉取镜像的集群节点，以及可连接集群的 kubeconfig。默认通过 NodePort 暴露服务，无需 port-forward。</p>
        ${code('./bin/cloudmarshctl local\n./bin/cloudmarshctl access -f lakehouse-local.yaml', 'Shell')}
        <p><code>local</code> 是独立的低资源单机方式，使用 <code>lakehouse-local.yaml</code>（不存在时自动生成），使用低资源 profile，默认请求为 PostgreSQL 2Gi、MinIO 5Gi、ClickHouse 2Gi、Kafka 5Gi，禁用 Loki 和 Vector，并在安装结束后输出访问地址。请勿与 <code>demo</code>/<code>lakehouse-install.yaml</code> 流程串行或混用配置文件。</p>
        <p>Docker Desktop 的 NodePort 无法从宿主机访问时，可启用本地端口转发；该进程需持续运行，直到按 Ctrl-C，不改变 Kubernetes 资源。只读取已有安装的访问信息时，使用第二个命令。</p>
        ${code('./bin/cloudmarshctl --developer local\n./bin/cloudmarshctl --developer access -f lakehouse-local.yaml', 'Shell')}
      `)}
      ${section('production', '生产安装', `
        <p>先初始化生产配置，再替换全部 <code>REPLACE_WITH_*</code>：入口域名与 TLS、持久 StorageClass、不可变的后端/前端/Flink 运行时镜像 tag，以及 Secret 名称和组件拓扑。已有组件由外部提供时，将对应项设为 <code>mode: external</code>，并在集群中准备配置引用的 Secret。<code>demo</code> 适合单机验证，可使用 <code>lakehouse-install.yaml</code> 的 <code>init --profile demo</code> 流程。</p>
        ${code('./bin/cloudmarshctl init --profile production -f lakehouse-install.yaml\n# 编辑 lakehouse-install.yaml，替换 3 个镜像地址和全部 REPLACE_WITH_*\n./bin/cloudmarshctl plan -f lakehouse-install.yaml', 'Shell')}
        <p>按模板预先创建 <code>lakehouse-postgresql-credentials</code>、<code>lakehouse-minio-credentials</code>、<code>lakehouse-clickhouse-credentials</code>、平台 Secret、<code>lakehouse-grafana-credentials</code>、<code>lakehouse-alertmanager-config</code> 和 WeCom Webhook Secret。生产安装必须导出 <code>AMORO_ADMIN_PASSWORD</code>，因为打包的 Amoro chart 尚不支持 <code>existingSecret</code>，安装器只把该密码写入临时 Helm values 文件。若改用 <code>artifactMode: pvc</code>，保持 <code>artifactAccessMode: ReadWriteMany</code>。</p>
        <p>渲染和校验不修改集群；<code>install</code> 才会执行安装，并在安装前创建临时检查 Pod 验证 Flink Runtime 镜像中的驱动、SQL Runner、CDC、S3 和 Prometheus 插件，检查失败会阻止安装。</p>
        ${code("export AMORO_ADMIN_PASSWORD='<amoro-admin-password>'\n./bin/cloudmarshctl render -f lakehouse-install.yaml -o lakehouse-resolved-plan.yaml\n./bin/cloudmarshctl install -f lakehouse-install.yaml\n./bin/cloudmarshctl doctor -f lakehouse-install.yaml", 'Shell')}
        <p><code>render</code> 完全离线执行，只展开打包的 chart、values 和 Kustomize 清单。安装失败时加 <code>--log-level debug</code> 查看详细日志；<code>--dry-run</code> 只打印将执行的命令。</p>
        <p>安装器使用打包的 Helm chart 和控制面清单，这些文件位于 <code>cloudmarshctl</code> 仓库。仅将控制面接入已有集群时，可以调整平台仓库 <code>lakehouse-platform/deploy/base</code> 下的 Kustomize 清单。</p>
      `)}
      ${section('guide-entry', '文档入口 /guide/', `
        <p>用 <code>cloudmarshctl</code> 安装或升级平台时，部署文档随平台 Web 前端镜像发布。部署后从平台地址的 <code>/guide/</code> 打开文档，Swagger 在 <code>/docs/</code>。已有安装需要构建包含文档的新前端镜像，并在安装配置中更新前端镜像 tag。</p>
        <p>若 Ingress 按路径转发，需要把 <code>/guide/</code> 转发给平台 Web；已经将 <code>/</code> 下全部路径转发给平台 Web 时无需额外规则。文档站独立预览时使用控制面地址调用 API，见 <a href="#/api">API参考</a>。</p>
      `)}
      ${section('verify', '验收', `
        <ol class="numbered-list">
          <li>登录控制台，重启 API，确认租户和任务配置仍可读取。</li>
          <li>确认 FlinkDeployment CRD 和 Operator 正常，发布一条最小作业，检查 Pod、状态回写和 checkpoint。</li>
          <li>检查 S3 读写、Amoro 目录和 Trino 查询。启用观测时，再检查作业指标和日志。</li>
          <li>上线前演练节点故障、数据库恢复，以及作业从持久 checkpoint 或 savepoint 恢复。</li>
        </ol>
        <p>集群前提和资源基线见<a href="#/requirements">部署要求与资源</a>，版本核对见<a href="#/versions">组件与版本</a>。</p>
      `)}
      ${section('source', 'Docker Compose（开发用）', `
        <p>在 <code>.env</code> 中设置数据库密码、管理员密码和 <code>JWT_SECRET</code>，然后构建并启动服务。</p>
        ${code('cd lakehouse-platform\ncp .env.example .env\n# 编辑 .env\ndocker compose up --build', 'Shell')}
        <p>默认入口：Web <code>localhost:5173</code>、API <code>localhost:8080</code>、PostgreSQL <code>localhost:5434</code>。Web 容器将 <code>/api/</code> 转发到 API。Compose 不包含 Kubernetes、Flink Operator、湖仓组件和监控。</p>
      `)}
    `,
  };

  const requirements = {
    title: '部署要求与资源',
    description: 'Kubernetes 1.29+；local 8 vCPU/16 GiB，生产 3 节点每台 16 vCPU/64 GiB，requests 与容量估算',
    aliases: 'K8s Kubernetes CPU RAM 内存 最小资源 生产资源 PVC CSI Flink MinIO 存储拓扑',
    toc: [['起步规格', 'minimum'], ['Kubernetes 要求', 'cluster'], ['默认组件 requests', 'resources'], ['生产资源估算', 'production'], ['上线检查', 'verification']],
    html: `
      ${section('minimum', '起步规格', `
        <p>以下配置为起步建议值，请按实际集群资源和负载验证后调整。部署需要 Kubernetes 1.29+、<code>kubectl</code>、Helm 3、可用的默认 StorageClass，以及能拉取镜像的集群节点；CLI 发布包不包含容器镜像。</p>
        ${table(['场景', '建议机器', 'Kubernetes / 适用边界'], [
          ['单节点 K8s <code>local</code>', '8 vCPU / 16 GiB，60 GiB 磁盘', '1.29+；完整本地组件、一条小作业和基础监控，Loki、Vector 默认关闭'],
          ['生产 <code>production</code>', '3 个工作节点，每台 16 vCPU / 64 GiB', '1.29+；接入持久存储、Ingress/TLS 与外部凭据；负载较重时拆分节点池，容量需压测'],
          ['Compose 控制面', '2 vCPU / 4 GiB；首次同时构建镜像可按 4 vCPU / 8 GiB 起配', '不需要 Kubernetes；只运行 Web、API 与 PostgreSQL，不含执行面'],
        ])}
        <p>默认 <code>local</code> 的 PostgreSQL、MinIO、ClickHouse 和 Kafka 数据卷合计申请 <strong>14 GiB</strong>，还需要为系统、镜像、日志和临时数据留出空间；通用底线是演示环境预留数 GiB 内存与 10 GiB 以上磁盘，实际按组件 profile 和任务规模扩容。<code>local</code> 使用独立 MinIO 实例；<code>production-reference</code> 使用 MinIO Operator Tenant，默认 1 server × 4 drives，每卷 2 GiB。</p>
      `)}
      ${section('cluster', 'Kubernetes 要求', `
        <p>使用安装器部署时按 <strong>Kubernetes 1.29+</strong> 准备。默认 CloudNativePG chart 要求至少 1.29，仓库测试使用 1.30 渲染模板。生产环境选择仍在维护的版本，并核对各 Operator 的支持范围。</p>
        ${table(['能力', '要求'], [
          ['工具与权限', '可访问 API Server 的 kubeconfig、<code>kubectl</code> 和 Helm 3。安装托管 Operator 的账号需要集群级 CRD、RBAC 和 Webhook 权限；运行账号按目标命名空间授权。'],
          ['CRD 与 API', 'Flink Operator 的 <code>flink.apache.org/v1beta1</code> FlinkDeployment 和 <code>batch/v1</code> CronJob。使用 CNPG、MinIO Tenant、Altinity 或 Prometheus 时，安装或复用对应 CRD。'],
          ['存储', '本地环境可用 <code>local-path</code>。生产环境使用支持动态供给的 CSI StorageClass，并验证节点故障后的挂载与恢复。旧版 Flink JAR PVC 模式需要 <code>ReadWriteMany</code>。'],
          ['网络与镜像', '节点能解析集群 DNS 并拉取镜像，CNI 支持 NetworkPolicy。生产环境配置 Ingress 或等效网关与 TLS，并放通 API、Flink、PostgreSQL、S3、目录和数据源的访问。'],
          ['镜像', 'CLI 发布包只包含可执行文件、部署配置和清单，不包含容器镜像。部署前必须自行构建并推送平台后端、平台 Web 和 Flink Runtime 三类镜像，并在安装 YAML 中替换 3 个镜像地址，使用不可变 tag 或 digest；私有仓库需配置 imagePullSecrets 或让节点可拉取。'],
          ['凭据', '按模板准备平台、数据库、对象存储、镜像拉取和 Trino JWT 使用的 Secret。'],
        ])}
      `)}
      ${section('resources', '默认组件 requests', `
        <p>下表是默认 Helm values 和控制面清单中 <code>local</code> 配置声明的单副本 requests。这些是实际申请值，不是资源上限，也不是节点容量建议；ClickHouse 未显式设置 requests。</p>
        ${table(['组件', '副本', 'CPU / 内存 requests（单副本）', '数据卷'], [
          ['API / Web', '各 1', 'API 100m / 256Mi，Web 50m / 64Mi', '—'],
          ['PostgreSQL', '1', '100m / 128Mi', '2 GiB'],
          ['MinIO / Console', '各 1', 'MinIO 250m / 256Mi，Console 100m / 128Mi', 'MinIO 5 GiB'],
          ['ClickHouse', '1', 'Chart 未显式设置', '2 GiB'],
          ['Kafka', '1 个 KRaft 节点', '500m / 512Mi', '5 GiB'],
          ['Amoro AMS', '1', '100m / 768Mi', '—'],
          ['Trino', '1 Coordinator + 1 Worker', '各 100m / 1Gi', '—'],
          ['Prometheus / Grafana', '各 1', '各 100m / 256Mi', '按观测配置'],
        ])}
        <p>上述 requests 不包含 ClickHouse、Operator、Kubernetes 系统服务，以及 JobManager / TaskManager 的资源。压测后按实际负载调整 requests。</p>
      `)}
      ${section('production', '生产资源估算', `
        <p>负载不高且持久存储已就绪时，可以从 <strong>3 个工作节点，每台 16 vCPU、64 GiB 内存</strong> 起步；按少一台节点后剩余两台仍能承载负载校核。Trino 查询、Flink 作业或数据服务负载较重时，分开规划节点池和配额。</p>
        <p>下表列出 <code>production</code> 模板的声明配置和容量估算依据。容量需要按实际数据量和负载压测确认，表内不是承诺值。</p>
        ${table(['组件', 'production 模板声明', '估算依据'], [
          ['控制面', 'API × 2，Web × 2', 'API 并发、连接池与跨节点分布'],
          ['PostgreSQL', '1 主 + 2 只读副本；主卷 100 GiB，副本卷各 8 GiB', '副本卷需容纳完整数据，为 WAL 预留空间，并确认同步副本策略与故障切主'],
          ['MinIO', '3 servers × 2 drives × 500 GiB，合计 3000 GiB 原始卷', '按纠删码、保留快照和故障冗余估算可用容量'],
          ['ClickHouse / Keeper', '1 shard × 2 replicas，每个 100 GiB；Keeper × 3，每个 5 GiB', '按数据副本、merge 峰值和重建空间定容'],
          ['Kafka', '3 个 KRaft 节点，每个 100 GiB', '按摄入速率、保留时间和复制因子估算磁盘'],
          ['Amoro AMS / Trino', 'AMS × 1；Trino Coordinator × 1，Worker × 3', '分别核定 catalog 并发、Trino 查询峰值、堆内存、spill 与 Coordinator 恢复'],
          ['Flink / 观测', 'Flink 作业按任务追加；监控与日志按启用组件追加', '按并行度、slots、状态大小、checkpoint I/O 和日志保留核算'],
        ])}
        <p>按上表声明，主数据卷合计申请 <strong>3631 GiB</strong>，该数字是卷容量之和，不是可用容量。备份、监控、查询临时盘和后续扩容需另行预留；接入已有数据服务时按实际副本和卷重新计算。</p>
        <h3 id="flink-sizing">Flink 作业计入方式</h3>
        <p>常规 SQL 和 CDC 模板的最低进程内存为 JobManager 1024m、TaskManager 1280m。先按发布文件中每个 Pod 的资源请求，乘以高峰同时运行的作业数量；批任务并行、发布时新旧作业重叠和故障重调度都要计入。上线前用高峰流量验证吞吐、checkpoint 和恢复时间。</p>
      `)}
      ${section('verification', '上线检查', `
        <p>上线前逐项检查节点的可分配资源、Pod 分布、PVC 容量、镜像、CRD 和网络。用实际发布产物运行一条最小作业，再按峰值流量进行容量测试和故障恢复测试。</p>
        <p>默认值来自 <code>cloudmarshctl</code> 仓库的 <code>installer/profiles/{local,production,production-reference}.yaml</code>、<code>installer/charts/releases.yaml</code>、<code>installer/charts/values/</code>，以及平台仓库的 <code>lakehouse-platform/deploy/base/</code>。镜像构建见 <a href="https://github.com/cloudmarsh-labs/cloudmarsh/blob/main/docs/image-build.md" target="_blank" rel="noreferrer">镜像构建</a>。</p>
      `)}
    `,
  };

  return { deployment, requirements };
}
