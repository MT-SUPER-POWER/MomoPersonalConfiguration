# Clash Verge Rev 全局扩展

在「订阅」页同时使用下列两张全局扩展卡片。更换 DNS 或调整 Fake-IP 过滤名单时，更新对应平台的 YAML。修改分流规则时，同步检查脚本。

| Windows | macOS | 卡片 | 职责 |
| --- | --- | --- | --- |
| [merge.yaml](windows/merge.yaml) | [merge.yaml](macos/merge.yaml) | 全局扩展覆写配置 | 保存节点选择，配置 DNS 上游、IPv6 解析、Fake-IP 过滤名单与域名嗅探 |
| [script.js](windows/script.js) | [script.js](macos/script.js) | 全局扩展脚本 | 合并国内 DNS 策略，生成 AI 与 Mekari VPN（日/新）策略组，设置微信、QQ 直连规则 |

## 微信、QQ 直连

- 在规则模式下，先匹配 Mekari 和 AI 的专用规则，再让微信、QQ、企业微信和 TIM 客户端直连，最后执行订阅其余规则。macOS 按应用包路径覆盖子进程，Windows 按进程名匹配。进程识别需保持 `strict` 或 `always`。
- 进程规则覆盖 TCP 和 UDP，包括没有域名的消息、语音、图片和文件连接。常用聊天和媒体域名也单独匹配 `DIRECT`，其他应用访问这些域名同样直连。若内核无法识别进程和域名，仍会按订阅的 IP 规则分流。
- 在「连接」中检查新连接的规则和出站。看到 `DIRECT` 表示不经远端节点，开启 TUN 时流量仍可能经过本机内核。旧连接需等客户端重连后才会重新匹配。

## DNS 与 Fake-IP

