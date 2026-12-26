/**
 * Clash Verge Rev 订阅扩展脚本 (Script.js)
 *
 * 功能：
 * 1. 自动分流 AI 与开发者服务（Google Gemini / 反重力 Antigravity / OpenAI ChatGPT / Anthropic Claude / Perplexity / Copilot 等），并置顶 Steam 社区 / 商店 / 登录流量以避开香港节点被误判 CN
 * 2. 严格剔除受限地区（香港 HK、澳门 MO、台湾 TW、新加坡 SG、大陆 CN、俄罗斯 RU、伊朗、朝鲜等易被风控或报 403 / Location unsupported 的区域）
 * 3. 优先测速「美 / 日 / 英 / 欧」节点，订阅更新时重新筛选
 * 4. AI 与 Mekari VPN 出口不可用时拒绝连接，防止回落到通用分流
 * 5. 为 Mekari VPN 单独构建「日 / 新」节点池，分流 *.desty.{chat,app,market,one}、*.talenta.co 与 *.mekari.com
 * 6. 复用 merge.yaml 的 DNS 上游，保留订阅专属解析策略
 * 7. 微信与 QQ 客户端及常用消息、媒体域名优先直连
 */

const AI_GROUP = "🤖 AI 平台";
const AI_AUTO_GROUP = "🤖 AI-自动优选(美/日/英)";
const MEKARI_GROUP = "🔐 Mekari VPN";
const MEKARI_AUTO_GROUP = "🔐 Mekari VPN-自动优选(日/新)";

// 排除可以绕过代理或改写分流的 Mihomo 特殊出站。
const NON_PROXY_TYPES = new Set([
  "direct",
  "pass",
  "pass-rule",
  "reject",
  "reject-drop",
  "compatible",
  "rematch",
]);

function main(config, profileName) {
  configureDnsPolicy(config);
  const validProxies = getValidProxies(config);
  // 先插入 Mekari VPN，再插入 AI，保证策略组顶部顺序为 AI 在前、Mekari 紧随其后。
  configureMekariProxyGroups(config, validProxies);
  configureAiProxyGroups(config, validProxies);
  // 依次前插，保留 Mekari 和 AI 的专用出口保护，再匹配聊天流量。
  configureChatDirectRules(config);
  configureAiRules(config);
  configureMekariRules(config);
  return config;
}

function configureChatDirectRules(config) {
  // macOS 按应用包覆盖主进程和嵌套 Helper，Windows 按进程名匹配。
  // 同时处理未携带域名的 TCP / UDP 连接，例如语音、图片和文件传输。
  const directRules = new Set([
    "PROCESS-PATH-REGEX,/(WeChat|Weixin|微信|QQ|TIM|WeCom|WXWork|企业微信)\\.app/Contents/,DIRECT",
    "PROCESS-NAME-REGEX,(?i)^(WeChat|Weixin|WeChatAppEx|WeixinAppEx|WeChatPlayer|QQ|QQNT|QQAppEx|TIM|WXWork|WeCom)\\.exe$,DIRECT",
    "DOMAIN-SUFFIX,qq.com,DIRECT",
    "DOMAIN-SUFFIX,wechat.com,DIRECT",
    "DOMAIN-SUFFIX,weixin.com,DIRECT",
    "DOMAIN-SUFFIX,wechatapp.com,DIRECT",
    "DOMAIN-SUFFIX,servicewechat.com,DIRECT",
    "DOMAIN-SUFFIX,weixinbridge.com,DIRECT",
    "DOMAIN-SUFFIX,qpic.cn,DIRECT",
    "DOMAIN-SUFFIX,qlogo.cn,DIRECT",
    "DOMAIN-SUFFIX,gtimg.cn,DIRECT",
    "DOMAIN-SUFFIX,gtimg.com,DIRECT",
  ]);
  config.rules = [
    ...directRules,
    ...(config.rules || []).filter((rule) => !directRules.has(rule)),
  ];
}

// 1. 判断是否为机场提示、公告、测试等无效节点
function isInvalidProxy(name) {
  if (!name) return true;
  return /(请|提示|失效|复制|导入|官网|网站|过期|到期|剩余|流量|订阅|套餐|通知|公告|维护|重置|群|返利|防失联|教程|客户端|只显示|0\.1x)/i.test(
    name,
  );
}

function getValidProxies(config) {
  return (config.proxies || [])
    .filter(
      (proxy) =>
        !NON_PROXY_TYPES.has(proxy.type?.toLowerCase()) &&
        !NON_PROXY_TYPES.has(proxy.name?.toLowerCase()),
    )
    .map((p) => p.name)
    .filter((name) => !isInvalidProxy(name));
}

