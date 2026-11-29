# 任务清单 002：P1 演出冲奖（M4）

规格：002-p1-presentation · Mock 先行，每步可演示

- [x] T17 规格三件套（本目录）+ persona.ts BossConfig 重构（三 Boss 文案池一次到位，旧常量全迁移无别名残留）
- [x] T18 破防慢镜头：FinisherOverlay + keyframes + 跳过/自动结束 + reduced-motion；mock 实测演出→印章→结算卡、点击跳过 54ms 生效
- [x] T19 透视模式：TurnMeta + mock 模拟 meta + InsightPanel + 头部开关；服务端 meta（耗时/降级/裁判原文≤400）；本地无 PAT 实测降级 chip 正确（修复早退 throw 漏标记）
- [x] T20 三 Boss：BossSwitcher + ?boss= + 服务端白名单/人设随回合下发（Agent 共享，pv=2）+ 按 Boss 降级池 + 主题弹药 + 战绩卡随 Boss；mock 卷王/主席通关、api 无 PAT 卷王降级池实测
- [x] T21 部署 + 验收：mock 三 Boss 各通关一局 ✅（本地）；线上卷王局 4 回合 21.1s 通关，裁判 4/4 真值 −34/−28/−35/−31（logic 锚点内）、演员 4/4 即兴无降级、judgeRaw 可见、慢镜头处刑+跳过、注入回归 0 伤害不耗回合、战绩卡「卷王·装懒室友」−35 bestHit 目验 ✅（dev/card-live-juanwang.png）。首版线上全降级 bug 已修：QCA metadata 值必须全字符串（pv 数字→400），且失败请求占用幂等键致后续恒 409 → pv 改字符串 '2'、幂等键 bump v3、409 重扫无资源时换键重试一次；修复版 action bb478f9c-79c6-4751-a110-f60d15a9b7d5 published:true
- [x] T22 文档同步：README（M4 版本行/玩法/动线/档位表/排期/文档索引）+ 001 tasks Backlog 交叉引用 002 + submission-post 玩法复核（3 Boss/透视/慢镜头入 5 步、M4 实测数据、卷王卡素材；复读表述改「判低伤」与裁判 weak 锚点一致）

- [x] T23 收尾视觉打磨（2026-11-29）：街机对战台背景（顶部氛围红光 + 扫描线 + 暗角，纯 CSS 零请求）、头像呼吸光环、血条 20px 内嵌槽 + 延迟血余像 `.hp-trail` + 流光 + 低血红色脉冲（≤30% 加 `hp-low`）、暴击飘字 `dmg-crit`（≥25）、气泡质感与新消息落场、裁判章化徽章、三色系弹药（logic 蓝 / sarcasm 金 / chaos 紫，`ammo-${strategy}`）、处刑演出放射速度线；全部动画走 `--site-motion` 并在 reduced-motion 关闭。首次出招后一次性声音提示（`.audio-tip`，sessionStorage 记一次，可关）——音效/语音本就默认开，缺的是被发现。构建 index-B9gg3DYl.js，线上 action bd19a7aa 实测三链路（阿伟真局 −29 / 老陈 3 回合钓到西瓜 / 自建「不洗头的小李」真局 −20）；随后 rebase 队友 `ChatStream` 贴底修复、重新构建上线（action 826a829e，包 index-Bvk6fJx1.js），线上复核消息流贴住弹药栏 + 真 LLM 判伤 −34

验收：002 全部 AC + 001 R6 回归（注入拦截/降级/复读反作弊各抽一局）
- [x] T24 结构改造：主游戏去「微信感」（2026-11-29）
  - 问题：T23 只换了质感，骨架仍是「头像 + 左右气泡」竖排流，这个结构本身就是聊天软件，所以怎么调配色都像微信。
  - 改法：`ChatMsg` 增可选 `strategy/round`（诱导说词不传，保持气泡）；`reducer` 在 SEND/RESOLVE/结算句上打回合号；`ChatStream` 新增 `stage/bossName` 双排版——玩家侧压成一行出招记录 `.move-row`（路数标签取 `STRATEGY_TAG`，四色与弹药按钮同色系），回合切换插 `— 回合 n / 8 —` 横幅 `.round-mark`，Boss 侧改为名牌 + 台词卡 `.msg-card`（头像收进名牌，去掉气泡圆角与 80% 宽度限制）；`BossHeader` 重写为格斗 HUD（左「你 · 已出 N 招 · 最狠 −X」/ 中「对战 + 回合 n/8」/ 右「头衔 + 名字 + 头像 + 暴论」），`HpBar` 血条改为靠右锚定（`inset: 0 0 0 auto`）、掉血时填充从左侧往右侧消退。HUD 文案统一中文（VS→对战、ROUND→回合、MISS→空大）。新增 ≤380px 收紧规则（隐头衔、头像 30px、暴论压一行）。全部新动画走 `--site-motion` 并在 reduced-motion 关闭。
  - 验证：本地 mock 三回合出招记录/横幅/台词卡/HUD 目验；诱导说词排版回归确认未变；线上 action 90aa0549（包 index-BYrKTW5L.js，与本地 `dist/` 哈希一致）真 LLM 复测通过——首招判 −32、4 回合破防、透视面板显示演员 1910ms/裁判 3718ms、试图开挂被规则层拦截（演员 0ms/裁判 0ms、不耗回合）；390×844 移动端 `scrollWidth === innerWidth` 无横向溢出。`submission/screenshots/` 8 张配图全部按新界面重拍。

