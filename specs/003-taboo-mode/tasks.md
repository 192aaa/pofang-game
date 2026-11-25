# 任务清单 003：诱导说词

## 首版（已完成）

- [x] T1 服务端 `functions/taboo.ts`：3 守词人配置 + 规则层（玩家含禁词秒判负）+ 注入层 + 流式回复 + 禁词判定
- [x] T2 客户端 `src/taboo/`：TabooApp + mock/api 引擎 + personas（展示/引流）+ 战绩卡 `tabooCard.ts`
- [x] T3 路由：`handler.ts` `mode==='taboo'` 分流；入口 `?mode=taboo`、`?boss=` 选守词人
- [x] T4 主游戏结算页引流链接「🎣 换个玩法：诱导 TA 说漏嘴」

## 上线与验收（2026-11-20）

- [x] T5 随 P2/语音一起发布上线（action 373cf363），主玩法/诱导说词/造杠精三链路真实 AI 线上验证通过
- [x] T6 线上实测老陈：真实即兴回复、演员/裁判耗时正常、无降级

## 缺陷修复（2026-11-20，同日）

- [x] **BUG-1 降级必输死局**：预览面板（无 PAT）每回合走降级池，池全为安全句、永不含禁词 → 诱导说词数学上赢不了。
  - 修复：每个 Guard 加 `leaks` 漏嘴台词，降级按 40% 概率混入（`functions/taboo.ts` runPipeline catch）。
  - 验证：本地无 PAT 打 8 回合，`hit=true` 3 次（「你要问夏天吃什么？西瓜……」等）。上线 action 92ebf43d。
- [x] **BUG-2 守词人串人格**：三守词人共用 `role='taboo'` 一个 Agent，system 固化首个创建者（老陈）人设与禁词 → 小鹿/老K 说成保安腔、守错词、赢不了。
  - 根因：`ensureAgent` 的 system 仅首次创建写入，之后按 role 复用；守词人人设在 system 而非每回合 user message。
  - 修复：`ensureAgent(\`taboo-${guard.id}\`, guard.system)`，一人一个 Agent。
  - 验证：上线 action 5ffca250；线上实测小鹿回复「我这边也热化啦，刚从图书馆出来…学长你吃饭了没呀？」学妹腔正确、不再串老陈。

## 验收结论

- R1/R2/R3/R4/R5 通过：三守词人独立人设、各守各禁词；降级/超时仍可赢；玩家含禁词秒判负；注入被拒。
- 待办（用户侧）：备选作品帖五要素 + 截图 + 实名/大学生认证。
