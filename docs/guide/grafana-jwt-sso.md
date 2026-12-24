# Grafana 免登录嵌入（JWT URL Login）

目标：用户在云泽大数据管理平台已登录，打开任务详情里的 Grafana 监控时不再次登录，并且 Grafana 能识别当前用户和角色。

采用 Grafana 自带的 JWT 认证，不额外部署认证代理。

## 1. 生成密钥对

后端保存私钥，Grafana 只挂公钥。

```bash
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out grafana-jwt-private.pem
openssl rsa -in grafana-jwt-private.pem -pubout -out grafana-jwt-public.pem
```

不要提交私钥。

## 2. 后端配置

把私钥放进后端 Secret，例如挂载到：

```text
/etc/lakehouse/grafana-jwt/private.pem
```

创建 Secret：

```bash
kubectl -n lakehouse create secret generic grafana-jwt-private \
  --from-file=private.pem=grafana-jwt-private.pem
kubectl -n prometheus create secret generic grafana-jwt-public \
  --from-file=public.pem=grafana-jwt-public.pem
```

后端 Deployment 增加：

```yaml
spec:
  template:
    spec:
      containers:
        - name: lakehouse-platform-api
          env:
            - name: GRAFANA_JWT_PRIVATE_KEY_FILE
              value: /etc/lakehouse/grafana-jwt/private.pem
          volumeMounts:
            - name: grafana-jwt-private
              mountPath: /etc/lakehouse/grafana-jwt
              readOnly: true
      volumes:
        - name: grafana-jwt-private
          secret:
            secretName: REPLACE_ME
```

配置环境变量：

```bash
GRAFANA_BASE_URL=https://grafana.example.com
GRAFANA_DASHBOARD_UID=flink-cdc-lag
GRAFANA_DASHBOARD_SLUG=flink-cdc-e695b0-e68dae-e581a5-e5bab7

GRAFANA_JWT_ISSUER=https://lakehouse.example.com
GRAFANA_JWT_AUDIENCE=grafana
GRAFANA_JWT_PRIVATE_KEY_FILE=/etc/lakehouse/grafana-jwt/private.pem
GRAFANA_JWT_TTL_SECONDS=60
GRAFANA_JWT_ROLE=Viewer
```

接口：

```http
GET /api/v1/jobs/:id/grafana-embed-url
Authorization: Bearer <湖仓 JWT>
```

返回：

```json
{
  "url": "https://grafana.example.com/d/flink-cdc-lag/...?auth_token=...",
  "expiresAt": "2026-10-20T11:30:00Z"
}
```

未配置私钥时接口返回 503，前端会显示「Grafana 单点登录未配置」。

## 3. Grafana 配置

把公钥挂到 Grafana Pod：

```text
/etc/grafana/jwt/public.pem
```

Helm 可加：

```yaml
extraSecretMounts:
  - name: grafana-jwt-public
    secretName: REPLACE_ME
    mountPath: /etc/grafana/jwt
    readOnly: true
```

Grafana `grafana.ini`：

```ini
[server]
root_url = https://grafana.example.com/

[security]
allow_embedding = true

[users]
default_theme = dark

[auth.jwt]
enabled = true
header_name = X-JWT-Assertion
url_login = true
username_claim = preferred_username
email_claim = email
auto_sign_up = true
key_file = /etc/grafana/jwt/public.pem
role_attribute_path = role
expect_claims = {"iss": "https://lakehouse.example.com", "aud": "grafana"}
```

Helm values 示例：

```yaml
grafana.ini:
  server:
    root_url: https://grafana.example.com/
  security:
    allow_embedding: true
  users:
    default_theme: dark
  auth.jwt:
    enabled: true
    header_name: X-JWT-Assertion
    url_login: true
    username_claim: preferred_username
    email_claim: email
    auto_sign_up: true
    key_file: /etc/grafana/jwt/public.pem
    role_attribute_path: role
    expect_claims: '{"iss":"https://lakehouse.example.com","aud":"grafana"}'
```

然后重启 Grafana。

## JWT claims

后端签发的 token 包含：

```json
{
  "iss": "https://lakehouse.example.com",
  "aud": "grafana",
  "sub": "user-123",
  "preferred_username": "alice",
  "email": "alice@lakehouse.local",
  "name": "Alice",
  "role": "Viewer",
  "tenant": "growth",
  "iat": 1760000000,
  "exp": 1760000060
}
```

- `sub` 是稳定的用户 ID；
- `preferred_username` 是 Grafana 登录名；
- 当前用户模型没有邮箱，`email` 使用 `username@lakehouse.local`；
- `role` 默认 Viewer，可通过 `GRAFANA_JWT_ROLE` 调整。

## 4. 验证

1. 登录云泽大数据管理平台，打开 CDC 任务详情 → 监控 → Grafana；
2. 不应出现 Grafana 登录页；
3. Grafana 右上角用户应为当前湖仓用户；
4. 直接访问 `https://grafana.example.com` 仍应要求登录。

也可以手工验证接口：

```bash
curl -H "Authorization: Bearer <湖仓 JWT>" \
  http://<backend>/api/v1/jobs/<job-id>/grafana-embed-url
```

## 5. 安全说明

- `auth_token` 在 URL 里，可能进入访问日志/浏览器历史，必须使用 HTTPS；
- token 只给 60 秒，仅用于建立 Grafana 会话；
- Grafana 和反向代理日志必须脱敏 `auth_token`；
- iframe 已设置 `referrerpolicy="no-referrer"`；
- 私钥只放后端 Secret，Grafana 只挂公钥；
- 使用独立密钥，不要复用湖仓 API JWT 的签名密钥；
- `role` 默认 `Viewer`，不要默认给 Admin；
- Grafana JWT 不支持 refresh token，session 过期后前端重新获取 URL 即可。

## job_name 映射

任务展示名可以包含 `-`，但 Flink/Prometheus 的 `job_name` label 会把非 `[A-Za-z0-9_]` 字符替换成 `_`。

例如：

```text
任务名:      ods-mysql-sample-node_utilization_statistic-cdc
job_name:    ods_mysql_sample_node_utilization_statistic_cdc
```

后端生成 Grafana URL 时只归一化 `var-job_name`，任务详情里的展示名不变。不要为此修改 Grafana 看板的变量映射。

## 6. 权限边界

JWT 解决“用户是谁、角色是什么”。

如果不同租户只能看自己的任务，还需要额外的 Grafana org / folder / data source 权限隔离，或者每个租户固定 `var-job_name` 的看板。整张 dashboard 的变量下拉本身不会按湖仓租户过滤。
