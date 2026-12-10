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
- 2026-12-07 · 「窗就是卡」在手机上必须换位：结果态把右栏那块 4:5 的窗移到工具卡上方并缩到 230px 宽，输入框收缩成一行原文，这样「下载 PNG」才落在 844 高度以内。 — why: 本轮 draft-render 390 result 态实测「下载 PNG」在 1204px 处（第一屏之外），是阻断项；桌面两栏原样叠到手机上就会掉出第一屏。 (from run_b91b7924-324-design)
- 2026-12-07 · 首版没有任何结账入口：定价页不写价格、不出现购买按钮，深度版三张卡里的一张标「未开售」，未成年人的单次/单日上限与购买前年龄确认只写成将来生效的规则（/pricing/ plans 与 comparison 两节）。 — why: 站长 2026-12-07：上一版被合规 risk-2 拦在发布前，就是因为一个买不到的档位写成了可直接购买的方案；不放价格与购买入口，risk-2 的场景在首版不会发生。 (from run_b91b7924-324-design)
- 2026-12-06 · Maker chose build: The rewrite on / (result text and the 720×1280 card) must be extractive: it may only output (a) verbatim spans of the visitor's own input, re-joined at most wit — why: The plan, the identity and the copy are all right: tool-specs.json (heartnote-rewrite, output "不增添输入里没有的人、地点或情节") and done-criteria D01 forbid exactly what QA found, and QA's own verdict says the rest of the flow runs. The defect is in the (from run_5834cede-77f-infra-qa)
- 2026-12-06 · 首屏只能是：一个输入框、一个「不知道说什么？看一个例子」、一个主按钮；情绪命名/改写句/色调·走向·密度/画进卡片/第二个对照表单全部藏在默认收起的「更多设置」里。已验证 ver_401df74b-987 保持这个状态，任何改动不得把折叠打开。 — why: beat-T1 的失分点（首屏 4 按钮 5 输入框），已由 draw 决定并由 build 落实；这一状态是站长要的工具形态，回退会立刻再失分。 (from run_401df74b-987-infra-qa)
- 2026-12-06 · 首屏的签名是「窗就是卡」：左栏输入，右栏一块 480×600 的雨夜窗照片，出结果后同一块取景框原地换成访客自己的竖幅卡（情绪命名 96px 压在卡顶）。不要把它改回「上面英雄图、下面工具」。 — why: 这是本站唯一不能换掉的东西：它把站名（Same Rain）和产品输出（一张卡）压成一个动作，也决定了分栏、结果出现的位置与卡片的竖幅比例；换掉就变成任何生成类工具都有的布局。 (from run_6e6d0fc0-489-design)

## Open issues
- 2026-12-07 · When run_build_check reports "could not read Username for 'https://github.com'" on the push, the site is fine: the branch already carries the tree. Push it yourself over SSH (the key in ~/.ssh authenticates): GIT_SSH_COM — why: This check failed only on the push, not on the site: the shipsite-check full pass was already verdict for the version, and the remote branch tip 70d0736 was byte-identical to the checked tree except .shipsite/memory.md. (from run_b07ee427-03c)
- 2026-12-07 · run_build_check's own push fails on this runner: it runs `git push` by bare name from the link's bin dir, whose PATH resolves to git 2.15 (/usr/local/bin/git) that ignores the GIT_CONFIG_* extraheader auth, so every chec — why: Nine build checks failed only on the push, not on the site; a shim was placed in the link's bin dir but the check re-resolves PATH itself. (from run_b07ee427-03c)
- 2026-12-06 · QA keeps finding [tool.heartnote-rewrite.fabricates]: qa-agent:/: The rewrite adds facts and reassurance the visitor never wrote. Input "I worked late again and came home to an empty flat" came back as "pushing the door  — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_5834cede-77f-infra-qa)
- 2026-12-06 · 竞品对照 T5／D18 的「已下载 MB＋时间估计＋可取消」等待面板在现实里不成立：回应是设备上约一秒算出来的，页面文案也已经写「不用装 App 或先下模型」。不要为了对上行而造一个假下载进度；等待态就是按钮位置上一行「正在本机读这句心事…」。若站长真想要下载进度，那要重新决定计划（write_prd），不能在代码里编。 — why: PRD 2.5 与 D18 假定要先下载 300–500MB 模型、等 5–20 秒；实际版本没有下载，伪造进度会直接毁掉站点的诚实性（copy 已按「不用等下载」交付）。 (from run_dfb7da98-e44-infra-qa)

