import './style.css';
import { deploymentPages } from './deployment.js';
import { engineeringPages } from './engineering.js';
import { guidePages } from './guide.js';

const I = {
  logo: '<path d="M12 2.8 21 7.5v9L12 21.2 3 16.5v-9L12 2.8Z"/><path d="m7.2 9.8 4.8 2.7 4.8-2.7M12 12.5v5.4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.6 4.6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="3.4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z"/>',
  copy: '<rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/>',
  warning: '<path d="m12 3 9 17H3L12 3Z"/><path d="M12 9v5M12 17.2v.1"/>',
};
const icon = (name, size = 18, className = '') => `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || I.logo}</svg>`;
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const copyButton = (value, label = '复制') => `<button class="copy-button" type="button" data-copy="${escape(value)}" aria-label="${escape(label)}">${icon('copy', 14)}<span>${label}</span></button>`;
const notice = (body) => `<aside class="notice">${icon('info', 17)}<p>${body}</p></aside>`;
const section = (id, title, body) => `<section class="doc-section" id="${id}" tabindex="-1"><h2>${title}</h2>${body}</section>`;
const code = (value, label = 'Shell') => `<div class="code-block"><div class="code-head"><span>${label}</span>${copyButton(value)}</div><pre><code>${escape(value)}</code></pre></div>`;
const table = (head, rows, className = '') => `<div class="table-wrap"><table class="doc-table cols-${head.length} ${className}"><thead><tr>${head.map((cell) => `<th>${cell}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, index) => `<td data-label="${escape(String(head[index] || '').replace(/<[^>]+>/g, ''))}"><span class="cell-value">${cell}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const homeGallery = [
  {
    src: '/guide/assets/overview-flow.png',
    title: '数据流转',
    alt: '平台首页数据流转图，订单库与 Kafka 事件经 Flink 写入 Iceberg，分层加工后供 Trino 查询或同步到 ClickHouse',
    description: '订单库和 Kafka 事件经 Flink 写入 Iceberg，分层加工后可供 Trino 查询或同步到 ClickHouse。',
  },
  {
    src: '/guide/assets/overview-trend.png',
    title: '七天趋势',
    alt: '平台七天运行趋势图，演示数据中成功 15、运行中 6、失败 2',
    description: '七天趋势显示成功 15、运行中 6、失败 2，按天对比可快速看出运行波动。',
  },
  {
    src: '/guide/assets/overview-status.png',
    title: '任务状态',
    alt: '平台任务状态分布图，演示数据中成功 15、运行中 6、失败 2',
    description: '任务状态分布为成功 15、运行中 6、失败 2，可一眼看清各状态任务数量。',
  },
  {
    src: '/guide/assets/overview-resources.png',
    title: '资源与任务',
    alt: '平台资源与任务面板，任务清单中订单支付对账失败、库存快照全量同步成功',
    description: '任务清单中，订单支付对账为失败、库存快照全量同步为成功，便于对照状态逐项核查。',
  },
  {
    src: '/guide/assets/overview-jobs.png',
    title: '任务管理',
    alt: '平台任务管理列表，支持按同步模式和最近运行状态筛选任务，可打开详情或日志排查失败原因',
    description: '按同步模式和最近运行状态筛选 25 个任务，打开详情或日志排查失败原因。',
  },
  {
    src: '/guide/assets/overview-assets.png',
    title: '湖仓资产',
    alt: '平台湖仓资产列表，13 张表中有 2 张异常，可沿表名查看来源、最近写入时间和分区',
    description: '13 张表中有 2 张异常。顺着表名查看来源、最近写入时间和分区。',
  },
];
const demoBadge = '<span class="demo-badge">演示数据</span>';

const guide = guidePages();
const navGroups = [
  { title: '平台', items: [
    { label: '概览', route: 'overview' },
    { label: '架构设计', route: 'architecture' },
    { label: '任务与发布', route: 'jobs' },
    { label: '数据源与目录', route: 'sources' },
    { label: '编排与观测', route: 'operations' },
    { label: '运维与治理', route: 'governance' },
  ] },
  { title: '部署', items: [
    { label: '安装部署', route: 'deployment' },
    { label: '组件与版本', route: 'versions' },
    { label: '部署要求与资源', route: 'requirements' },
  ] },
  { title: '手册', items: guide.nav },
  { title: '参考', items: [
    { label: 'API参考', route: 'api' },
  ] },
];
const pageOrder = navGroups.flatMap((group) => group.items.map((item) => item.route));
const pages = {};

pages.overview = {
  title: '概览',
  intro: '云泽大数据管理平台（CloudMarsh）是基于 Kubernetes 和 Flink 的湖仓控制面，用于管理数据源、生成并发布 Flink 作业，以及记录发布版本和运行状态。',
  aliases: '介绍 平台 是什么 湖仓 控制面',
  toc: [['平台职责', 'position'], ['使用入口', 'entry'], ['组件关系', 'components']],
  html: `
    ${section('position', '平台职责', `
      <p>平台根据任务配置生成 Flink SQL、CDC YAML 和 Kubernetes 资源。发布后，Flink 在目标集群读写数据，控制面保存配置、版本和运行记录。</p>
      ${table(['组件', '职责'], [
        ['控制面', 'Vben 前端、Go API、PostgreSQL。管理租户、数据源、任务配置、发布版本和运行记录。'],
        ['执行面', 'Kubernetes、Flink Operator、Flink 作业。'],
        ['数据与查询', 'S3/MinIO、Iceberg、Amoro、Trino。'],
        ['审计与观测', '发布版本、运行记录、Grafana、Loki。'],
      ])}
    `)}
    ${section('entry', '使用入口', `
      <ul>
        <li>首次部署从<a href="#/deployment">安装部署</a>开始；资源与集群前提见<a href="#/requirements">部署要求与资源</a>。</li>
        <li>接入数据并创建任务见<a href="#/sources">数据源与目录</a>和<a href="#/jobs">任务与发布</a>。</li>
        <li>接口调用见<a href="#/api">API参考</a>。文档站独立发布于 <code>https://cloudmarsh-labs.github.io/</code>，平台 <code>/guide/</code> 仅跳转，Swagger 位于 <code>/docs/</code>。</li>
      </ul>
    `)}
    ${section('components', '组件关系', `
      <div class="architecture-diagram">
        <div class="diagram-layer"><strong>控制面</strong><span>Vben 前端 → Go API <code>/api/v1</code> → PostgreSQL</span></div>
        <div class="diagram-layer main-layer"><strong>执行面</strong><span>Kubernetes API → FlinkDeployment / CronJob / ConfigMap → Flink</span></div>
        <div class="diagram-layer"><strong>数据与查询</strong><span>S3 / Iceberg / Amoro / Trino</span></div>
      </div>
      <p>Docker Compose 只启动控制面；发布并运行 Flink 作业需要 Kubernetes 和 Flink Operator。</p>
    `)}
  `,
};

Object.assign(pages, deploymentPages({ section, table, code }));
Object.assign(pages, engineeringPages({ section, table }));
Object.assign(pages, guide.pages);

pages.jobs = {
  title: '任务与发布',
  description: 'SQL、CDC 与加速任务的配置、发布、版本回滚和运行检查',
  aliases: '作业 任务 SQL CDC 加速 发布 版本 回滚 MySQL orders 持续同步',
  toc: [['任务类型', 'types'], ['示例：MySQL orders 持续同步', 'example'], ['配置与产物', 'artifacts'], ['发布与版本', 'versions'], ['运行检查', 'runtime']],
  html: `
    ${section('types', '任务类型', `
      ${table(['类型', '用途', '运行方式'], [
        ['SQL 加工', '用 Flink SQL 清洗、转换或汇总数据', 'Flink 作业'],
        ['CDC YAML', '从源库持续捕获变更并写入目标', 'Flink CDC 作业'],
        ['数据加速', '将湖仓数据同步到 ClickHouse 等查询引擎', 'Flink 加速作业'],
      ])}
    `)}
    ${section('example', '示例：MySQL orders 表持续同步', `
      <p><strong>在哪里配置：</strong></p>
      <ol class="numbered-list">
        <li>在「数据源」新增 MySQL 连接，并确认表发现可用。</li>
        <li>打开「任务与发布」→「新建任务」→「实时同步」，选择该 MySQL 数据源和目标湖仓。</li>
        <li>在按表同步中勾选 <code>shop.orders</code>，将目标表设为 <code>lakehouse.ods.orders</code>（也可加源库名前缀）。</li>
        <li>保存后发布，任务以 FlinkDeployment 常驻运行，不设调度。</li>
      </ol>
      <p><strong>如何验证变更写入：</strong></p>
      <ol class="numbered-list">
        <li>在 MySQL 测试库的 <code>orders</code> 表执行一条 <code>INSERT</code>、<code>UPDATE</code> 或 <code>DELETE</code>（使用可区分的主键）。</li>
        <li>等待作业完成一次 checkpoint。</li>
        <li>用 Trino 或控制台查询 <code>SELECT * FROM lakehouse.ods.orders WHERE id = &lt;主键&gt;</code>，核对新增、修改或删除后的结果。</li>
        <li>确认发布详情与运行记录显示最新版本和运行状态。</li>
      </ol>
      <p>以下只读命令用于核对资源、Pod 和日志；命名空间按实际安装替换，<code>lakehouse-local</code> 是本地安装默认值，<code>JOB_ID</code> 按实际任务替换。</p>
      ${code('JOB_ID=example-job-id\nkubectl -n lakehouse-local get flinkdeployment\nkubectl -n lakehouse-local get pods -l "lakehouse-platform/job-id=$JOB_ID"\nkubectl -n lakehouse-local logs -l "lakehouse-platform/job-id=$JOB_ID" -c flink-main-container --tail=100', '只读 kubectl')}
    `)}
    ${section('artifacts', '配置与产物', `
      <p>保存任务后，可在工作台预览或编辑生成的 Flink SQL、FlinkDeployment 或 CronJob。</p>
      <p>发布前核对源表、目标表、字段映射与调度方式，并确认运行镜像包含所需连接器，作业所在命名空间可访问目标集群资源和存储。</p>
    `)}
    ${section('versions', '发布与版本', `
      <p>每次发布保存一份配置快照。可以对照历史版本查看差异，也可以用历史版本回滚。提交后平台在后台发布，进度在任务状态和控制面日志中查看。</p>
    `)}
    ${section('runtime', '运行检查', `
      <p>先确认 Kubernetes 资源已更新，且 Flink Operator 已接纳 FlinkDeployment。作业启动后，检查 checkpoint 和运行日志中的错误。</p>
      <p>API：<code>GET /api/v1/jobs</code> 查询任务，<code>GET /api/v1/jobs/{id}/runs</code> 查询运行记录。详见 <a href="#/api">API参考</a>。</p>
    `)}
  `,
};

pages.sources = {
  title: '数据源与目录',
  description: '登记 MySQL、ClickHouse、MongoDB 和 Excel，测试连接并查看表结构',
  aliases: 'MySQL ClickHouse MongoDB Excel 连接 表结构',
  toc: [['支持范围', 'supported'], ['登记与测试', 'register'], ['安全与权限', 'security']],
  html: `
    ${section('supported', '支持范围', `
      ${table(['数据源', '典型用途', '说明'], [
        ['MySQL', '业务库同步与 CDC', '支持连接测试和源表发现。运行 CDC 前按源库要求完成配置。'],
        ['ClickHouse', '数据加速与查询目标', '支持连接测试与表发现。'],
        ['MongoDB', '文档数据同步', '核对账号权限和网络连通性。'],
        ['Excel', '导入文件数据', '导入前按需配置对象存储暂存区。'],
      ])}
      <p>任务使用的连接器需要提前放入 Flink 运行环境。</p>
    `)}
    ${section('register', '登记与测试', `
      <ol class="numbered-list">
        <li>在控制台「数据源」页面新增连接，填写主机、端口、认证和数据库信息。</li>
        <li>测试连接，按需查看数据库、表和字段。</li>
        <li>创建任务时选择已登记的数据源，核对源端 schema 与账号权限。</li>
      </ol>
      <p>连接测试通过但作业无法启动时，检查作业所在命名空间的网络策略、源端限流、账号权限、CDC 配置和连接器。</p>
    `)}
    ${section('security', '安全与权限', `
      <p>数据库密码、JWT 和对象存储密钥放在 Secret 或本地环境文件中，不写入生成的任务文件。更换凭据后，在测试环境重新验证连接和发布。</p>
    `)}
  `,
};

pages.operations = {
  title: '编排与观测',
  description: 'DAG、CronJob、补数、运行状态、Grafana/Loki 与常见故障排查',
  aliases: 'DAG CronJob 补数 状态 日志 Grafana Loki 排查',
  toc: [['任务编排', 'orchestration'], ['运行状态', 'status'], ['日志与监控', 'monitoring'], ['异常排查', 'troubleshooting']],
  html: `
    ${section('orchestration', '任务编排', `
      <p>定时运行的批任务使用 CronJob，常驻 CDC 作业持续运行。多个同步任务存在先后依赖时，用 DAG 串联已有任务。</p>
      <p>手动或自动补数前，在 Kubernetes 测试环境准备目标任务、调度配置和权限。</p>
    `)}
    ${section('status', '运行状态', `
      <p>平台通过 Kubernetes List/Watch 跟踪 FlinkDeployment、CronJob 和生成的 Job，并从 Flink REST 读取运行摘要。集群状态变化后，页面更新可能有延迟。</p>
      ${table(['检查项', '关注内容'], [
        ['任务记录', '当前发布版本、最近运行状态与触发时间'],
        ['K8s 资源', 'FlinkDeployment、CronJob、Pod 与事件'],
        ['Flink', 'JobManager、TaskManager、checkpoint 与作业异常'],
        ['监控与日志', 'Grafana 看板、Loki 日志与状态数据'],
      ])}
    `)}
    ${section('monitoring', '日志与监控', `
      <p>Grafana 和 Loki 需要单独部署与配置。控制台无法显示 Grafana 面板时，检查 Grafana 是否允许 iframe 嵌入以及认证配置。</p>
      <p>查询日志时先选对时间和命名空间，再用任务 ID 与发布版本定位 Pod。</p>
    `)}
    ${section('troubleshooting', '异常排查', `
      <ul>
        <li>发布后没有生成资源：检查控制面到 Kubernetes API 的连通性和 RBAC 权限。</li>
        <li>资源一直等待：检查 Flink Operator、镜像拉取、资源配额和 PVC。</li>
        <li>CronJob 未触发：检查调度表达式、集群调度器和历史 Job。</li>
        <li>数据写入异常：对照源表、目标表和字段类型，查看 checkpoint 与运行日志。</li>
      </ul>
    `)}
  `,
};

pages.governance = {
  title: '运维与治理',
  description: '租户权限、发布配置、备份恢复与常见问题',
  aliases: '权限 租户 配置 备份 恢复 FAQ 常见问题',
  toc: [['权限与租户', 'access'], ['配置与发布', 'config'], ['备份与恢复', 'recovery'], ['常见问题', 'faq']],
  html: `
    ${section('access', '权限与租户', `
      <p>平台用全局角色和租户角色控制访问。调用 API 时可用 <code>X-Tenant-ID</code> 指定租户，服务端校验当前用户是否属于该租户。</p>
      <p>发布作业使用专用 ServiceAccount。在目标命名空间通过 Role 和 RoleBinding 授予发布所需权限。</p>
    `)}
    ${section('config', '配置与发布', `
      <ul>
        <li>通过部署环境提供 Secret 和密码；ConfigMap 只放非敏感配置。</li>
        <li>确认 <code>K8S_RELEASE_NAMESPACE</code> 与清单中的 namespace 一致。</li>
        <li>确认 Flink 镜像版本和 Connector 与任务配置匹配。</li>
        <li>发布后检查 Kubernetes 资源和 Flink 作业状态，再核对目标数据。</li>
      </ul>
      <p>发布状态长时间不更新时，先检查集群中资源的实际状态，再决定是否重发。</p>
    `)}
    ${section('recovery', '备份与恢复', `
      <p>按环境的备份策略配置 PostgreSQL 备份，上线前完成一次恢复演练。Flink 作业需演练从 checkpoint 恢复，湖仓数据按对象存储和表目录策略恢复。</p>
    `)}
    ${section('faq', '常见问题', `
      <details><summary>为什么 Compose 启动后无法发布任务？</summary><p>作业需要发布到带 Flink Operator 的 Kubernetes 集群。Compose 只启动控制面，可用于验证页面、数据库连接和生成模板。</p></details>
      <details><summary>为什么健康检查成功但其他服务不可用？</summary><p><code>/api/v1/health</code> 只检查控制面能否响应。数据库、对象存储、Kubernetes、Flink 和 Grafana 需分别检查。</p></details>
      <details><summary>从哪里调用平台 API？</summary><p>文档站独立发布于 <code>https://cloudmarsh-labs.github.io/</code>，平台 <code>/guide/</code> 仅跳转；Swagger 为平台地址下的 <code>/docs/</code>。调用平台 API 时使用当前平台地址的 <code>/api/v1</code>；独立预览文档站时，使用控制面地址，本地默认 <code>http://localhost:8080/api/v1</code>。</p></details>
    `)}
  `,
};

const apiRows = [
  ['GET', '/health', '公开', '返回 <code>{"status":"ok"}</code>'],
  ['POST', '/auth/login', '公开', '使用用户名和密码登录'],
  ['GET', '/jobs', 'Bearer', '返回任务数组'],
  ['GET', '/jobs/{id}', 'Bearer', '返回单个任务'],
  ['GET', '/jobs/{id}/runs', 'Bearer', '返回任务的运行概览'],
];
const loginRequest = `curl --request POST 'http://localhost:8080/api/v1/auth/login' \\
  --header 'Content-Type: application/json' \\
  --data '{"username":"<your-username>","password":"<your-password>"}'`;
const authRequest = `curl 'http://localhost:8080/api/v1/jobs' \\
  --header 'Authorization: Bearer <access-token>' \\
  --header 'X-Tenant-ID: <tenant-id>'`;
const jobsResponse = `[
  {
    "id": "<job-id>",
    "name": "<job-name>",
    "status": "<job-status>"
  }
]`;
pages.api = {
  title: 'API参考',
  description: 'REST API 登录、租户选择、任务查询与错误处理',
  aliases: 'REST curl token tenant Swagger',
  toc: [['请求地址', 'base'], ['认证', 'auth'], ['接口列表', 'endpoints'], ['调用示例', 'examples'], ['错误处理', 'errors']],
  html: `
    ${section('base', '请求地址', `
      ${table(['项目', '说明'], [
        ['基础路径', '<code>/api/v1</code>'],
        ['控制面默认地址', '<code>http://localhost:8080</code>'],
        ['示例前缀', '<code>http://localhost:8080/api/v1</code>'],
        ['数据格式', 'JSON。登录请求使用 <code>application/json</code>'],
      ])}
      ${notice('文档站独立发布于 <code>https://cloudmarsh-labs.github.io/</code>，平台 <code>/guide/</code> 仅跳转；调用平台 API 时使用当前平台地址的 <code>/api/v1</code>，Swagger 为平台地址下的 <code>/docs/</code>。独立预览文档站时，使用控制面地址，本地默认 <code>http://localhost:8080</code>。')}
    `)}
    ${section('auth', '认证', `
      <p><code>GET /health</code> 可直接调用。将用户名和密码以 JSON 发送到 <code>POST /auth/login</code>，取得 token 后在需要认证的请求中携带 <code>Authorization: Bearer &lt;token&gt;</code>。</p>
      <p>登录响应包含 token 过期时间、用户信息和租户列表。以下用占位符表示各字段。</p>
      ${code('{\n  "token": "<access-token>",\n  "expiresAt": "<expiry timestamp>",\n  "tokenType": "Bearer",\n  "user": {\n    "id": "<user-id>",\n    "username": "<username>",\n    "displayName": "<display-name>"\n  },\n  "globalRole": "<global-role>",\n  "currentTenantId": "<tenant-id>",\n  "currentTenantCode": "<tenant-code>",\n  "currentTenantName": "<tenant-name>",\n  "currentTenantRole": "<tenant-role>",\n  "tenants": []\n}', 'Response')}
      <h3 id="tenant-header">租户选择</h3>
      <p>默认使用当前租户。切换租户时在请求中携带 <code>X-Tenant-ID</code>，服务端校验用户是否为该租户成员。</p>
    `)}
    ${section('endpoints', '接口列表', `
      ${table(['方法', '路径', '认证', '说明'], apiRows.map(([method, path, auth, detail]) => [`<span class="method method-${method.toLowerCase()}">${method}</span>`, `<code>/api/v1${path}</code>`, auth, detail]))}
    `)}
    ${section('examples', '调用示例', `
      <h3 id="health-example">健康检查</h3>
      ${code("curl 'http://localhost:8080/api/v1/health'")}
      <h3 id="login-example">登录</h3>
      <p>将用户名和密码替换为测试账号的值。密码和 token 仅保留在本地，不提交到仓库。</p>
      ${code(loginRequest, 'Shell')}
      <h3 id="jobs-example">读取任务</h3>
      ${code(authRequest, 'Shell')}
      <p><code>GET /jobs</code> 直接返回任务数组，以下示例只列出部分字段。</p>
      ${code(jobsResponse, 'Response')}
      <h3 id="job-detail-example">读取任务详情与运行概览</h3>
      ${code("curl 'http://localhost:8080/api/v1/jobs/<job-id>' \\\n  --header 'Authorization: Bearer <access-token>'", 'Shell')}
      ${code("curl 'http://localhost:8080/api/v1/jobs/<job-id>/runs' \\\n  --header 'Authorization: Bearer <access-token>'", 'Shell')}
      <p>运行概览中，<code>recentRuns</code> 包含最近几次运行，<code>refreshedAt</code> 是刷新时间。</p>
    `)}
    ${section('errors', '错误处理', `
      <p>请求失败时，JSON 响应的 <code>error</code> 字段通常包含原因。</p>
      ${table(['状态码', '含义', '处理建议'], [
        ['<code>400</code>', '请求格式或参数有误，例如登录 JSON 缺字段。', '检查 JSON、路径和参数。'],
        ['<code>401</code>', 'token 缺失、无效或已过期，或账号密码错误。', '检查账号信息，重新登录获取 token。'],
        ['<code>403</code>', '当前用户无权访问指定租户或资源。', '核对用户租户成员关系与 <code>X-Tenant-ID</code>。'],
        ['<code>404</code>', '任务不存在，或当前租户无法找到该任务。', '核对任务 ID 与当前租户范围。'],
        ['<code>500</code>', '控制面内部错误，可能来自数据库或下游服务。', '先查看控制面日志，再决定是否重试。'],
      ])}
    `)}
  `,
};

const searchIndex = [];
navGroups.forEach((group) => group.items.forEach((item) => {
  const page = pages[item.route];
  searchIndex.push({ page: item.route, section: '', title: item.label, group: group.title, description: page.description || page.intro || '', aliases: page.aliases || '' });
  page.toc.forEach(([label, id]) => searchIndex.push({
    page: item.route, section: id, title: label, group: `${item.label} / ${group.title}`,
    description: `章节：${page.title}`, aliases: page.aliases || '',
  }));
}));
searchIndex.push({ page: 'api', section: 'tenant-header', title: '租户选择', group: 'API参考', description: 'X-Tenant-ID 请求头', aliases: '租户 tenant' });
searchIndex.push({ page: 'api', section: 'login-example', title: '登录 curl 示例', group: 'API参考', description: 'JSON username password Bearer token' });
searchIndex.push({ page: 'api', section: 'jobs-example', title: '任务数组', group: 'API参考', description: 'GET /api/v1/jobs 返回任务数组' });
searchIndex.push({ page: 'governance', section: 'faq', title: '平台 API 地址', group: '运维与治理', description: '文档站独立发布，平台 /guide/ 仅跳转；/api/v1 用平台地址，/docs/ 为 Swagger', aliases: '文档站 API 404 guide docs' });
searchIndex.push({ page: 'requirements', section: 'minimum', title: '存储拓扑', group: '部署要求', description: 'MinIO 1 server × 4 drives；生产 3 servers × 2 drives', aliases: 'MinIO Tenant HA PVC' });
searchIndex.push({ page: 'requirements', section: 'cluster', title: 'Kubernetes 1.29', group: '部署要求', description: '生产下限、运行时、CRD、网络和 Secret', aliases: 'k8s K8S Flink 1.20.3 Java17 CDC connector ingress tls' });

function header(route) {
  const guideActive = route.startsWith('guide-');
  const docsActive = route !== 'home' && route !== 'api' && !guideActive;
  return `
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="#/" aria-label="云泽大数据管理平台（CloudMarsh）文档首页">
          <span class="brand-mark">${icon('logo', 20)}</span>
          <span class="brand-name">CloudMarsh</span>
        </a>
        <nav class="top-nav" aria-label="顶部导航">
          <a class="${docsActive ? 'active' : ''}" href="#/overview">文档</a>
          <a class="${guideActive ? 'active' : ''}" href="#/guide-quickstart">手册</a>
          <a class="${route === 'api' ? 'active' : ''}" href="#/api">API参考</a>
          <a href="https://github.com/cloudmarsh-labs/cloudmarsh" target="_blank" rel="noreferrer">GitHub ${icon('external', 12)}</a>
          <a href="https://github.com/cloudmarsh-labs/cloudmarshctl/releases" target="_blank" rel="noreferrer">下载 ${icon('external', 12)}</a>
        </nav>
        <div class="header-actions">
          <button class="search-trigger" type="button" aria-label="搜索文档">
            ${icon('search', 16)}<span class="search-label">搜索</span><kbd>⌘ K</kbd>
          </button>
          <button class="icon-button theme-toggle" type="button" aria-label="切换主题"></button>
          <button class="directory-button" type="button" aria-label="打开文档目录" aria-expanded="false" aria-controls="docs-sidebar">${icon('menu', 18)}<span>目录</span></button>
        </div>
      </div>
    </header>`;
}

function sidebar(route) {
  return `
    <aside class="docs-sidebar" id="docs-sidebar" aria-label="文档目录">
      <div class="sidebar-head">
        <span>文档目录</span>
        <button class="sidebar-close" type="button" aria-label="关闭文档目录">${icon('close', 18)}</button>
      </div>
      <div class="sidebar-scroll">
        ${navGroups.map((group) => `
          <div class="nav-group">
            <div class="nav-title">${group.title}</div>
            ${group.items.map((item) => `
              <a class="side-link ${route === item.route ? 'active' : ''}" href="#/${item.route}" ${route === item.route ? 'aria-current="page"' : ''}>${item.label}</a>
            `).join('')}
          </div>`).join('')}
      </div>
    </aside>
    <button class="sidebar-backdrop" type="button" aria-label="关闭文档目录" tabindex="-1"></button>`;
}

function docToc(page) {
  return `
    <aside class="docs-toc" aria-label="本页目录">
      <div class="toc-label">本页目录</div>
      ${page.toc.map(([label, id]) => `<a href="#/${page.route || 'home'}/${id}" data-section="${id}">${label}</a>`).join('')}
    </aside>`;
}

function docsPage(route) {
  const page = { ...pages[route], route };
  const index = pageOrder.indexOf(route);
  const prev = index > 0 ? { route: pageOrder[index - 1], ...pages[pageOrder[index - 1]] } : null;
  const next = index < pageOrder.length - 1 ? { route: pageOrder[index + 1], ...pages[pageOrder[index + 1]] } : null;
  return `
    <div class="docs-layout">
      ${sidebar(route)}
      <main class="docs-main">
        <header class="page-head">
          <h1>${page.title}</h1>
          ${page.intro ? `<p>${page.intro}</p>` : ''}
        </header>
        <article class="doc-body">${page.html}</article>
        <nav class="page-nav" aria-label="上一页和下一页">
          ${prev ? `<a href="#/${prev.route}"><small>上一页</small><span>${prev.title}</span></a>` : '<span></span>'}
          ${next ? `<a class="next" href="#/${next.route}"><small>下一页</small><span>${next.title} ${icon('arrow', 14)}</span></a>` : ''}
        </nav>
        <footer class="docs-footer"><span>云泽大数据管理平台（CloudMarsh）文档</span><a href="#/">返回首页</a></footer>
      </main>
      ${docToc(page)}
    </div>`;
}

function homeGallerySection() {
  const first = homeGallery[0];
  return `
    <section class="home-gallery" data-active="0" aria-label="平台真实界面截图">
      <div class="gallery-tabs" role="tablist" aria-label="选择截图">
        ${homeGallery.map((shot, index) => `<button class="gallery-tab" type="button" role="tab" id="home-gallery-tab-${index}" aria-controls="home-gallery-panel" aria-selected="${index === 0}" tabindex="${index === 0 ? '0' : '-1'}" data-gallery-tab="${index}">${escape(shot.title)}</button>`).join('')}
      </div>
      <figure class="gallery-figure" id="home-gallery-panel" role="tabpanel" aria-labelledby="home-gallery-tab-0">
        <div class="gallery-frame">
          <a class="gallery-zoom" href="${escape(first.src)}" data-gallery-zoom aria-label="查看大图：${escape(first.title)}">
            <img data-gallery-image src="${escape(first.src)}" alt="${escape(first.alt)}" decoding="async" fetchpriority="high" />
          </a>
        </div>
        <figcaption class="gallery-caption">
          <div class="gallery-caption-head">
            <strong data-gallery-title>${escape(first.title)}</strong>
            ${demoBadge}
            <span class="gallery-hint">点击图片查看大图</span>
          </div>
          <p data-gallery-desc>${escape(first.description)}</p>
        </figcaption>
      </figure>
      <dialog class="gallery-dialog" aria-labelledby="gallery-dialog-title">
        <div class="gallery-dialog-inner">
          <div class="gallery-dialog-head">
            <div class="gallery-dialog-title-row">
              <strong id="gallery-dialog-title" data-gallery-dialog-title>${escape(first.title)}</strong>
              ${demoBadge}
            </div>
            <button class="gallery-dialog-close" type="button" data-gallery-close aria-label="关闭大图">${icon('close', 18)}</button>
          </div>
          <div class="gallery-dialog-frame">
            <img data-gallery-dialog-image src="${escape(first.src)}" alt="${escape(first.alt)}" decoding="async" />
          </div>
          <p class="gallery-dialog-desc" data-gallery-dialog-desc>${escape(first.description)}</p>
        </div>
      </dialog>
    </section>`;
}

function setGallerySlide(index, { focus = false } = {}) {
  const gallery = document.querySelector('.home-gallery');
  if (!gallery || !homeGallery.length) return;
  const total = homeGallery.length;
  const next = ((index % total) + total) % total;
  const shot = homeGallery[next];
  gallery.dataset.active = String(next);
  gallery.querySelectorAll('[data-gallery-tab]').forEach((tab, tabIndex) => {
    const active = tabIndex === next;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && focus) tab.focus();
  });
  const panel = gallery.querySelector('#home-gallery-panel');
  if (panel) panel.setAttribute('aria-labelledby', `home-gallery-tab-${next}`);
  const image = gallery.querySelector('[data-gallery-image]');
  if (image) {
    image.src = shot.src;
    image.alt = shot.alt;
  }
  const zoom = gallery.querySelector('[data-gallery-zoom]');
  if (zoom) {
    zoom.setAttribute('href', shot.src);
    zoom.setAttribute('aria-label', `查看大图：${shot.title}`);
  }
  const title = gallery.querySelector('[data-gallery-title]');
  if (title) title.textContent = shot.title;
  const description = gallery.querySelector('[data-gallery-desc]');
  if (description) description.textContent = shot.description;
  const dialogTitle = gallery.querySelector('[data-gallery-dialog-title]');
  if (dialogTitle) dialogTitle.textContent = shot.title;
  const dialogImage = gallery.querySelector('[data-gallery-dialog-image]');
  if (dialogImage) {
    dialogImage.src = shot.src;
    dialogImage.alt = shot.alt;
  }
  const dialogDescription = gallery.querySelector('[data-gallery-dialog-desc]');
  if (dialogDescription) dialogDescription.textContent = shot.description;
}

let galleryDialogTrigger = null;

function openGalleryDialog() {
  const gallery = document.querySelector('.home-gallery');
  if (!gallery) return;
  const dialog = gallery.querySelector('.gallery-dialog');
  if (!dialog) return;
  const shot = homeGallery[Number(gallery.dataset.active) || 0] || homeGallery[0];
  const image = dialog.querySelector('[data-gallery-dialog-image]');
  if (image) {
    image.src = shot.src;
    image.alt = shot.alt;
  }
  galleryDialogTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  dialog.onclose = () => {
    document.body.classList.remove('gallery-open');
    if (galleryDialogTrigger?.isConnected) galleryDialogTrigger.focus({ preventScroll: true });
    galleryDialogTrigger = null;
  };
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
  document.body.classList.add('gallery-open');
}

function closeGalleryDialog() {
  const dialog = document.querySelector('.gallery-dialog[open]');
  if (!dialog) return;
  if (typeof dialog.close === 'function' && dialog.open) dialog.close();
  else {
    dialog.removeAttribute('open');
    dialog.onclose?.();
  }
}

function homePage() {
  const toc = [['下载安装器', 'start'], ['在本地 Kubernetes 安装', 'local'], ['只启动控制面', 'compose'], ['下一步', 'paths']];
  return `
    <div class="docs-layout home-layout">
      ${sidebar('home')}
      <main class="home-main">
        <header class="home-heading">
          <h1>云泽大数据管理平台（CloudMarsh）文档</h1>
          <p>云泽大数据管理平台（CloudMarsh）覆盖从接入业务数据、运行 Flink 作业到查询 Iceberg 表的完整链路。</p>
        </header>
        ${homeGallerySection()}
        <article class="doc-body">
          <section class="doc-section" id="start" tabindex="-1">
            <h2>下载安装器</h2>
            <p>安装器单独维护在 <a href="https://github.com/cloudmarsh-labs/cloudmarshctl" target="_blank" rel="noreferrer">cloudmarsh-labs/cloudmarshctl</a>，平台主仓库不含安装器。从 <a href="https://github.com/cloudmarsh-labs/cloudmarshctl/releases" target="_blank" rel="noreferrer">cloudmarshctl Releases</a> 下载 <code>v0.1.1</code> 包和 <code>SHA256SUMS</code>，校验后解压即可使用 <code>./bin/cloudmarshctl</code>。发布包只包含可执行文件、部署配置和清单，<strong>不包含容器镜像</strong>：安装前需先构建并推送平台后端、平台 Web 和 Flink Runtime 三类镜像，再在安装 YAML 中替换 3 个镜像地址（见<a href="#/guide-image-build">镜像构建</a>）。</p>
            ${code('curl -fLO https://github.com/cloudmarsh-labs/cloudmarshctl/releases/download/v0.1.1/cloudmarshctl_0.1.1_linux_amd64.tar.gz\ncurl -fLO https://github.com/cloudmarsh-labs/cloudmarshctl/releases/download/v0.1.1/SHA256SUMS\nsha256sum -c SHA256SUMS --ignore-missing\ntar -xzf cloudmarshctl_0.1.1_linux_amd64.tar.gz\ncd cloudmarshctl_0.1.1_linux_amd64\n./bin/cloudmarshctl --help', 'Shell')}
          </section>
          <section class="doc-section" id="local" tabindex="-1">
            <h2>在本地 Kubernetes 安装</h2>
            <p>需要 Kubernetes 1.29+、<code>kubectl</code>、Helm 3、可用的默认 StorageClass，以及能拉取镜像的集群节点。默认通过 NodePort 暴露服务，无需 port-forward。</p>
            ${code('./bin/cloudmarshctl local\n./bin/cloudmarshctl access -f lakehouse-local.yaml', 'Shell')}
            <p><code>local</code> 是独立的低资源单机方式，使用 <code>lakehouse-local.yaml</code>（不存在时自动生成），安装控制面、Flink Operator、数据组件和基础监控；默认请求为 PostgreSQL 2Gi、MinIO 5Gi、ClickHouse 2Gi、Kafka 5Gi，Loki、Vector 默认关闭。请勿与 <code>demo</code>/<code>lakehouse-install.yaml</code> 流程串行或混用配置文件。演示、生产安装和验收步骤见<a href="#/deployment">安装部署</a>。</p>
          </section>
          <section class="doc-section" id="compose" tabindex="-1">
            <h2>只启动控制面</h2>
            <p>只验证页面、API、数据库连接和发布产物时，可以用 Docker Compose 启动控制面。Compose 不包含 Kubernetes、Flink Operator、湖仓组件和监控，不能运行 Flink 作业。</p>
            ${code('cd cloudmarsh\ncp .env.example .env\n# 设置数据库密码、管理员密码和 JWT_SECRET\ndocker compose up --build', 'Shell')}
            <p>Web 默认监听 <code>http://localhost:5173</code>，API 默认 <code>http://localhost:8080</code>，PostgreSQL 默认 <code>localhost:5434</code>。Web 容器将 <code>/api/</code> 转发到 API。</p>
          </section>
          <section class="doc-section" id="paths" tabindex="-1">
            <h2>下一步</h2>
            <ul class="link-list">
              <li><a href="#/guide-quickstart">使用手册</a></li>
              <li><a href="#/sources">数据源与目录</a></li>
              <li><a href="#/jobs">任务与发布</a></li>
              <li><a href="#/requirements">部署要求与资源</a></li>
              <li><a href="#/api">API参考</a></li>
            </ul>
          </section>
        </article>
        <footer class="docs-footer"><span>云泽大数据管理平台（CloudMarsh）文档</span><a href="#/overview">平台概览</a></footer>
      </main>
      ${docToc({ toc })}
    </div>`;
}

function searchModal() {
  return `
    <div class="search-modal" aria-hidden="true">
      <button class="search-backdrop" type="button" aria-label="关闭搜索" tabindex="-1"></button>
      <div class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-title">
        <h2 id="search-title" class="visually-hidden">搜索文档</h2>
        <div class="search-field">
          ${icon('search', 18)}
          <input id="search-input" type="search" placeholder="搜索页面、章节或 API" aria-label="搜索关键词" aria-controls="search-results" aria-autocomplete="list" autocomplete="off" />
          <button class="search-close" type="button" aria-label="关闭搜索">${icon('close', 17)}</button>
        </div>
        <div class="search-results" id="search-results" role="listbox" aria-label="搜索结果"></div>
        <div class="search-foot"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span><span class="search-count"></span></div>
      </div>
    </div>`;
}

let searchIndexActive = 0;
let searchResultsState = [];
let lastHash = '';
let renderSequence = 0;

function parseHash(hash = location.hash) {
  const raw = (hash || '').replace(/^#\/?/, '');
  if (!raw) return { route: 'home', anchor: '' };
  let [route, anchor = ''] = raw.split('/');
  try { route = decodeURIComponent(route); anchor = decodeURIComponent(anchor); } catch {}
  if (route === 'quickstart') route = 'deployment';
  if (!pages[route] && route !== 'home') return { route: 'home', anchor: '' };
  return { route, anchor };
}

function render() {
  const sequence = ++renderSequence;
  const hash = location.hash;
  const { route, anchor } = parseHash(hash);
  const isHome = route === 'home';
  document.title = isHome ? '云泽大数据管理平台（CloudMarsh）文档' : `${pages[route].title} · 云泽大数据管理平台（CloudMarsh）文档`;
  document.querySelector('#app').innerHTML = `${header(route)}${searchModal()}${isHome ? homePage() : docsPage(route)}`;
  syncThemeButton();
  const routeChanged = lastHash !== hash && hash === location.hash;
  if (!anchor && !(isHome && (routeChanged || !lastHash))) window.scrollTo({ top: 0, behavior: 'auto' });
  setupToc();
  if (anchor) {
    locateSection(anchor);
    setTimeout(() => {
      if (sequence !== renderSequence) return;
      syncToc(anchor);
      positionSection(anchor, false);
      updateTocFromScroll();
    }, 20);
  }
  lastHash = hash;
}

function syncThemeButton() {
  const button = document.querySelector('.theme-toggle');
  if (!button) return;
  const theme = document.documentElement.dataset.theme || 'light';
  button.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 17);
  button.setAttribute('aria-label', theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
  button.title = theme === 'dark' ? '切换到浅色主题' : '切换到深色主题';
}

function toggleTheme() {
  const next = (document.documentElement.dataset.theme || 'light') === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('cloudmarsh-docs-theme', next); } catch {}
  syncThemeButton();
}

function closeDirectory() {
  const sidebar = document.querySelector('.docs-sidebar');
  const backdrop = document.querySelector('.sidebar-backdrop');
  const button = document.querySelector('.directory-button');
  sidebar?.classList.remove('open');
  backdrop?.classList.remove('open');
  button?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('directory-open');
}
function toggleDirectory() {
  const sidebar = document.querySelector('.docs-sidebar');
  const backdrop = document.querySelector('.sidebar-backdrop');
  const button = document.querySelector('.directory-button');
  const opening = !sidebar?.classList.contains('open');
  sidebar?.classList.toggle('open', opening);
  backdrop?.classList.toggle('open', opening);
  button?.setAttribute('aria-expanded', String(opening));
  document.body.classList.toggle('directory-open', opening);
  if (opening) sidebar?.querySelector('.sidebar-close')?.focus();
}

let activeTocObserver = null;
let activeTocs = [];
let sectionOffsets = [];
let tocSyncTimer = 0;

function syncToc(id) {
  activeTocs.forEach(({ link, anchor }) => {
    const active = anchor === id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
  });
}

function updateTocFromScroll() {
  if (!activeTocs.length) return;
  const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 54;
  let current = activeTocs[0].anchor;
  let lastAbove = -1;
  for (const { anchor, section } of activeTocs) {
    const top = sectionOffsets[anchor];
    if (top <= window.scrollY + headerHeight + 32) lastAbove = top;
  }
  if (lastAbove !== -1) current = sectionOffsets.anchorByOffset[lastAbove];
  syncToc(current);
}

function setupToc() {
  activeTocObserver?.disconnect();
  activeTocObserver = null;
  activeTocs = [...document.querySelectorAll('.docs-toc a[data-section]')]
    .map((link) => ({ link, anchor: link.dataset.section, section: document.getElementById(link.dataset.section) }))
    .filter(({ section }) => section);
  sectionOffsets = [];
  sectionOffsets.anchorByOffset = Object.create(null);
  const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 54;
  activeTocs.forEach(({ anchor, section }) => {
    sectionOffsets[anchor] = window.scrollY + section.getBoundingClientRect().top - headerHeight - 18;
    sectionOffsets.anchorByOffset[sectionOffsets[anchor]] = anchor;
  });
  updateTocFromScroll();
}

function positionSection(id, focus = true) {
  const target = activeTocs.find(({ anchor }) => anchor === id)?.section;
  if (!target) return false;
  window.scrollTo({ top: Math.max(0, sectionOffsets[id]), behavior: 'auto' });
  if (focus) target.focus({ preventScroll: true });
  return true;
}

function locateSection(id) {
  if (!activeTocs.some(({ anchor }) => anchor === id)) return;
  const route = parseHash().route;
  syncToc(id);
  positionSection(id);
  const nextHash = `#/${route}/${id}`;
  if (location.hash !== nextHash) history.pushState({ anchor: id }, '', nextHash);
}

