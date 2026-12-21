# 宿主兼容性核对

## 1.8.0 发布与验证

[下载 1.8.0 安装包](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.8.0/dsh-model-shelf-1.8.0.tgz) · [发行说明与校验文件](https://github.com/Hobartoakes/dsh-model-shelf/releases/tag/v1.8.0)

[SHA-256 校验和](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.8.0/SHA256SUMS.txt)。此包已通过 Windows DSH 0.3.0-rc.4 隔离桌面验证和本地用户验收。包内文档保留打包时的候选标记。仅通过 GitHub Releases 发行。

收藏页采用紧凑布局，显示来源与账号备注，展开「详情」可复制完整服务商和模型 ID。输入栏默认打开书架。展开分组保留模型名与 ID，账号备注在组头；收藏保留来源。服务商选项默认收起，收起不提交。
在支持的主会话中，展开「书架设置」选择「使用原生菜单」，再点击输入栏原生按钮；点击右上角「恢复模型书架」或刷新返回。仅切换本窗口，关闭书架会丢弃未保存的草稿。原生扩展在原生菜单中使用，不是内嵌；/model 不变。
增加描述与有序模糊检索，空搜索回车不误切首项。同模型点击不重新提交；保留显式档位修改。DeepSeek 官方和账户线路隐藏非默认 off，保留已有值。

安装准入 `>=0.0.1-rc.5 <0.3.0-0 || =0.3.0-rc.2 || =0.3.0-rc.4`，不代表全部实测。

| 验证对象 | 结果 | 证据边界 |
| --- | --- | --- |
| 官方包契约 | 逐版另查 | 原生子槽归属与恢复，非真机全覆盖。 |
| 离线 UI | 51/51 | 合成目录；同组六款短名模型由 2 行提高到 6 行。 |
| Windows 0.2.2-rc.5 | 查同包记录 | 未验证不得视为通过。 |
| Windows 0.3.0-rc.4 | 查同包记录 | 隔离桌面，不等同日常启用。 |
| 其他桌面宿主 | 未测 | 不推断正式版兼容。 |
| 最终归档 | 包外验收 | 只认可与候选一致的归档。 |

## 1.7.2 发布与验证

本机 0.3.0-rc.4 的 `dsh-client-ui-model-selection` 仍通过 `modelDirectories.directoryFor(sessionId)` 提供目录。主会话选模使用 `remote.session.selectModel`，可续接子会话使用 `remote.subagents.selectModelByUser`；一次性子会话不显示入口。无需增加按版本分支的客户端代码。

安装准入 `>=0.0.1-rc.5 <0.3.0-0 || =0.3.0-rc.2 || =0.3.0-rc.4`。只新增 0.3.0-rc.4，不需要版本豁免。未列出的 0.3.x 预发布版与正式版不在范围内。

| 验证对象 | 结果 | 证据边界 |
| --- | --- | --- |
| 官方包契约 | 逐版另查 | 组件测试与源码核对均不代表完整桌面通过。 |
| 离线 UI | 50/50 | 合成目录，未捕获页面错误 0；不调用在线模型。 |
| Windows 0.2.2-rc.5 | 查同包记录 | [隔离桌面验证](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.7.2/release-integrity.json)只对应相同归档。 |
| Windows 0.3.0-rc.4 | 查同包记录 | [隔离桌面验证](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.7.2/release-integrity.json)只对应相同归档。 |
| 其他桌面宿主 | 未测 | 未在完整 0.3.0-rc.2 桌面或真实账号上验收。 |
| 最终归档 | 包外验收 | 用[校验和](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.7.2/SHA256SUMS.txt)与包外记录核对。 |

## 1.7.1 发布与验证

在 DSH 0.3.0-rc.2 中，可续接子智能体可以从输入栏打开书架切换模型。选择只作用于该子会话，不改变父会话。一次性子智能体没有入口；锁定或无权切换时按钮不可用。

只在宿主模型目录声明子智能体服务、地址模式为 `continuable` 时开放。书架继续通过宿主的会话目录加载和选择，子会话由宿主路由至 `subagents.selectModelByUser`。旧目录、未知模式和一次性子会话不走父会话接口。禁用或卸载书架后由宿主恢复原生入口。

安装准入 `>=0.0.1-rc.5 <0.3.0-0 || =0.3.0-rc.2`。只新增 0.3.0-rc.2，不需要版本豁免。

| 验证对象 | 结果 | 证据边界 |
| --- | --- | --- |
| 官方包契约 | 逐版另查 | 0.0.1-rc.5、0.2.2-rc.5 的目录契约；0.3.0-rc.2 的加载检查与 Web 组件交互，非整机验收。 |
| 离线 UI | 50/50 | 合成目录，未捕获页面错误 0；不调用在线模型。 |
| Windows 0.2.2-rc.5 | 查同包记录 | [隔离桌面验证](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.7.1/release-integrity.json)只对应相同归档。 |
| 其他桌面宿主 | 未测 | 未在完整 0.3.0-rc.2 桌面或真实账号上验收。 |
| 最终归档 | 包外验收 | 用[校验和](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.7.1/SHA256SUMS.txt)与包外记录核对。 |

## 1.7.0 发布与验证

安装准入 `>=0.0.1-rc.5 <0.3.0-0`；范围不等于逐版实测。

| 验证对象 | 结果 | 证据边界 |
| --- | --- | --- |
| 官方包契约 | 逐版另查 | 本版在 0.0.1-rc.5 与 0.2.2-rc.5 核验官方组件，不等于完整桌面。 |
| 离线 UI | 50/50 | 合成目录，零未捕获页面错误；没有线上推理。 |
| Windows 0.2.2-rc.5 | 查同包记录 | [隔离桌面验证](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.7.0/release-integrity.json)只对应相同归档。 |
| 其他桌面宿主 | 未测 | 不能把包契约或旧归档当成本包的桌面实测。 |
| 最终归档 | 包外验收 | [校验和](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.7.0/SHA256SUMS.txt)与包外记录一起核对。 |

模型能力证据见[八条线路说明](PROVIDER-OPTIONS.md)。以下旧版本章节为其各自发布时的验证记录。

## 1.6.0 发布与验证

**安装策略。** `>=0.0.1-rc.5 <0.3.0-0` 是准入，不是“所有版本均工作”。官方 Web 的 0.0.1-rc.1/.2 引用旧 picker，0.0.1-rc.5 是清单中首次引用现代 model-selection 的版本。DSH 使用 `includePrerelease: true`，故上界为 `<0.3.0-0` 而非 `<0.3.0`（后者仍接纳 0.3.0-alpha.1）。范围内无需为兼容小版本另列许可；范围外不绕过宿主检查。

**能力。** 书架在会话级单入口 `conversation.input.model` 上以 priority -100 注册，不声明宿主的 `conversation.input.model.label`。加载时检查 slots、目录解析器、会话服务、React hooks 及 portal；用真实 session ID 检查目录的 load/select/resetConnected、store 订阅与快照。接口缺失或快照不合用时不占座或在渲染后撤掉自己的注册，让仍加载的原生项接手。定向子代理不能借书架选择模型。

Web 根条目无需等待书架服务。它的子作用域在所需服务到齐时才接入，并跟随原生目录的 Cordis 声明：旧版通过 `connection.api.sessions`，新版通过 `remote.session`。两者都调用宿主的 `directoryFor(sessionId)`，不自建模型目录或直调传输。

新版 `select` 的明确拒绝仍是失败。旧版返回 `undefined` 时，只有该会话快照已更新、就绪、可路由、无错误及待处理选择，且 provider、model 和指定的 effort 一致，才认作成功；显式恢复默认要求已解除固定。旧路由、异常或无确认的返回不会关闭菜单，也不会为探测多发请求。

| 验证对象 | 结果 | 证据边界 |
| --- | --- | --- |
| 官方包契约 | 逐版另查 | 46 个通过，0 个仅回退，2 个准入不兼容，2 个未测。下文列出 50 个版本；原始路由和按钮观测见[逐版运行结果](https://github.com/Hobartoakes/dsh-model-shelf/blob/v1.6.0/tests/host-inventory/contracts.json)。 |
| 离线 UI | 45/45 | 共享合成目录，不渲染每版官方前端。 |
| Windows 0.2.2-rc.5 | 查同包记录 | 正式 tgz 的官方 Windows Desktop 隔离结果见[同包验证记录](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.6.0/release-integrity.json)。 |
| 其他桌面宿主 | 未测 | 邻版乃至同 Cordis 版本都不能继承 rc.5 桌面结论。 |
| 最终归档 | 包外验收 | 比对上述记录中的 SHA-256；不得用其他 tgz 的回执代替。 |

**查一个版本：** 先在[来源矩阵](../tests/host-inventory/matrix.json)按 `hosts[].version` 查实际包和 SRI，再查逐版行为结果，最后看有无同一 tgz 的桌面记录。来源普查覆盖 50 个版本（48 个 npm 核心、2 个仅 GitHub），实取验 486 个不同 npm 归档，与 173 个既有四组件 pins 一致。38 组可建四包夹具，8 组布局不同，2 组使用旧 picker，2 组无同版 npm 核心。这些数是材料数，不是通过数。

## 按官方版本查（打包时的组件证据）

下面每个版本均执行同版官方前端、原生选择器与会话目录；使用虚构 provider/model，不是整机安装。后缀与第一列以 `-` 连接；没有列出的后缀不作推断。

| 版本前缀 | 通过官方包契约的已发布后缀 |
| --- | --- |
| `0.0.1` | `rc.5` |
| `0.1.0` | `rc.2`、`rc.3`、`rc.6`、`rc.7`、`rc.8` |
| `0.1.1` | `rc.1`、`rc.2` |
| `0.1.2` | `alpha.2`、`alpha.3`、`alpha.4`、`alpha.5`、`rc.1` |
| `0.1.3` | `alpha.2` |
| `0.1.5` | `alpha.1`、`alpha.2`、`rc.1`、`rc.2`、`rc.3` |
| `0.1.6` | `alpha.1`、`alpha.2` |
| `0.1.7` | `alpha.1`、`alpha.2`、`rc.1`、`rc.2` |
| `0.2.0` | `rc.1`、`rc.2` |
| `0.2.1` | `alpha.1`、`alpha.2`、`alpha.3`、`alpha.4`、`alpha.5`、`rc.1`、`rc.2`、`rc.3`、`rc.4`、`rc.5` |
| `0.2.2` | `alpha.2`、`alpha.3`、`rc.1`、`rc.2`、`rc.3`、`rc.4`、`rc.5` |
| `0.2.3` | `alpha.1`、`alpha.2` |

- **准入不兼容（2）**：`0.0.1-rc.1`、`0.0.1-rc.2` 低于下界，旧 picker/front-end 发布物也不可取；没有假设其运行表现。
- **未测（2）**：`0.1.2-alpha.1`、`0.1.3-alpha.1` 只有 GitHub 标签，没有同版 npm 核心包。
- **只回退（0）**。46 个通过版本均实点原生按钮：卸载书架组件后和已加载但目录不可用时，原生菜单都能展开。8 个早期布局另通过官方 Web 启动结算，且负对照确实被拒。其余 38 个不据此声称 Web 整图或桌面通过。
- `0.2.3-alpha.2` 的完整 CLI 另需 Node `^24.22.3` 或 `>=26.13.1`；包测试未启动其完整 CLI。

## 1.5.3 历史验证（已发布）

[1.5.3 正式版](https://github.com/Hobartoakes/dsh-model-shelf/releases/tag/v1.5.3) 已于 2026-11-17 23:56:09（Asia/Shanghai）公开发布并设为 Latest，非草稿、非预发布。[预构建归档](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.5.3/dsh-model-shelf-1.5.3.tgz) · [SHA-256 校验文件](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.5.3/SHA256SUMS.txt) · [完整性记录](https://github.com/Hobartoakes/dsh-model-shelf/releases/download/v1.5.3/release-integrity.json)。

1.5.3 承接 1.5.2-local.1 的兼容更新，保留生产代码、收藏排序、备注、品牌图标、偏好与 6px 局部布局。最终归档为 **433958 字节 / 51 个文件**，SHA-256 `934f9368f5c34fc6e66b987784b2bdda9da966d3ea35d13f0c6e9bbc912acc96`，源码提交 [5a8d72f](https://github.com/Hobartoakes/dsh-model-shelf/commit/5a8d72f741c770cc55cdf379fc120f8412a4c798)。

最终归档已通过官方 Windows x64 DSH 0.2.2-rc.3 的隔离安装、禁用、重新启用、卸载和原生回退；发布前完整单元/契约测试 167/167、离线 UI 45/45，页面错误 0，远端三份附件已下载并核对 SHA-256。本版未执行日常安装升级或 GUI 人工验收，未重启日常 DSH，未发布 npm。

本次发布后文档修正不重打包、不移动 v1.5.3 标签、不替换任何 Release 附件。归档内保留出包时文档快照；当前发布说明以本仓库默认分支和上述 Release 为准。

目标是官方 Windows x64 桌面更新源 0.2.2-rc.3（2026-11-13），不是 npm latest。已校验官方安装器的 SHA-512，并从发行载荷核对桌面、核心、前端、模型选择器、renderer、插件管理器均为 0.2.2-rc.3，Cordis 4.1.0。来源：[官方更新源](https://download.deepseek.com/dsh-desk/feeds/win-x64/nightly.yml)、[官方发行标签](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.2-rc.3)。

根因：官方管理器明确拒绝 v1.5.1-local.2 的 `engines.dsh`；真实 rc.3 接口边界 11/11 通过。仅在白名单中加入精确 rc.3，不开放 rc.2、rc.4 或版本范围。生产源码、交互、偏好格式、图标与归属、缓存、6px 局部样式全部保留。1.5.3 最终归档已完成本次隔离生命周期和归档校验；下方历史结果只对应各自旧归档，不自动认证未来重打包版本。

| DSH | 真实边界 | 离线 UI | 完整 runtime |
| --- | --- | --- | --- |
| 0.2.1-rc.2 | HISTORICAL | HISTORICAL | HISTORICAL |
| 0.2.1-rc.4 | HISTORICAL | HISTORICAL | HISTORICAL |
| 0.2.1-rc.5 | HISTORICAL | HISTORICAL | HISTORICAL |
| 0.2.2-alpha.2 | HISTORICAL | HISTORICAL | HISTORICAL |
| 0.2.2-rc.1 | HISTORICAL | HISTORICAL | HISTORICAL |
| 0.2.2-rc.3 | PASS | PASS | PASS |

历史证据仅绑定已发布源码 `c6835819f86f9a24ed9514b718f97681198ee82f` 和公开归档 SHA-256 `2adb0e7bee1d107013ad2b5947ec3ad46912d04fc539c2427801558719484f22`，不是新包在旧宿主上的重测结果。历史本地候选 `13279e8c94afb944b003ec8ef678487ab99491ac2e2dcbc317d1551ff645c9b2` 是另一个归档，不作为当前日常安装状态的声明。




### 目标身份和接口

官方安装器：`deepseek-harness-0.2.2-rc.3-win-x64.exe`，299595752 字节，SHA-512(base64) `GiJf8kx+C7eoiZ0xQSYBcTyh5xmXQl+vh63U6uSm963McK1AkMgB8PydzuekWdUY7hyURvhVMHANM4pn+tCKzQ==`。官方源码标签提交 `38a6a5c965aa99ab525161efb7cc5cf1fe62fced`。

发行载荷实际包：`@deepseek-ai/dsh-desktop`、`@deepseek-ai/dsh`、`@deepseek-ai/dsh-base`、`@deepseek-ai/dsh-web-frontend`、`@deepseek-ai/dsh-client-ui-model-selection`、`@deepseek-ai/dsh-client-ui-renderer`、`@deepseek-ai/dsh-plugin-manager`、`@deepseek-ai/dsh-desktop-host` 均是 `0.2.2-rc.3`；Cordis 是 `4.1.0`。接口边界另用 integrity 固定的官方 model-selection/renderer/slots/store `0.2.2-rc.3` 包测试；不存在把桌面版本当作单独稳定 Plugin API 编号的假设。桌面内部分组件内联，未谎称每个测试包都独立安装在 ASAR 顶层。

`inject` 的 remote.session、ModelDirectoryResolver.directoryFor / store / load / select / resetConnected、session/modelCatalog 与 session.selectModel、具名 conversation.input.model seat 的优先级与生命周期仍满足原契约。slot 标签声明仍归宿主所有；禁用和卸载恢复原生选择器。npm 标签查询时 latest=rc.1、next=rc.3、alpha=alpha.3，仅作包源信息，不用于选择桌面目标。

## 1.5.1-local.2 历史归档记录（打包时未发布，现已公开）

生产改动仅为展开模型行 6px 缩进 CSS；五版精确白名单、图标与业务调用不变。2026-11-10 当前候选边界 84/84、离线 UI 45/45，以及五版完整运行时安装/禁用/重新启用/卸载通过；其余单元测试未重跑。

| DSH | 真实边界 | 离线 UI | 完整 runtime |
| --- | --- | --- | --- |
| 0.2.1-rc.2 | PASS | PASS | PASS |
| 0.2.1-rc.4 | PASS | PASS | PASS |
| 0.2.1-rc.5 | PASS | PASS | PASS |
| 0.2.2-alpha.2 | PASS | PASS | PASS |
| 0.2.2-rc.1 | PASS | PASS | PASS |

alpha.2 的 PASS 限于官方 CLI 与同版完整前端、并将 Cordis/cosmokit/include/loader/schemastery/timer 选为官方 tag 的 alpha.1 版本。安装前后各核对 486 条约束，strict peer 检查通过；与原失败环境的包来源仅相差这六包。原 npm 范围解析的 vendor alpha.2 会在没有书架时同样产生 agent-preset/invalid；没有修改书架代码、宿主代码或版本豁免来使其通过。这不是所有依赖组合或官方完整构建的认证。

离线 UI 是共享合成目录，完整 runtime 是无凭据的真实宿主与 fake provider metadata，未发送模型请求；不可当成日常桌面偏好验收。当前已本地安装启用，日常界面验收和公开发布仍待完成。归档摘要、精确版本与限制见[验证报告](VALIDATION.md)；历史 local.1 数据不作本版证据。

## 1.5.1-local.1 历史验证（未发布）

2026-11-07：新增桌面宿主 0.2.2-rc.1 精确兼容声明。四个官方包的 SHA-512 固定于 tests/host-packages.mjs，使用匹配的 Cordis 4.1.0。11 项新增真实边界测试通过，包括完整路由/推理强度、失败重试、重连、目录丢失恢复、子代理限制、原生插槽所有权和释放。旧四版边界回归通过。离线模拟 UI 45 项通过、页面错误 0，不代表逐版完整宿主运行。

| DSH | 真实边界 | 离线 UI | 完整 runtime |
| --- | --- | --- | --- |
| 0.2.1-rc.2 | PASS | PASS | PENDING |
| 0.2.1-rc.4 | PASS | PASS | PENDING |
| 0.2.1-rc.5 | PASS | PASS | PENDING |
| 0.2.2-alpha.2 | PASS | PASS | PENDING |
| 0.2.2-rc.1 | PASS | PASS | PENDING |

仅本地适配，不授予版本豁免，不把未完成的完整生命周期写成 PASS。

## 1.5.0 历史候选验证（未发布）

预置 DeepSeek、OpenAI、Cline、Qwen、Qoder 与 TRAE 图标；开启联网补充后，匹配到 OpenRouter、Hugging Face 时从固定版本 Lobe Icons 下载 PNG 并保存本地。其他未覆盖或使用条件不适用的品牌显示默认图标。联网补充默认关闭；图标表示目录标签，不验证实际上游或官方关系。

| DSH | 真实边界 | 离线 UI | 完整 runtime |
| --- | --- | --- | --- |
| 0.2.1-rc.2 | 待复测 | 待复测 | 待复测 |
| 0.2.1-rc.4 | 待复测 | 待复测 | 待复测 |
| 0.2.1-rc.5 | 待复测 | 待复测 | 待复测 |
| 0.2.2-alpha.2 | 待复测 | 待复测 | 待复测 |


2026-11-01：新增 Cline 图标及型号匹配前的候选归档曾在四版 Windows 隔离宿主完成安装、禁用、重新启用和卸载，浏览器检查 45 项通过；rc.5 额外验证了下载和缓存。新增内容后的最终归档尚待复测。本机安装的是更早的候选，实际界面已观察到 DeepSeek、OpenAI 图标和关闭的联网开关。

## 1.4.0 历史验证（已发布）

当前品牌图形使用条件未确认，显示中性默认图标；增加紧凑服务商卡片。候选包已安装本机 desktop 并交互验收；[v1.4.0 GitHub Release](https://github.com/Hobartoakes/dsh-model-shelf/releases/tag/v1.4.0) 已公开。当前所有品牌均因适用条件未确认而显示同一默认图标，因此不提供品牌识别效果。

最终发布归档 312350 字节，SHA-256 `d9e0e9c5406f21d60e96319d8b946ada96f13de0def3c7217242d090cbaef542`；匿名下载大小与哈希一致。最终归档在四版隔离宿主分别通过完整生命周期。本机 desktop 已通过官方 CLI 从公开 URL 安装正式归档；安装后的客户端哈希与发布代码一致，bundle 顺序和 patch 不变。公开 URL 在 rc.5 隔离宿主完整生命周期通过。发布归档保留打包时状态，不替换已发布文件。

| DSH | 真实边界 | 离线 UI | 完整 runtime |
| --- | --- | --- | --- |
| 0.2.1-rc.2 | PASS | PASS | PASS |
| 0.2.1-rc.4 | PASS | PASS | PASS |
| 0.2.1-rc.5 | PASS | PASS | PASS |
| 0.2.2-alpha.2 | PASS | PASS | PASS |



2026-11-01：自动测试覆盖四版官方目录边界，离线模拟 UI 检查 44 项通过；同一候选归档在 Windows 四版真实隔离宿主分别完成安装、禁用、重新启用和卸载。rc.2 与 rc.4 的早期运行曾在进程树清理时报错，之后带诊断的完整重跑通过；rc.5 曾有一次同类失败及一次通过。独立 CLI 测试仅额外加入专用 pnpm 路径，未继承用户环境；受保护桌面文件指纹不变。先前候选在实际 DSH 界面验证紧凑行、展开、搜索与收藏页；当前回退方案在本机界面确认紧凑行及默认图标。未发送模型请求。

## 1.3.1 历史验证（已发布）

精确白名单：`0.2.1-rc.2 || 0.2.1-rc.4 || 0.2.1-rc.5 || 0.2.2-alpha.2`。[v1.3.1 已公开发布](https://github.com/Hobartoakes/dsh-model-shelf/releases/tag/v1.3.1)，并于 2026-10-30 安装到日常 desktop（DSH 0.2.1-rc.5，重启后加载）；未来版本必须重新验证，不授予版本豁免。

| DSH | 真实边界 | 离线 UI | 完整 runtime |
| --- | --- | --- | --- |
| 0.2.1-rc.2 | PASS | PASS | PASS |
| 0.2.1-rc.4 | PASS | PASS | PASS |
| 0.2.1-rc.5 | PASS | PASS | PASS |
| 0.2.2-alpha.2 | PASS | PASS | PASS |

真实边界运行各版官方发布的 model-selection / slots / store / renderer 包；下载固定官方 URL，校验 SHA-512 后执行未改写代码，拒绝损坏缓存和链接越界。rc.5 四包元数据于 2026-10-30 核对，peer Cordis 均为 `~4.0.5`，沿用已固定的 `4.0.5`；alpha 使用 `4.0.6-alpha.1`。RPC 和持久化投影在该层是测试数据，不冒充完整宿主。

覆盖真实目录实例共享、完整 provider/model/effort 身份、失败重试、重连后的迟到结果、目录缺失/恢复、子代理限制、两种注册顺序、slot 声明/释放及会话释放。离线浏览器另验证两个 composer CSS 变量、完整可访问名称、Enter / Space、浅深主题及宽栏回退；它不代表各版本前端运行。

完整 runtime 先以同一 pilot 各版 8/8 通过；最终重打包后，控制器对发布归档独立复跑四版也各 8/8，通过审查后发布完全相同的字节。公开 URL 在 rc.5、alpha.2 另各 8/8 通过，不把 pilot 代替最终包或公开安装。使用隔离的官方 CLI/内置前端与真实 RPC/目录/Session/slots；无凭据目录本来为空，因此仅外部 LLM adapter 的模型元数据使用明确标记的 TEST ONLY fixture，stream fail-closed，不替换宿主或目录。禁用/启用是停止测试 server、修改隔离 patch、重启后的真实状态验收，不证明同一进程热卸载；偏好保持是同源 reload，不是换端口持久化。逐版实际结果、限制和复现命令见[验证报告](VALIDATION.md)。

仍有意不声明 `conversation.input.model.label`；最低 priority `-100` 与原生 `0` 共存，禁用/卸载后回退原生。macOS/Linux、真实模型请求、WorkBuddy 付费探测和日常 GUI 激活均不是本轮验收。

## 历史：DSH 0.2.0-rc.2 → 0.2.1-rc.2

**以下至文末为当时迁移的历史原始记录，版本/安装/数字均不描述 1.3.1 当前状态。**

本文记录把 dsh-model-shelf 从 DSH **0.2.0-rc.2** 迁到 **0.2.1-rc.2** 时逐项核对的契约，以及一处**有意不做**的适配。

核对对象是本机安装的 0.2.1-rc.2 宿主（`app.asar` 内 `dsh/desktop-runtime.json` 声明 `release.version: 0.2.1-rc.2`、`hostProtocolVersion: 4`），以及随宿主发布的官方插件 `@deepseek-ai/dsh-client-ui-model-selection` 与 `@deepseek-ai/dsh-client-ui-slots`。

## 逐项结论

| 契约 | 结论 |
| --- | --- |
| 服务名 `ctx.modelDirectories.directoryFor(sessionId)` | 不变，仍是 `modelDirectories` |
| `inject` 清单 `['slots','modelDirectories','sessions','remote','remote.session']` | 不变 |
| 目录快照字段 `current` / `routable` / `groups` / `failures` / `status` / `pending` / `error` / `retainedEffort` | 不变，无新增、无删除 |
| `state.groups[].models[].reasoning.{efforts, defaultEffort}` | 不变 |
| `directory.load(): Promise<snapshot>` | 不变 |
| `directory.select()` 返回 `{ok:true, value:undefined}` / `{ok:false, error:{code,message}}` | 不变；`session/writer-held` 仍是有效错误码 |
| `directory.resetConnected()` | 不变，仍由 `connection/reset` 触发 |
| `ctx.sessions.subagentAddress(sessionId)` | 不变 |
| `slots.inject(key, callback)` 语义 | 不变 |
| `slots.register()` 的 `priority` 选项 | 不变；`-100` 仍然胜出 |
| WorkBuddy 探测 / 逐模型容量（CTXPATCH） | 不受影响：读的是 `dsh-workbuddy-connect` 自己挂载的同源状态文档，不是 DSH 模型目录 |

模型目录相关的全部契约在两个版本间**没有变化**，因此本插件的业务逻辑无需改写；迁移只涉及元数据与一处设计取舍。

## 座位占用：`priority: -100` 为什么仍然有效

`conversation.input.model` 由 `@deepseek-ai/dsh-client-ui-conversation` 声明为 `{kind:"single", scope:"session"}`。0.2.1 起宿主自带的 `@deepseek-ai/dsh-client-ui-model-selection` 也往这个座位里注册（不传 `priority`，即 0）。

`single` 插槽的规则有两条，合起来决定了结果：

1. **同 priority 才冲突。** `SlotCore.register` 只在该 priority 上已有占用时抛错，提示 `register at a different priority to shadow it (lowest renders)`。
2. **最低 priority 渲染。** 条目按 priority 升序排列，渲染端取 `entriesOfSlot(key)[0]`。

本插件用 `priority: -100`，官方插件是 `0`，两者不在同一格、不抛错，且 `-100` 排在前——本插件胜出，官方 `ModelSelect` 不渲染。这与 0.2.0 的行为一致。

另一个有利性质：**胜出的条目崩溃会被"退位"**（`abdicate`），官方选择器随即接管。所以本插件的缺陷最多让界面回落到原生选择器，不会留下空白座位。

## 有意不做：不声明 `conversation.input.model.label`

0.2.1 给这个座位新增了子插槽 `conversation.input.model.label`（`{kind:"single", scope:"session", inline:true}`），宿主自带的 1017 徽标插件往里注册，给模型名加一个角标。

本插件**不声明它**，代价是书架内的模型名不带 1017 角标。原因是声明权只能有一份：

- 想让 `renderSlot(...)` 可用，注册条目必须自己 `children` 里声明这个键——渲染端只为声明了 `children` 的条目合成 `renderSlot`。
- 而同一个键只能被声明一次。官方插件已经声明了它，本插件再声明就会让官方插件在**每次加载**时抛 `slot "conversation.input.model.label" is already declared`。

谁在后注册谁抛错，与本插件注册早晚无关（已用官方 `@deepseek-ai/dsh-client-ui-slots@0.2.1-rc.2` 实测两种顺序）。实测确认：本插件一旦声明，真实宿主里就会出现一条未捕获的 `pageerror`，注册方是宿主自己的插件——这是把宿主插件搞坏，不是外观损失。

因此选择**不声明**：书架内的模型名按纯文本显示，宿主自带插件与原生座位完全不受影响。

如果将来宿主不再声明这个键（或提供了第三方可用的声明入口），本插件只需在 `apply()` 的注册项里加回 `children`，并在组件里经 `renderSlot` 取模型名即可；`tests/browser.mjs` 中已有一条断言锁定"当前不声明"这个决定，改动时它会先行失败。

## 验证

- 单元测试 36 项通过（`node --test tests/*.test.mjs`）。
- 离线浏览器检查 31 项通过（`node tests/browser.mjs`），含一条锁定"不声明子插槽"的断言。
- 隔离干净 profile 集成测试（`node tests/clean-profile.mjs`）：真实 0.2.1 宿主 + 隔离 `DSH_HOME`，插件出现在客户端图中，触发器与面板正常渲染，未捕获页面错误为 0。
- 本机 desktop profile 已安装 1.2.1，`engines.dsh` 为 `0.2.1-rc.2`。

## 尚未验证

- macOS、Linux。
- 其他 DSH 版本（0.2.1 之外）。
- npm registry 安装与 dsh-market 一键安装（本项目未发布 npm）。
