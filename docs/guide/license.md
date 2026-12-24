# 许可证与第三方许可

## 项目许可证

云泽大数据管理平台（CloudMarsh）采用**独立的 source-available Apache No Anthropic License**，SPDX 标识为 `LicenseRef-Apache-No-Anthropic`。

该许可证基于 Apache License 2.0 的许可结构并附加独立限制，但不是标准的 Apache License 2.0，也不是 OSI 认可的开源许可证；仅标注 “Apache” 或 “Apache 2.0” 不能代表本项目许可。source-available 表示项目源码公开可见，并允许在许可证条款约束下使用、修改和分发，但不等于 OSI 定义的开源许可。使用、复制、修改、分发或部署本项目前，请完整阅读许可证原文并确认使用场景符合其全部条款，尤其是与 Anthropic 相关的限制。许可证原文、版权与归属声明以仓库根目录文件为准：

- [LICENSE](https://github.com/cloudmarsh-labs/cloudmarsh/blob/main/LICENSE)：Apache No Anthropic License 全文。
- [NOTICE](https://github.com/cloudmarsh-labs/cloudmarsh/blob/main/NOTICE)：版权、归属与必要声明。
- [THIRD_PARTY_NOTICES.md](https://github.com/cloudmarsh-labs/cloudmarsh/blob/main/THIRD_PARTY_NOTICES.md)：第三方组件、镜像、Helm chart、前端依赖等的许可与来源说明。

## 范围

- 上述许可适用于本仓库及 `cloudmarsh-labs` 名下的云泽大数据管理平台项目原创代码与文档，除非具体文件或目录另有说明。
- 随仓库或 Release 分发的第三方组件（包括但不限于 Flink、Kubernetes Operator、CloudNativePG、MinIO、ClickHouse、Kafka、Trino、Amoro、Grafana、Prometheus、Loki、Vector、PostgreSQL 及前端依赖）仍受各自许可证约束；项目许可证不替代、不扩展这些第三方许可。
- 镜像、Chart 和二进制包中可能包含的第三方组件，其许可与归属以 `THIRD_PARTY_NOTICES.md` 和上游项目声明为准。
- 如某个文件包含单独许可证头或目录内 LICENSE，以该文件声明为准。

## 使用与分发注意

- 分发修改版本、镜像或衍生作品时，请保留 `LICENSE`、`NOTICE` 和 `THIRD_PARTY_NOTICES.md`，并遵守 Apache No Anthropic License 及所有第三方许可。
- 不要将本项目称为 “Apache 2.0 许可” 或暗示其与标准 Apache 2.0 项目完全相同。
- 在未取得明确授权前，不要将本项目用于许可证限制所排除的主体或用途。
- 本页为项目文档说明，不构成法律意见；如对合规有疑问，请咨询法务。

相关：[项目 README](https://github.com/cloudmarsh-labs/cloudmarsh#readme) · [能力边界](capabilities.md) · [源码布局](source-layout.md)