function openSearch() {
  const modal = document.querySelector('.search-modal');
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('search-open');
  const input = modal.querySelector('input');
  input.value = '';
  renderSearch('');
  input.focus();
}

function closeSearch() {
  const modal = document.querySelector('.search-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('search-open');
  searchResultsState = [];
  searchIndexActive = 0;
  const input = modal.querySelector('input');
  if (input) {
    input.value = '';
    input.removeAttribute('aria-activedescendant');
  }
  const results = modal.querySelector('.search-results');
  if (results) results.innerHTML = '';
}

function renderSearch(query) {
  const results = document.querySelector('.search-results');
  if (!results || !document.querySelector('.search-modal.open')) return;
  const q = query.trim().toLocaleLowerCase('zh-CN');
  searchIndexActive = 0;
  searchResultsState = q
    ? searchIndex.filter((item) => `${item.title} ${item.description} ${item.group} ${item.aliases || ''}`.toLocaleLowerCase('zh-CN').includes(q))
    : searchIndex.filter((item) => !item.section).slice(0, 9);
  if (!searchResultsState.length) {
    results.innerHTML = `<div class="search-empty"><strong>没有找到相关内容</strong><span>换一个关键词，例如“登录”“任务”或“API”。</span></div>`;
  } else {
    results.innerHTML = searchResultsState.map((item, index) => `
      <button class="search-item ${index === 0 ? 'active' : ''}" id="search-result-${index}" type="button" role="option" aria-selected="${index === 0}" data-index="${index}">
        <span class="search-item-copy"><strong>${item.title}</strong><span>${item.description}</span></span>
        <span class="search-item-group">${item.group}</span>
      </button>`).join('');
  }
  const count = document.querySelector('.search-count');
  if (count) count.textContent = q ? `${searchResultsState.length} 条结果` : '常用入口';
  syncSearchActive();
}

function syncSearchActive() {
  const input = document.querySelector('.search-field input');
  document.querySelectorAll('.search-item').forEach((item, index) => {
    const active = index === searchIndexActive;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', String(active));
  });
  const current = searchResultsState[searchIndexActive];
  if (input && current) input.setAttribute('aria-activedescendant', `search-result-${searchIndexActive}`);
  document.querySelector(`#search-result-${searchIndexActive}`)?.scrollIntoView({ block: 'nearest' });
}

function moveSearch(delta) {
  if (!searchResultsState.length) return;
  searchIndexActive = (searchIndexActive + delta + searchResultsState.length) % searchResultsState.length;
  syncSearchActive();
}

function chooseSearch(index) {
  const item = searchResultsState[index];
  if (!item) return;
  closeSearch();
  if (item.section) {
    const hash = `#/${item.page}/${item.section}`;
    if (location.hash !== hash) location.hash = hash;
    else locateSection(item.section);
  } else {
    location.hash = `#/${item.page}`;
  }
}

async function copyText(value, button) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(value);
    copied = true;
  } catch {
    const area = document.createElement('textarea');
    area.value = value;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { copied = document.execCommand('copy'); } catch {}
    area.remove();
  }
  const original = button.innerHTML;
  button.innerHTML = copied ? `${icon('check', 14)}<span>已复制</span>` : '<span>复制失败</span>';
  button.setAttribute('aria-label', copied ? '已复制代码' : '复制代码失败');
  setTimeout(() => {
    if (!button.isConnected) return;
    button.innerHTML = original;
    button.setAttribute('aria-label', '复制');
  }, 1400);
}

