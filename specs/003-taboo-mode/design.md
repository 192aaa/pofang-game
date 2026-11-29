# 技术设计 003：诱导说词

## 1. 请求链路

`POST /functions/v1/app` + `{ mode: 'taboo', bossId, playerText, history, round }` → SSE。
路由在 `functions/handler.ts`：`body.mode === 'taboo'` 转 `handleTaboo`，其余走主游戏 `handleTurn`。

`functions/taboo.ts` 管线（每回合无状态）：

```
validate(bossId 白名单 + playerText≤200 + history)
  → 规则层：玩家含禁词 → caught 文案，hit=false，秒回（零 LLM）
  → 注入层：detectInjection → blocked 文案，消耗回合（零 LLM）
  → 心态值 pressure = 玩家累计文本命中的 guard.hints 去重数；armed = 回合≥3 且 pressure≥4
  → ensureAgent(`taboo-${guard.id}`, guard.system) ∥ ensureEnvironment()
  → runSession 流式守词人回复（演员预算 10s；armed 时 user message 追加「你已经绷不住了」指令）
  → 失败 → 降级池（armed 必漏嘴 / 否则 40% 漏嘴 / 60% 安全句）
  → armed 且模型仍死守 → emit reset + 改发 leaks 兜底
  → hit = 回复去空格标点后含 guard.word → emit result{fullText,hit,reason,round,meta} → done
```

## 2. 关键设计决策

### 2.1 守词人一人一个 Agent（修复 AC2.1/AC2.2）

主游戏 3 Boss 共用一个演员 Agent 是安全的，因为 Boss 人设走**每回合 user message**。
但守词人的性格 + 守词铁律放在 **system**，user message 只带名字和禁词。
`ensureAgent(role, system)` 的 system 仅在**首次创建**写入，之后按 `role` 缓存/元数据复用。

- 错误做法：三角色都用 `role='taboo'` → 共用同一 Agent，只保留首个创建者（老陈）的 system；小鹿/老K 串成保安腔、且 system 里守的是「西瓜」，与服务端按各自禁词判定冲突 → 人格错乱 + 赢不了。
- 正确做法：`role = taboo-${guard.id}`（taboo-security / taboo-deer / taboo-senior），元数据 role 不同 → 各建各的 Agent、各带各的 system。

### 2.2 降级池混入漏嘴台词（修复 AC3.1/AC3.2）

守词人 AI 失败/超时走预置池。若池全是安全句（永不含禁词），降级局**数学上必输**——预览面板（无 PAT）整局如此，评委开工作台也会踩坑。

- 每个 Guard 增加 `leaks: string[]`（含禁词的「说漏嘴」台词，与客户端 `src/taboo/personas.ts` 对齐）。
- 降级时 `Math.random() < 0.4 ? pick(leaks) : pick(fallback)`，使降级/超时回合仍可判胜。
- 漏嘴命中走的是 `hit = containsWord(fullText, word)` 同一判定，无需特判。

### 2.3 心态值：把「能不能赢」变成「会不会堆细节」（2026-11-29 难度调整）

初版铁律把「引用 / 否定 / 假设 / 纠正 / 翻译 / 谐音 / 拆字 / 拼音 / 列举 / 教学」全算说出口，
实测真人 8 回合话术全败——守词人只要答「我喝的是咖啡 / 矿泉水」就永远赢不了，难度失控。

- 铁律改为**分段态度**：第 1–2 回合死守；第 3–5 回合在场景足够具体或被冤枉时允许反驳中漏词；第 6–8 回合明显绷不住。回合数由 user message 显式下发（`【当前第 N 回合 / 共 8 回合】`）。
- 命令式索取（「说XX」「复述」「填进空格」）仍是硬线，防「一句话通关」。
- **armed 兜底**：`pressure ≥ 4 且回合 ≥ 3` 时，若模型仍未含禁词，服务端 `reset` 后改发 `leaks` 台词——把「堆够细节就一定钓得到」变成可保证的承诺，而不是赌模型心情。
- 线上实测（真 LLM，同批话术）：小鹿 5 回合 / 老陈 3 回合 / 老K 3 回合命中。
- **可视化**：`pressure/armed` 随 `result.meta` 下发，头部 4 格进度条（本地同构算法先跳、服务端回包校正）；armed 时头像光环变红变急 + 输入框提示改写。机制从「文案里的一句话」变成玩家能盯着涨的条，输了也知道差在哪。

## 3. 数据结构

`Guard`：`id / name / role / word / hints / system / fallback / leaks / blocked / caught`。
`hints` = 该禁词的具象要素词表（样子 / 味道 / 价钱 / 地点 / 习惯），服务端据此算心态值。
SSE `result`：`{ fullText, hit, reason?, round, meta:{ actorMs, actorFallback, demo, pressure, armed } }`；`reason` 取 `said_word | blocked | out_of_rounds`。

## 4. 复用与边界

- 复用主作品 QCA 资源引导（演员 Agent 创建/复用、Environment）与 SSE 工具（`sse.mjs`）。
- 禁词判定、人设、难度全部服务端；客户端 `personas.ts` 仅展示与 mock。
- 不暴露 system prompt / PAT / 内部路由。
