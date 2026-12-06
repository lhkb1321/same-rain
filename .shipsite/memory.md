# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-06 · Maker chose build: Five blocking findings, all of them the built pages missing what the frozen plan (tool-specs.json) already declares — no plan, copy or design change: 1) On / th — why: The plan is not wrong and the words are not wrong: tool-specs.json declares four tools (heartnote-rewrite, situation-match, imagery-card, contact-message) and the frozen identity forbids added facts. All five blockers are the built code fai (from run_401df74b-987-infra-qa)
- 2026-12-06 · 首屏只能是：一个输入框、一个「不知道说什么？看一个例子」、一个主按钮；情绪命名/改写句/色调·走向·密度/画进卡片/第二个对照表单全部藏在默认收起的「更多设置」里。已验证 ver_401df74b-987 保持这个状态，任何改动不得把折叠打开。 — why: beat-T1 的失分点（首屏 4 按钮 5 输入框），已由 draw 决定并由 build 落实；这一状态是站长要的工具形态，回退会立刻再失分。 (from run_401df74b-987-infra-qa)
- 2026-12-06 · 首屏的签名是「窗就是卡」：左栏输入，右栏一块 480×600 的雨夜窗照片，出结果后同一块取景框原地换成访客自己的竖幅卡（情绪命名 96px 压在卡顶）。不要把它改回「上面英雄图、下面工具」。 — why: 这是本站唯一不能换掉的东西：它把站名（Same Rain）和产品输出（一张卡）压成一个动作，也决定了分栏、结果出现的位置与卡片的竖幅比例；换掉就变成任何生成类工具都有的布局。 (from run_6e6d0fc0-489-design)

## Open issues
- 2026-12-06 · 竞品对照 T5／D18 的「已下载 MB＋时间估计＋可取消」等待面板在现实里不成立：回应是设备上约一秒算出来的，页面文案也已经写「不用装 App 或先下模型」。不要为了对上行而造一个假下载进度；等待态就是按钮位置上一行「正在本机读这句心事…」。若站长真想要下载进度，那要重新决定计划（write_prd），不能在代码里编。 — why: PRD 2.5 与 D18 假定要先下载 300–500MB 模型、等 5–20 秒；实际版本没有下载，伪造进度会直接毁掉站点的诚实性（copy 已按「不用等下载」交付）。 (from run_dfb7da98-e44-infra-qa)
- 2026-12-06 · 改写句是由固定模板拼的，会顺手加色彩与安慰（「空得太久」「不是多想」「深夜」／"late at night"、"empty too long"）——这正是本站身份禁止的事：只能引用访客自己写下的词，加中性连接词，不加事实、不给安慰。任何一次改动后都要用四条样例句重跑一遍验证。 — why: D01/beat-T2 的失分点：改写同时是匹配依据和卡片上的那句话，加了原文没有的事实就等于换了一种处境去匹配，承诺直接落空。 (from run_dfb7da98-e44-infra-qa)

## Lessons
- 2026-12-06 · 平台靠标记找界面：工具结果区要带 data-capability="situation-match" / "imagery-card"，每个表单真正的提交按钮要带 data-jtbd-action。只在页面上"能用"不够——缺了这两个标记，QA 会报 tool-spec-unmounted 与 jtbd-e2e action=missing，哪怕人手动填得了、点得动。 — why: route-6/route-7 与 tool-spec-unmounted 两项阻塞的根因：表单与结果区都工作，但平台样例按 data-jtbd-action / data-capability 找控件与 surface；控件 id（topic/message/reply）同理按规格找。 (from run_401df74b-987-infra-qa)
- 2026-12-06 · The terminal's git has no GitHub credential (osxkeychain finds none); pushes over HTTPS fail with "could not read Username". Commit to the shipsite/ branch over SSH instead: git config --local url."git@github.com:".inste — why: Two build checks failed only because the push to shipsite/run_401df74b-987 was refused for a missing HTTPS credential although the tree itself had passed the full check. (from run_401df74b-987)
