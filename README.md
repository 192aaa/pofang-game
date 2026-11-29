# 破防吧！同学

和 AI 嘴硬室友对线，用语言把 TA 的「嘴硬值」打到 0——**现实吵不赢，游戏里吵赢**。
宿舍嘴硬室友人人遇到过。打开即玩、零注册、零教程，90 秒内通关第一局。

- 在线体验：https://pofang-game-hf2x9frsjfn.qoder.zone （真 LLM 双引擎对战，`?engine=mock` 切演示引擎）
- 代码仓库：https://github.com/192aaa/pofang-game
- 赛道：2026 Qoder 高校创造力大赛 · LifeHack 生活娱乐
- 状态：P0 + P1 + P2 + 姊妹玩法全部已上线，线上真 LLM 通关验证、真人试玩与作品帖完成

## 玩法

- 3 位校园 Boss 可切换（`?boss=` 直达）：阿伟·洗碗拖延室友 / 卷王·装懒室友 / 主席·画饼学长，开场各甩一句暴论
- 打字（≤200 字）或点快捷弹药出招：**讲道理 / 阴阳回去 / 胡搅蛮缠**
- 室友流式回怼，裁判 LLM 当场判伤害（如 −35「命中逻辑漏洞」）+ 血条扣减；HP 100、最多 8 回合，3–4 发有效攻击即破防
- 致命一击触发**破防慢镜头**处刑演出（任意键跳过）+ **TTS 语音认输**（可开关）
- 👁 **透视模式**：每回合亮出演员/裁判耗时、降级标记与裁判原始 JSON——伤害不是随机数
- 💉 **试图开挂**：演示反提示词注入，拦截后反嘲讽、0 伤害、不耗回合
- 胜负均生成 Canvas 战绩卡（下载 / 系统分享 / 长按存相册）；UGC 造杠精 + 挑战链接 + 守擂排行榜
- 🎣 **诱导说词**（`?mode=taboo`，首页常驻入口）：姊妹玩法，8 回合内不直说也要钓出 AI 守着的禁词；头部 4 格**心态值**进度条告诉你还差几步，满了 TA 就亲口认了

## 评委三分钟动线（最高设计原则）

一切亮点前置，不指望评委打字、通关或探索：

| 时间 | 评委经历 | 暴露的亮点 |
|---|---|---|
| 0–10s | 打开即见暴论 + 血条，零注册 | 校园共鸣、零门槛 |
| 10–60s | 弹药一键出招，伤害 + 判定理由弹出 | 裁判 LLM 可见；「试图开挂」喂反作弊高光 |
| 60–100s | 首关 90 秒内必可破防 | 打击感、破防慢镜头 + 认输语音 |
| 100–180s | 战绩卡 + 3 Boss + 透视模式 + 造杠精 | 传播产物；双 LLM 幕后判定可视化 |

## 技术架构

```
前端 SPA（React + TS + Vite + Tailwind，Qoder Sites 静态托管）
  状态机 useReducer · 打字机流式 · 血条动画 · Canvas 战绩卡
  EngineAdapter：MockEngine ⇄ ApiEngine 同构接口，即插即换
        │ POST /functions/v1/app（SSE）
Qoder Sites 云函数（无状态）
  注入检测(规则) → 演员 LLM(流式回怼) ∥ 裁判 LLM(JSON 判伤) 并行 → 结算
  LLM 走 Qoder 内置 QCA（免自备 Key）；超时/坏 JSON 走预置文案兜底
```

核心思路：**先可玩，再聪明。** Mock 引擎先跑通全部循环，真 LLM 走同一接口即插即换。

| 设计 | 一句话理由 |
|---|---|
| 双 LLM 分工：演员只嘴硬，裁判只打分 | 防止演着演着认输；认输只由状态机触发 |
| 难度校准写进裁判 Prompt（锚点区间，均值 30±5） | 爽快感是设计出来的，不是碰运气 |
| 全链路降级：超时/坏 JSON → 预置回复池 + 固定伤害表 | 任何 AI 故障不白屏，路演永不翻车 |
| 反注入做成玩法：规则层 + 裁判双保险 | 评委一键就能看到，而不是写在文档里 |
| 服务端无状态、伤害只由服务端算 | 免数据库；改历史也刷不了分（排行榜安全前提） |
| Boss 全部走单配置表（`persona.ts`） | 加一个 Boss = 加一份配置，不改引擎 |

## 交付与验收

| 档 | 内容 | 状态 |
|---|---|---|
| P0 保底 | 1 Boss + 双 LLM + 血条 + 弹药 + 战绩卡 | ✅ 11/18 线上验收 |
| P1 冲奖 | 破防慢镜头 + 透视 + 3 Boss + 反作弊嘲讽 + TTS/音效 | ✅ 已上线，线上真 LLM 通关 |
| P2 裂变 | UGC 造杠精 + 挑战链接 + 守擂排行榜 | ✅ 已上线（战绩内嵌链接，无需数据库） |
| 姊妹篇 | 诱导说词 `?mode=taboo` | ✅ 已上线（规格见 [specs/003](specs/003-taboo-mode/tasks.md)） |

已砍：每日论题、5 Boss、账号、社区、历史记录。提交项（作品帖五要素 / 开发截图留档 / 实名 + 大学生认证 / 学生权益）已全部完成。

## 本地运行

Node `^22.13.0 || >=24.0.0`

```sh
npm ci
npm run dev          # 前端预览（Vite 自动代理云函数）
npm run build        # 类型检查 + 构建，产物 dist/
npm run dev:function # 云函数本地调试（Deno，另开终端）
```

本地无 QODER_PAT 时自动走降级池，可照常调试前端。部署走 Qoder Sites：`dist/` + `functions/`。

## 文档索引

- **001 主作品**：[requirements](specs/001-pofang-demo/requirements.md) · [design](specs/001-pofang-demo/design.md)（状态机 / 接口契约 / LLM Prompt / 降级）· [tasks](specs/001-pofang-demo/tasks.md) · [playtest](specs/001-pofang-demo/playtest.md) · [submission-post](specs/001-pofang-demo/submission-post.md)
- **002 P1 演出**：[requirements](specs/002-p1-presentation/requirements.md) · [tasks](specs/002-p1-presentation/tasks.md)（含线上验收记录）
- **003 诱导说词**：[requirements](specs/003-taboo-mode/requirements.md) · [design](specs/003-taboo-mode/design.md) · [tasks](specs/003-taboo-mode/tasks.md)（含两个上线修复）

基于 Qoder Sites React starter，模板来源见 [PROVENANCE.md](PROVENANCE.md)。