document.addEventListener('click', async (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (target.closest('.theme-toggle')) { toggleTheme(); return; }
  if (target.closest('.search-trigger')) { openSearch(); return; }
  if (target.closest('.search-backdrop') || target.closest('.search-close')) { closeSearch(); return; }
  if (target.closest('.directory-button')) { toggleDirectory(); return; }
  if (target.closest('.sidebar-backdrop') || target.closest('.sidebar-close')) { closeDirectory(); return; }
  const searchItem = target.closest('.search-item');
  if (searchItem) { chooseSearch(Number(searchItem.dataset.index)); return; }
  const galleryTab = target.closest('[data-gallery-tab]');
  if (galleryTab) { setGallerySlide(Number(galleryTab.dataset.galleryTab)); return; }
  const galleryZoom = target.closest('[data-gallery-zoom]');
  if (galleryZoom) { event.preventDefault(); openGalleryDialog(); return; }
  if (target.closest('[data-gallery-close]')) { closeGalleryDialog(); return; }
  if (target.matches('dialog.gallery-dialog')) { closeGalleryDialog(); return; }
  const copy = target.closest('[data-copy]');
  if (copy) { await copyText(copy.getAttribute('data-copy') || '', copy); return; }
  if (target.closest('.side-link')) closeDirectory();
  if (target.closest('a[href^="#/"]')) closeSearch();
});