function isMekariAllowedRegion(name) {
  return (
    /(日本|东京|大阪|埼玉|Tokyo|Osaka|Japan|🇯🇵|新加坡|狮城|Singapore|🇸🇬)/i.test(
      name,
    ) || /(?:^|[^A-Za-z])(?:JP|SG)(?=$|[^A-Za-z])/i.test(name)
  );
}

// 排除已知被 Mekari WAF / GeoIP 拦截的特定节点（仅影响 Mekari 池，不影响 AI 池）。
function isMekariExcludedProxy(name) {
  return /东京\s*3/i.test(name);
}

function prependFailClosedRules(config, rules, groupName) {
  if (!config.rules) {
    config.rules = [];
  }

  // Mihomo 会跳过不支持 UDP 的出站。同一条匹配条件紧跟 REJECT，截住继续往下的流量。
  const rulePairs = rules.map((rule) => {
    if (!rule.endsWith(`,${groupName}`)) {
      throw new Error(`Rule does not target group "${groupName}": ${rule}`);
    }
    return [rule, `${rule.slice(0, -groupName.length)}REJECT`];
  });
  const rejectRules = new Set(rulePairs.map(([, rejectRule]) => rejectRule));
  config.rules = config.rules.filter(
    (rule) => !rule.includes(`,${groupName}`) && !rejectRules.has(rule),
  );
  config.rules.unshift(...rulePairs.flat());
}

function configureDnsPolicy(config) {
  const dns = config.dns;
  if (!Array.isArray(dns?.nameserver) || !dns.nameserver.length) return;

  // Merge 会整体替换 nameserver-policy，故在这里仅更新国内域名这一项。
  dns["nameserver-policy"] = {
    ...dns["nameserver-policy"],
    "geosite:cn": [...dns.nameserver],
  };
}

function configureMekariProxyGroups(config, allProxies) {
  const mekariProxies = allProxies.filter(
    (name) => isMekariAllowedRegion(name) && !isMekariExcludedProxy(name),
  );

  // url-test 无可用候选时选列表首项。REJECT 测速失败，正常节点测速成功后会胜出。
  const mekariAuto = {
    name: MEKARI_AUTO_GROUP,
    type: "url-test",
    url: "https://www.gstatic.com/generate_204",
    interval: 300,
    tolerance: 50,
    lazy: false,
    "empty-fallback": "REJECT",
    proxies: ["REJECT", ...mekariProxies],
  };

  // 默认自动优选日本/新加坡节点，也可手动固定单个节点配合运维白名单。
  const mekariSelect = {
    name: MEKARI_GROUP,
    type: "select",
    proxies: [MEKARI_AUTO_GROUP, ...mekariProxies, "REJECT"],
  };

  if (!config["proxy-groups"]) {
    config["proxy-groups"] = [];
  }

  config["proxy-groups"] = config["proxy-groups"].filter(
    (g) => g.name !== MEKARI_GROUP && g.name !== MEKARI_AUTO_GROUP,
  );

  config["proxy-groups"].unshift(mekariAuto);
  config["proxy-groups"].unshift(mekariSelect);
}

function configureMekariRules(config) {
  const mekariRules = [
    `DOMAIN-SUFFIX,desty.chat,${MEKARI_GROUP}`,
    `DOMAIN-SUFFIX,desty.app,${MEKARI_GROUP}`,
    `DOMAIN-SUFFIX,desty.market,${MEKARI_GROUP}`,
    `DOMAIN-SUFFIX,desty.one,${MEKARI_GROUP}`,
    `DOMAIN-SUFFIX,talenta.co,${MEKARI_GROUP}`,
    `DOMAIN-SUFFIX,mekari.com,${MEKARI_GROUP}`,
  ];
  prependFailClosedRules(config, mekariRules, MEKARI_GROUP);
}