## Lessons
- 2026-12-10 · D1 migrations were never applied to same-rain-preview/production before this run (d1_migrations list was empty while a few tables existed from ad-hoc SQL). 0001_init.sql now applied to preview and 0002_site_events.sql (s — why: Finding 2/3 (contact message and events not stored) were caused by missing tables/DB writes, not by routing: handleApi is dispatched before assets in worker.mjs. (from run_dd7f73c0-5f6)
- 2026-12-07 · Each tool capability surface must exist exactly once: heartnote-response lives only on the HomePage wrapper, heartnote-matches and heartnote-image on containers inside HeartnoteTool rendered from idle. Moving a marker be — why: Six build-check rounds in this run went to alternating between duplicate-surface and unmounted-surface errors because the markers were moved instead of each surface being given one home. (from run_bba43af5-cf8)
- 2026-12-07 · 本站的字体是标题站酷小薇（ZCOOL XiaoWei，单字重，不合成加粗、不加字距）+ 正文 Noto Sans SC；底色 #0D1A1C、面板 #14282B、暖黄 #E7B366 只给主按钮与情绪词。不要再换回 Noto Serif SC。 — why: Noto Serif SC 已被多个工作区的站点用旧（跨站撞脸），而单字重宋体在 46px 上靠字形撑气势、细而不弱，正好配这座雨夜窗的工具。 (from run_b91b7924-324-design)
- 2026-12-06 · Rewrite on / is extractive and guarded by scripts/fabrication-check.mts in postbuild; never reintroduce a template sentence (JOIN connectives only). — why: tool.heartnote-rewrite.fabricates recurred three rounds; the guard fails the build if any character of a rewrite is absent from the visitor's input (QA's two failing inputs plus the tool's four EXAMPLE sentences included). (from run_37d223f4-785)
- 2026-12-06 · 改写那一步必须是抽取式的：只输出访客原句里的片段（引用或中性连接）加上「这一句的名字：<2–4字情绪命名>」；不许用模板拼句，不许补时间、时长、地点、安慰或建议。改完必须跑一个 fabrication 守卫测试（QA 那两句英文/中文失败输入＋四条样例，任何不在原句里的内容词即失败）。 — why: tool.heartnote-rewrite.fabricates 两轮复发：上一轮只是删掉模板里的具体词，固定句式仍会补出 "late at night"、"empty too long"、"空得太久"、"不是多想"；计划（tool-specs 输出说明、D01）与身份都禁止新增事实，所以只能换方法而不是调词表。 (from run_5834cede-77f-infra-qa)
- 2026-12-06 · 平台靠标记找界面：工具结果区要带 data-capability="situation-match" / "imagery-card"，每个表单真正的提交按钮要带 data-jtbd-action。只在页面上"能用"不够——缺了这两个标记，QA 会报 tool-spec-unmounted 与 jtbd-e2e action=missing，哪怕人手动填得了、点得动。 — why: route-6/route-7 与 tool-spec-unmounted 两项阻塞的根因：表单与结果区都工作，但平台样例按 data-jtbd-action / data-capability 找控件与 surface；控件 id（topic/message/reply）同理按规格找。 (from run_401df74b-987-infra-qa)
- 2026-12-06 · The terminal's git has no GitHub credential (osxkeychain finds none); pushes over HTTPS fail with "could not read Username". Commit to the shipsite/ branch over SSH instead: git config --local url."git@github.com:".inste — why: Two build checks failed only because the push to shipsite/run_401df74b-987 was refused for a missing HTTPS credential although the tree itself had passed the full check. (from run_401df74b-987)