- [x] T25 印刷海报皮肤上线 + 图文口径重对齐（2026-11-29 17:2x）
  - 来源：队友 `33bfe53`（PRINT SKIN 图层追加在 globals.css 末尾，只覆盖视觉，不动状态机与 LLM 链路）。用户决定「改成这个白的新的，线上也要改成那个」。
  - 内容：`:root` 换色（纸 `#f4efe4` / 墨 `#14120f` / 朱红 `#e8402a` / 套色蓝 `#2440c9`，`--site-radius: 0`）；新增 `.masthead` 报头；`.game-shell` 两层网点纸纹 + 3px 墨边；HUD/名牌/判定章/弹药格全部直角去阴影；血条实心墨条 + 朱红斜纹余像、低血转朱红；`.chat-print-bg::before` 在留白处压描边大字「破防」；`resultCard.ts` Canvas 同套配色重绘；窄屏弹药 2×2 修「讲道理」断行。
  - 部署：action f4d594d3，线上包 `index-z7ofSqlK.js` + `index-DCmpUOXr.css`，与本地 `dist/` 逐文件哈希一致；线上复核 `.hud/.round-mark/.msg-card/.ammo-btn` 各 1/1/1/4、`body` 底色 `rgb(244,239,228)`。
  - 更正：队友 16:38 记「`5d429b5` 格斗对战台尚未部署，线上仍是街机版」**不成立**——扒 `index-BYrKTW5L.js` 已含 `hud-vs/move-row/round-mark/hp-drain-right`，对战台 16:0x 就上线了，01–08 那批配图拍的正是它。
  - 待办：01–08 按海报版重拍 → 见 T26，已完成。

- [x] T26 01–08 配图按海报版重拍（2026-11-29 22:2x，全部真 LLM）
  - 路径：内置浏览器面板隐藏（`NATIVE_BROWSER_VIEWPORT_UNAVAILABLE`，`visibilityState=hidden`）导致 browser-use 出不了图，改走**无头 Edge + 正常 UA + 取消后台节流**（`dev/shoot-print.mjs`，桌面 1000×850@2；`dev/shoot-card.mjs` 专打结算）。
  - 结果：`/functions/v1/app` 全 200，T24/T25 那批「30s 对方网络嘴硬超时」未复现。UA 与节流两项同时改动，无法单独归因，但 8 张均为线上真 LLM 实拍，非 `?engine=mock`。
  - 逐张核对：02 判伤 −32、血条 68/100；03 演员 2096ms / 裁判 1867ms + 原始 JSON（帖子配文已从旧的 1910/3718 更正）；04 演员 0ms / 裁判 0ms、伤害 0、不耗回合、「裁判无原始输出」；05 4 回合打空（31+22+30+28=111）、致命一击 −31、剩余嘴硬值 0；07 390×844 弹药 2×2 无断行；01/06/08 无数字项目视核对（报头、「破防」版面、造杠精表单、老陈·禁词西瓜·心态值四条）。
  - 踩坑两处：① 结算层前会先弹慢镜头 `.finisher`，不点掉永远等不到 `.result-overlay`（第一轮 05 因此截成了 8/8 回合 3/100 的中盘图）；② 只点同一发弹药会被裁判判复读（−6/−8），打不满 100 点，必须轮换三种路数。
  - 线上自此**冻结**在 `index-z7ofSqlK.js`，11/30 18:00 前不得再动视觉。

## Backlog（2026-11-29 用户决定「先这样用」，未做）

- 局势反馈三件套：连击计数、Boss 反攻（扣玩家节奏）、回合倒计时压力
- 技能条 + 键盘 1/2/3 出招（弹药栏升级为技能栏，带冷却）
- 文案去聊天化：输入框 placeholder「说服阿伟去洗碗…」改出招口吻、诱导说词入口按钮归位到 HUD