function configureAiProxyGroups(config, allProxies) {
  // 2. 判断受限及容易报 403 / Location unsupported 的区域
  function isRestrictedOrProblematic(name) {
    // 香港 (Hong Kong)、澳门 (Macau) - 官方不支持
    if (/(香港|HK|Hong\s*Kong|🇭🇰|澳门|MO|Macau|Macao|🇲🇴)/i.test(name))
      return true;
    // 台湾 (Taiwan) & 新加坡 (Singapore) - 反重力(Antigravity)与Gemini API常报未支持地区/403
    if (
      /(台湾|TW|Tai\s*wan|🇹🇼|台北|新竹|新加坡|SG|Singapore|🇸🇬|狮城)/i.test(name)
    )
      return true;
    // 俄罗斯、白俄罗斯 (受制裁地区)
    if (/(俄罗斯|俄国|RU|Russia|🇷🇺|白俄罗斯|BY|Belarus|🇧🇾)/i.test(name))
      return true;
    // 伊朗、朝鲜、古巴、叙利亚、委内瑞拉、缅甸 (受国际禁运与制裁地区)
    if (
      /(伊朗|IR|Iran|🇮🇷|朝鲜|北朝鲜|KP|North\s*Korea|🇰🇵|古巴|CU|Cuba|🇨🇺|叙利亚|SY|Syria|🇸🇾|委内瑞拉|VE|Venezuela|🇻🇪|缅甸|MM|Myanmar|🇲🇲)/i.test(
        name,
      )
    )
      return true;
    // 中国大陆/国内
    if (/(中国|国内|内地|China|CN)/i.test(name)) return true;

    return false;
  }

  // 3. 判断是否为 AI 最稳定的黄金地区（美、日、英、加、德等欧美日主流节点）
  function isPrimeAiRegion(name) {
    return /(日本|东京|大阪|JP|Japan|🇯🇵|美国|美|US|USA|United\s*States|🇺🇸|英国|伦敦|UK|GB|Great\s*Britain|🇬🇧|德国|DE|Germany|🇩🇪|加拿大|CA|Canada|🇨🇦|法国|FR|France|🇫🇷)/i.test(
      name,
    );
  }

  // 筛选出完全排除问题区域的节点
  const cleanProxies = allProxies.filter(
    (name) => !isRestrictedOrProblematic(name),
  );

  // 优选池：美/日/英/加/德等黄金节点
  const primeProxies = cleanProxies.filter((name) => isPrimeAiRegion(name));
  const autoProxies = primeProxies.length > 0 ? primeProxies : cleanProxies;

  // 4. 构建策略组
  // url-test 无可用候选时选列表首项。REJECT 测速失败，正常节点测速成功后会胜出。
  const aiAutoPrime = {
    name: AI_AUTO_GROUP,
    type: "url-test",
    url: "https://www.gstatic.com/generate_204",
    interval: 300,
    tolerance: 50,
    lazy: false,
    "empty-fallback": "REJECT",
    proxies: ["REJECT", ...autoProxies],
  };

  // (2) AI 主控策略组：默认使用黄金自动优选，同时提供所有干净节点供随时手动切换
  const aiSelectGroup = {
    name: AI_GROUP,
    type: "select",
    proxies: [
      AI_AUTO_GROUP,
      ...autoProxies,
      ...cleanProxies.filter((p) => !autoProxies.includes(p)),
      "REJECT",
    ],
  };

  if (!config["proxy-groups"]) {
    config["proxy-groups"] = [];
  }

  // 移除旧策略组避免重复
  config["proxy-groups"] = config["proxy-groups"].filter(
    (g) =>
      g.name !== AI_GROUP &&
      g.name !== "🤖 AI-自动优选(非HK)" &&
      g.name !== "🤖 AI-自动优选(支持地区)" &&
      g.name !== AI_AUTO_GROUP,
  );

  // 插入到最顶端
  config["proxy-groups"].unshift(aiAutoPrime);
  config["proxy-groups"].unshift(aiSelectGroup);
}