document.addEventListener('input', (event) => {
  if (event.target instanceof HTMLInputElement && event.target.closest('.search-field')) renderSearch(event.target.value);
});

document.addEventListener('keydown', (event) => {
  const activeTag = document.activeElement?.tagName;
  const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || document.activeElement?.isContentEditable;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openSearch();
    return;
  }
  if (event.key === '/' && !isTyping && !document.querySelector('.search-modal.open')) {
    event.preventDefault();
    openSearch();
    return;
  }
  const modal = document.querySelector('.search-modal.open');
  if (!modal) {
    const galleryDialog = document.querySelector('.gallery-dialog[open]');
    if (galleryDialog && event.key === 'Escape') { event.preventDefault(); closeGalleryDialog(); return; }
    const galleryTab = event.target instanceof Element ? event.target.closest('[data-gallery-tab]') : null;
    if (galleryTab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const current = Number(galleryTab.dataset.galleryTab) || 0;
      let next = current;
      if (event.key === 'ArrowLeft') next = current - 1;
      else if (event.key === 'ArrowRight') next = current + 1;
      else if (event.key === 'Home') next = 0;
      else next = homeGallery.length - 1;
      setGallerySlide(next, { focus: true });
      return;
    }
    if (event.key === 'Escape') closeDirectory();
    return;
  }
  if (event.key === 'Escape') { event.preventDefault(); closeSearch(); return; }
  if (event.key === 'ArrowDown') { event.preventDefault(); moveSearch(1); return; }
  if (event.key === 'ArrowUp') { event.preventDefault(); moveSearch(-1); return; }
  if (event.key === 'Enter') { event.preventDefault(); chooseSearch(searchIndexActive); }
});

window.addEventListener('hashchange', render);
window.addEventListener('popstate', () => {
  if (location.hash === lastHash) return;
  render();
});
window.addEventListener('scroll', () => {
  if (!tocSyncTimer) tocSyncTimer = setTimeout(() => { tocSyncTimer = 0; updateTocFromScroll(); }, 60);
}, { passive: true });
if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', render);
else render();