- `default-nameserver` 用于解析 DoH 服务器域名。`nameserver` 使用阿里云和腾讯 DNSPod 的 DoH，也是未命中专属策略时的默认上游。
- 脚本把 `nameserver` 复制到 `nameserver-policy["geosite:cn"]`。命中的国内域名直接使用这组上游，不参与普通的 `fallback` 查询。其他域名保留订阅的回退逻辑。DNS 策略不改变代理分流规则。
- 订阅自带的其他域名策略和 `proxy-server-nameserver` 原样保留。不要在全局 YAML 中重复定义 `nameserver-policy`，否则会覆盖订阅的整张策略表。参见 [Clash Verge Rev 合并规则](https://www.clashverge.dev/guide/extend.html) 和 [Mihomo 解析流程](https://wiki.metacubex.one/config/dns/diagram/)。
- QQ、微信、Atlassian、局域网和时间同步等匹配 `fake-ip-filter` 的域名返回真实地址。其他国内域名仍可返回 Fake-IP。该列表整体替换订阅的同名列表，换订阅时请检查是否需要补充例外。
- 当前按仅有 IPv4 出口的网络配置 `dns.ipv6: false`。若网络已支持 IPv6，可按需调整。TUN、系统代理和全局 IPv6 开关由客户端管理。
- `sniffer` 开启 HTTP / TLS / QUIC 域名嗅探与 `parse-pure-ip`，防止浏览器启用 DoH 或缓存真实 IP 时绕过 AI 域名分流规则；`skip-domain` 跳过米家、Apple 推送、QQ / 微信与局域网域名。

---

## 核心设计与解决痛点

1. **告别手动频繁切换**：
   - 传统使用中，平时网页浏览喜欢用低延迟的香港节点，但切换到 ChatGPT / Gemini / Claude 时会直接报错，需要频繁在客户端手动选节点。
   - 本脚本通过 **置顶分流规则** 与 **专属策略组**，让 AI 流量全自动重定向至可用地区，普通流量依然保留原有默认节点。
2. **严格过滤受限与风控区域**：
   - **官方不支持区域**：严格过滤香港（HK）、澳门（MO）、俄罗斯（RU）等地区。
   - **开发工具/API 高风险区域**：台湾（TW）与新加坡（SG）的机房广播 IP 经常触发 Google Gemini API 与 Antigravity（反重力）的 `403 Forbidden` 或 `User location is not supported for the API use`，本脚本一并将其从 AI 优选池中剔除。
3. **自动测速与选优**：优先从 **美 / 日 / 英 / 欧** 等地区挑选测速节点。订阅缺少优选地区时，测速池使用其余通过筛选的节点。
4. **AI 专用出口失效时断网**：测速尚未完成、测速池为空或所有候选均测速失败时，自动优选走 `REJECT`。手动选中的专用节点连接失败时，请求也会失败。专用节点不支持 UDP 时，紧随其后的同条件 `REJECT` 会拦截该请求。

---

## 策略组架构

| 策略组名称 | 类型 | 说明 |
| --- | --- | --- |
| **`🤖 AI-自动优选(美/日/英)`** | `url-test` | 在筛选后的节点中测速选优，无可用候选时走 `REJECT` |
| **`🤖 AI 平台`** | `select` | 默认走 AI 自动优选，可手动选择专用节点或 `REJECT` |
| **`🔐 Mekari VPN-自动优选(日/新)`** | `url-test` | 仅筛选日本、新加坡节点测速选优，无可用候选时走 `REJECT` |
| **`🔐 Mekari VPN`** | `select` | 默认走日/新自动优选，也可手动固定单个节点配合运维 IP 白名单 |

断网保护适用于 Clash Verge Rev **规则模式**下，由当前脚本覆盖且经过 Mihomo 的连接。普通流量继续使用订阅原有分流规则。

### 覆盖的 AI 规则集

- **Google Gemini / AI Studio / Stitch / Antigravity (反重力)**：`gemini.google.com`、`aistudio.google.com`、`ai.studio`、`stitch.withgoogle.com`、`stitch.google.com`、`app-companion-430619.appspot.com`、`generativelanguage.googleapis.com`、`accounts.google.com`、`myaccount.google.com`、`oauth2.googleapis.com`、`openidconnect.googleapis.com`、`apis.google.com`、`content.googleapis.com`、`clients6.google.com`、`antigravity.google`、`deepmind.google`、`GEOSITE,google-gemini` 等
- **OpenAI / ChatGPT**：`chatgpt.com`、`openai.com`、`oaistatic.com`、`oaiusercontent.com`、`GEOSITE,openai` 等
- **Anthropic / Claude**：`claude.ai`、`anthropic.com`、`claudeusercontent.com`、`GEOSITE,anthropic` 等
- **其他常用服务**：Perplexity、Microsoft Copilot、Mistral 等
- **Steam 社区 / 商店 / 登录**：`steamcommunity.com`、`store.steampowered.com`、`api.steampowered.com`、`login.steampowered.com`、`help.steampowered.com`、`steam-api.com`（避免香港节点被 Steam GeoIP 误判为 `CN` 导致讨论区不可用；有意保留 `checkout.steampowered.com` 及 `steamcontent.com`、`steamstatic.com`、`steamusercontent.com` 等结账与下载域名走订阅原有直连规则，避免支付地区冲突与机场流量消耗）

### 覆盖的 Mekari VPN 域名

- `*.desty.chat`、`*.desty.app`、`*.desty.market`、`*.desty.one`、`*.talenta.co`、`*.mekari.com`（通过 `DOMAIN-SUFFIX` 置顶分流至 `🔐 Mekari VPN`）
- 仅挑选订阅中的日本（JP）与新加坡（SG）节点，并排除已知被 Mekari WAF 拦截的节点（如 `东京3`，其他策略组不受影响）；无可用节点或节点不支持 UDP 时走 `REJECT` 防止回落至其他地区。
- 若运维按固定出口 IP 加白名单，可在 `🔐 Mekari VPN` 中手动固定到单个日本或新加坡节点。

---

## 本机生效路径与同步方式

按系统选择 `clash/windows/` 或 `clash/macos/`。只同步两份全局扩展，保留本机订阅及其专属覆写。当前 `sync.ts` 只支持编辑器配置，Clash 请按下方步骤手动同步。

| 系统 | 全局扩展目录 |
| --- | --- |
| Windows | `%APPDATA%\io.github.clash-verge-rev.clash-verge-rev\profiles\` |
| macOS | `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev/profiles/` |

1. 备份该目录中的 `Merge.yaml` 和 `Script.js`。仓库与客户端分别保存副本。
2. 在「订阅」页将两份文件分别粘贴到对应的全局卡片并保存，或直接复制到上表目录，使用客户端文件名 `Merge.yaml` 和 `Script.js`。避免在单个订阅中重复安装。
3. 点击「重新激活订阅」。打开「查看运行时订阅」，确认 `geosite:cn` 与订阅专属 DNS 策略同时存在，并检查 `dns.ipv6` 和 `fake-ip-filter`。
4. 在「代理」页确认顶部包含 AI 与 Mekari VPN 共四个策略组。开启 TUN 和 DNS 劫持时，查询 `masterconn11.qq.com` 应返回真实 IPv4，而未被过滤的域名仍可返回 `198.18.*.*`。

需要回滚时，恢复备份的两份文件并重新激活订阅。订阅原文、节点与专属 DNS 地址留在本机。