function configureAiRules(config) {
  // 5. 注入 AI 分流规则（置顶优先命中）
  const aiRules = [
    // --- AI 核心依赖与安全验证（极重要：防止被识别为香港等非支持地区） ---
    // Cloudflare Turnstile 人机验证（ChatGPT / Claude / Perplexity 等每次访问均强制调用）
    "DOMAIN-SUFFIX,challenges.cloudflare.com,🤖 AI 平台",
    // Arkose Labs 行为验证（OpenAI 登录风控）
    "DOMAIN-SUFFIX,arkoselabs.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,client-api.arkoselabs.com,🤖 AI 平台",
    // Statsig 特性灰度与合规检查（OpenAI / Claude 使用）
    "DOMAIN-SUFFIX,statsigapi.net,🤖 AI 平台",
    "DOMAIN-SUFFIX,featuregates.org,🤖 AI 平台",

    // --- Google Gemini & AI Studio & Stitch & Antigravity (反重力) & DeepMind ---
    "DOMAIN-SUFFIX,gemini.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,gemini.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,gemini.gstatic.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,bard.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,aistudio.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,ai.studio,🤖 AI 平台",
    "DOMAIN-SUFFIX,makersuite.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,ai.google.dev,🤖 AI 平台",
    "DOMAIN-SUFFIX,generativeai.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,aistudio.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,generativelanguage.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,proactivebackend-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,alkalimakersuite-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,geller-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,robinfrontend-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,aisandbox-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,deepmind.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,deepmind.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,notebooklm.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,notebooklm.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,notebook.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,notebook.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,notebooklm-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,notebooklm.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,labstailwind.pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,labs.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,labs.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,jules.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,jules.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,jules.usercontent.goog,🤖 AI 平台",
    "DOMAIN-SUFFIX,flow.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,flow.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,opal.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,opal.google.com,🤖 AI 平台",
    "DOMAIN-KEYWORD,generativelanguage,🤖 AI 平台",
    "DOMAIN-KEYWORD,makersuite,🤖 AI 平台",
    "DOMAIN-KEYWORD,alkalimakersuite,🤖 AI 平台",
    "DOMAIN-KEYWORD,alkalicore,🤖 AI 平台",
    "DOMAIN-KEYWORD,geminiweb-pa,🤖 AI 平台",

    // --- Google Stitch (UI 设计与预览沙箱) ---
    "DOMAIN-SUFFIX,stitch.withgoogle.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,stitch.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,stitch-beta.withgoogle.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,stitch-beta.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,app-companion-430619.appspot.com,🤖 AI 平台",
    "DOMAIN-KEYWORD,app-companion-430619,🤖 AI 平台",
    "DOMAIN-SUFFIX,stitched.dev,🤖 AI 平台",
    "DOMAIN-SUFFIX,stitch.page,🤖 AI 平台",
    "DOMAIN-SUFFIX,stitch.dev,🤖 AI 平台",
    "DOMAIN-SUFFIX,csp.withgoogle.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,aida.googleapis.com,🤖 AI 平台",

    // --- Google Antigravity (反重力) & Gemini Code Assist ---
    "DOMAIN-SUFFIX,antigravity.google,🤖 AI 平台",
    "DOMAIN-SUFFIX,antigravity.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,antigravity-unleash.goog,🤖 AI 平台",
    "DOMAIN-SUFFIX,antigravity-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,antigravity.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,antigravity.static.usercontent.goog,🤖 AI 平台",
    "DOMAIN-KEYWORD,antigravity,🤖 AI 平台",
    "DOMAIN-SUFFIX,cloudaicompanion.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,cloudcode-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,daily-cloudcode-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,aicode.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,aicode.clients.google.com,🤖 AI 平台",

    // Google 账号会话与核心接口（解决 AI Studio / Stitch / Gemini 请求及 Google OAuth 登录回落到香港节点的问题）
    "DOMAIN-SUFFIX,accounts.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,accounts.youtube.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,myaccount.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,gds.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,consent.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,id.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,clients6.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,ogs.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,apis.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,content.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,www.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,oauth2.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,oauthaccountmanager.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,openidconnect.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,people-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,waa-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,waa-pa.clients.google.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,signaler-pa.googleapis.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,signaler-pa.apis-tpczero.goog,🤖 AI 平台",
    "DOMAIN-SUFFIX,content-push.googleapis.com,🤖 AI 平台",

    // --- OpenAI / ChatGPT ---
    "DOMAIN-SUFFIX,openai.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,chatgpt.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,oaistatic.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,oaiusercontent.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,sora.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,ai.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,livekit.cloud,🤖 AI 平台",
    "DOMAIN-SUFFIX,host.livekit.cloud,🤖 AI 平台",
    "DOMAIN-KEYWORD,openai,🤖 AI 平台",
    "DOMAIN-KEYWORD,chatgpt,🤖 AI 平台",

    // --- Anthropic / Claude ---
    "DOMAIN-SUFFIX,anthropic.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,claude.ai,🤖 AI 平台",
    "DOMAIN-SUFFIX,claudeusercontent.com,🤖 AI 平台",
    "DOMAIN-KEYWORD,anthropic,🤖 AI 平台",
    "DOMAIN-KEYWORD,claude,🤖 AI 平台",

    // --- 其它常用 AI 服务 (Perplexity, Copilot, Mistral 等) ---
    "DOMAIN-SUFFIX,perplexity.ai,🤖 AI 平台",
    "DOMAIN-SUFFIX,copilot.microsoft.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,mistral.ai,🤖 AI 平台",

    // --- Steam 社区 / 商店 / 登录（避免香港机场节点被 Steam GeoIP 误判为 CN 导致讨论区不可用；保留下载与结账直连） ---
    "DOMAIN-SUFFIX,steamcommunity.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,store.steampowered.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,api.steampowered.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,login.steampowered.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,help.steampowered.com,🤖 AI 平台",
    "DOMAIN-SUFFIX,steam-api.com,🤖 AI 平台",

    // --- Mihomo 核心 Geosite 全量规则 ---
    "GEOSITE,openai,🤖 AI 平台",
    "GEOSITE,anthropic,🤖 AI 平台",
    "GEOSITE,google-gemini,🤖 AI 平台",
  ];

  prependFailClosedRules(config, aiRules, AI_GROUP);
}
