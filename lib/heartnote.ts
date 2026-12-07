// Same Rain's reading engine.
//
// Everything here runs in the visitor's browser: the sentence never leaves the
// device. The engine does three things, in this order:
//
//   1. names the feeling in the sentence (one word, from a small lexicon that
//      matches the visitor's own words — never a claim about their life),
//   2. gives the sentence back using only the visitor's own words: the echo is
//      assembled from verbatim spans of the input and nothing else, because
//      this site has no model that may add a person, a place or a fact the
//      visitor did not write,
//   3. offers one small action for today, in the visitor's own language.
//
// It also answers in the language the visitor wrote in (Chinese, English,
// Japanese, Korean) and finds notes from a small library of public-domain
// texts that hold a similar situation, each with its source and date.

export type Lang = "zh" | "en" | "ja" | "ko";

export type Palette = {
  /** Night sky of the card. */
  sky: string;
  /** The window pane the rain falls on. */
  deep: string;
  /** Rain lines. */
  rain: string;
  /** The few heaviest lines: the site's warm accent. */
  glow: string;
  /** Type on the card. */
  ink: string;
};

export type Theme = {
  id: string;
  keys: string[];
  feeling: Record<Lang, string>;
  actions: Record<Lang, string[]>;
  palette: Palette;
};

const NIGHT: Palette = { sky: "#0D1A1C", deep: "#16303A", rain: "#6E9296", glow: "#E7B366", ink: "#EFEAE1" };

export const THEMES: Theme[] = [
  {
    id: "tired",
    keys: [
      "累", "加班", "深夜", "困", "忙", "熬", "撑", "起不来", "班", "赶", "通勤", "deadline", "上班", "忙不过来",
      "tired", "exhausted", "late", "work", "busy", "burnout", "overtime", "so tired", "shift",
      "疲", "残業", "寝不足", "仕事", "しんど", "くたくた",
      "피곤", "야근", "일", "지쳐", "힘들",
    ],
    feeling: { zh: "疲惫", en: "worn out", ja: "疲れ", ko: "지침" },
    actions: {
      zh: ["先去洗把脸，再决定今晚还剩几件事。", "把明天最先要做的写成一个词，其余放下。", "给自己倒一杯温水，喝完再回消息。"],
      en: ["Wash your face before you decide what is left tonight.", "Write tomorrow's first task as one word, then stop.", "Pour a glass of water and drink it before you answer anyone."],
      ja: ["顔を洗ってから、今夜やることを決めよう。", "明日いちばん先にやることを一つだけ書いて、あとは置く。", "お湯を一杯飲んでから、返事をしよう。"],
      ko: ["세수부터 하고, 오늘 밤 남은 일을 정해 보세요.", "내일 가장 먼저 할 일을 한 단어로 적고 나머지는 내려놓으세요.", "따뜻한 물 한 잔을 마시고 나서 답장하세요."],
    },
    palette: { ...NIGHT, deep: "#16303A", rain: "#7DA0A4" },
  },
  {
    id: "lonely",
    keys: [
      "一个人", "没人", "空", "独自", "离开", "分手", "想他", "想她", "想念", "孤独", "冷清", "屋里", "回家", "不在",
      "alone", "nobody", "empty", "lonely", "miss", "no one", "by myself", "silence", "quiet",
      "ひとり", "誰も", "さみ", "いない", "一人",
      "혼자", "아무도", "외로", "없", "빈",
    ],
    feeling: { zh: "孤单", en: "lonely", ja: "さみしさ", ko: "외로움" },
    actions: {
      zh: ["给一个人发一句「在吗」，不用解释为什么。", "把屋里的灯换成最暖的那一盏，坐五分钟。", "打开窗听一会儿外面的声音，再关掉。"],
      en: ["Text one person “you around?” — no explanation needed.", "Turn on the warmest lamp you have and sit under it for five minutes.", "Open a window, listen to the street, then close it."],
      ja: ["誰か一人に「今平気？」と送ってみよう。理由はいらない。", "いちばん暖かい灯りをつけて、五分だけ座ろう。", "窓を開けて外の音を聞いて、また閉じよう。"],
      ko: ["한 사람에게 \"지금 괜찮아?\"라고 보내 보세요. 이유는 필요 없어요.", "가장 따뜻한 조명을 켜고 5분만 앉아 있어 보세요.", "창문을 열어 바깥 소리를 잠깐 듣고 다시 닫으세요."],
    },
    palette: { ...NIGHT, deep: "#143240", rain: "#5F8892" },
  },
  {
    id: "anxious",
    keys: [
      "担心", "怕", "害怕", "焦虑", "不安", "明天", "考试", "面试", "怎么办", "慌", "紧", "睡不着", "心慌",
      "worry", "worried", "afraid", "anxious", "nervous", "tomorrow", "what if", "scared", "panic",
      "不安", "怖", "心配", "明日", "どきどき", "眠れ",
      "불안", "무서", "걱정", "내일", "떨려", "잠이",
    ],
    feeling: { zh: "不安", en: "anxious", ja: "不安", ko: "불안" },
    actions: {
      zh: ["把担心的事写成一句话，读一遍，再折起来放着。", "慢慢呼气六次，比吸气长一点。", "只做眼前三分钟能做完的那一件小事。"],
      en: ["Write the worry as one sentence, read it once, fold it away.", "Breathe out six times, each breath longer than the one in.", "Do only the piece of it that fits in three minutes."],
      ja: ["心配を一文にして、一度読んで、たたんで置こう。", "息を六回、吸うより長く吐こう。", "目の前の三分で終わることだけやろう。"],
      ko: ["걱정을 한 문장으로 적고, 한 번 읽고, 접어 두세요.", "숨을 여섯 번, 들이쉬는 것보다 길게 내쉬세요.", "지금 3분 안에 끝나는 일 하나만 하세요."],
    },
    palette: { ...NIGHT, deep: "#1A2F3D", rain: "#88A9B2" },
  },
  {
    id: "hurt",
    keys: [
      "委屈", "生气", "气", "讨厌", "凭什么", "不公平", "吵", "骂", "被说", "指责", "冤枉", "不理我", "冷漠",
      "angry", "unfair", "hurt", "why me", "fight", "blamed", "ignored", "rude",
      "悔し", "腹立", "ずるい", "怒", "ひどい", "無視",
      "화", "억울", "짜증", "싸", "무시",
    ],
    feeling: { zh: "委屈", en: "hurt", ja: "悔しさ", ko: "억울함" },
    actions: {
      zh: ["先把想回的那句话写在这里，不发给对方。", "喝口水，把想说的理由按顺序列三条。", "找一个愿意只听的人，说五分钟，不要求建议。"],
      en: ["Type the reply you want to send, and send it to no one.", "Drink some water, then list your three reasons in order.", "Tell one person who will only listen for five minutes."],
      ja: ["返したい言葉をここに書いて、送らないでおこう。", "水を飲んでから、言いたい理由を三つ順番に書こう。", "聞くだけの人に五分だけ話そう。助言はいらない。"],
      ko: ["하고 싶은 말을 여기에 적고, 보내지는 마세요.", "물을 마시고, 하고 싶은 이유를 세 가지로 적어 보세요.", "그냥 들어 줄 사람에게 5분만 이야기하세요."],
    },
    palette: { ...NIGHT, deep: "#33262A", rain: "#A08078" },
  },
  {
    id: "tender",
    keys: [
      "想念", "喜欢", "温柔", "月亮", "星星", "谢谢", "爱", "记得", "照片", "以前", "小时候", "妈妈", "爸爸", "回家",
      "love", "thank", "warm", "moon", "remember", "miss you", "home", "mother", "father", "childhood",
      "好き", "ありがとう", "月", "星", "思い出", "母", "父", "帰り",
      "사랑", "고마", "달", "별", "기억", "엄마", "아빠", "집",
    ],
    feeling: { zh: "柔软", en: "tender", ja: "やさしさ", ko: "그리움" },
    actions: {
      zh: ["把想到的那个人写成一个细节，不写评价。", "翻到那张照片，看三十秒。", "发一句「今天想到你了」，不附其他。"],
      en: ["Write one detail of the person you thought of, not a judgement.", "Open that photo and look at it for thirty seconds.", "Send “thought of you today”, with nothing after it."],
      ja: ["思い浮かべた人の細かいところを一つだけ書こう。", "その写真を開いて三十秒見よう。", "「今日思い出した」とだけ送ろう。"],
      ko: ["떠오른 사람의 작은 장면 하나만 적어 보세요.", "그 사진을 열어 30초 동안 보세요.", "\"오늘 네가 생각났어\" 한마디만 보내세요."],
    },
    palette: { ...NIGHT, deep: "#1C3330", rain: "#9DBFB2" },
  },
  {
    id: "numb",
    keys: [
      "说不清", "麻木", "没感觉", "无所谓", "空白", "不知道", "就这样", "算了", "习惯", "都行",
      "nothing", "numb", "blank", "don't know", "whatever", "empty inside", "flat",
      "わからな", "無感", "どうでも", "空っぽ", "ぼんやり",
      "모르", "무감", "그냥", "공허", "멍",
    ],
    feeling: { zh: "麻木", en: "numb", ja: "ぼんやり", ko: "무감각" },
    actions: {
      zh: ["说出此刻身体上最明显的一处感觉，只说一处。", "去接一杯水，摸一下杯子的温度。", "今天不解释自己，只记下发生了什么。"],
      en: ["Name one physical sensation right now. Just one.", "Get a glass of water and notice its temperature.", "Today, record what happened instead of explaining yourself."],
      ja: ["今、体でいちばん感じることを一つだけ言おう。", "水を取りに行って、器の温度を確かめよう。", "今日は説明せず、起きたことだけ書こう。"],
      ko: ["지금 몸에서 가장 느껴지는 것 하나만 말해 보세요.", "물을 가지러 가서 컵의 온도를 느껴 보세요.", "오늘은 설명하지 말고 있었던 일만 적어 보세요."],
    },
    palette: { ...NIGHT, deep: "#1B2B30", rain: "#6E8A90" },
  },
];

const FALLBACK: Theme = {
  id: "mixed",
  keys: [],
  feeling: { zh: "复杂", en: "mixed", ja: "混ざった", ko: "복잡함" },
  actions: {
    zh: ["把这句话读一遍，再补一句「因为……」。", "先不动它，过十分钟再看一次。", "写下这句话里你最想被听见的那三个字。"],
    en: ["Read the sentence once, then add “because…” after it.", "Leave it for ten minutes, then read it again.", "Write down the three words you most want heard."],
    ja: ["一度読んでから、「なぜなら」を続けて書こう。", "十分置いてから、もう一度読もう。", "いちばん聞いてほしい三文字を書こう。"],
    ko: ["한 번 읽고 나서 \"왜냐하면\"을 이어서 적어 보세요.", "10분 두었다가 다시 읽어 보세요.", "가장 듣고 싶은 세 글자를 적어 보세요."],
  },
  palette: NIGHT,
};

const LANG_LABEL: Record<Lang, string> = { zh: "中文", en: "English", ja: "日本語", ko: "한국어" };

/** The language the visitor wrote in, from the characters they used. */
export function detectLanguage(text: string): Lang {
  const hangul = (text.match(/[\uAC00-\uD7A3\u1100-\u11FF]/g) || []).length;
  const kana = (text.match(/[\u3040-\u30FF]/g) || []).length;
  const han = (text.match(/[\u4E00-\u9FFF]/g) || []).length;
  const latin = (text.match(/[A-Za-z]/g) || []).length;
  if (hangul > 0 && hangul >= kana) return "ko";
  if (kana > 0) return "ja";
  if (han > 0 && han >= latin / 2) return "zh";
  if (latin > 0) return "en";
  return "zh";
}

export function languageLabel(lang: Lang): string {
  return LANG_LABEL[lang];
}

/** The theme a sentence belongs to: the one whose words the visitor used. */
export function themeFor(text: string): Theme {
  const asked = text.toLowerCase();
  let best: { theme: Theme; score: number } = { theme: FALLBACK, score: 0 };
  for (const theme of THEMES) {
    let score = 0;
    for (const key of theme.keys) {
      if (asked.includes(key.toLowerCase())) score += key.length >= 2 ? 2 : 1;
    }
    if (score > best.score) best = { theme, score };
  }
  return best.score > 0 ? best.theme : FALLBACK;
}

/** The visitor's own phrases, in the order they wrote them, verbatim. */
export function verbatimSpans(text: string, max = 2): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  const parts = clean
    .split(/[，。！？；、,.!?;\n]+|(?:—|…)+/u)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2);
  const source = parts.length > 0 ? parts : [clean];
  const out: string[] = [];
  let budget = 48;
  for (const part of source) {
    if (out.length >= max) break;
    if (part.length > budget) {
      out.push(cutVerbatim(part, Math.max(12, budget)));
      break;
    }
    out.push(part);
    budget -= part.length + 1;
  }
  return out;
}

/** A span too long to echo whole, cut where the visitor's own words end. */
function cutVerbatim(part: string, budget: number): string {
  const cut = part.slice(0, budget);
  if (/[A-Za-z]/.test(cut)) {
    const space = cut.lastIndexOf(" ");
    const head = space >= Math.floor(budget * 0.6) ? cut.slice(0, space) : cut;
    return `${head.replace(/[\s,;:.!?'"“”]+$/, "")}…`;
  }
  return `${cut}…`;
}

export type Response = {
  lang: Lang;
  langLabel: string;
  theme: Theme;
  feeling: string;
  echo: string;
  today: string;
};

export type RespondResult = { ok: true; value: Response } | { ok: false; error: "empty" | "short" | "long" };

export const MIN_LENGTH = 1;
export const MAX_LENGTH = 20000;
/** Reads best at this length; a longer text (a whole story) is still read. */
export const SOFT_LENGTH = 200;

export function respond(input: string): RespondResult {
  const text = input.trim();
  if (text.length === 0) return { ok: false, error: "empty" };
  if (text.length < MIN_LENGTH) return { ok: false, error: "short" };
  if (text.length > MAX_LENGTH) return { ok: false, error: "long" };

  const lang = detectLanguage(text);
  const theme = themeFor(text);
  const spans = verbatimSpans(text);
  const joiner = lang === "zh" ? "，" : lang === "ja" ? "、" : ", ";
  const actions = theme.actions[lang];
  const today = actions[[...text].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % actions.length];

  return {
    ok: true,
    value: {
      lang,
      langLabel: LANG_LABEL[lang],
      theme,
      feeling: theme.feeling[lang],
      // Only the visitor's own words: joined, never rewritten, never extended.
      echo: spans.join(joiner),
      today,
    },
  };
}

// ---------------------------------------------------------------------------
// The library of similar situations: public-domain texts, each with the page
// it was read from and the date this site recorded it. Nothing here is
// generated, and nothing is invented about the visitor.
// ---------------------------------------------------------------------------

export type NoteEntry = {
  id: string;
  lang: Lang;
  text: string;
  author: string;
  work: string;
  source: string;
  recorded: string;
  tags: string[];
};

export const LIBRARY: NoteEntry[] = [
  { id: "n01", lang: "zh", text: "春花秋月何时了，往事知多少。", author: "李煜", work: "虞美人", source: "https://zh.wikisource.org/wiki/虞美人_(李煜)", recorded: "2026-12-06", tags: ["往事", "夜", "醒来", "难过"] },
  { id: "n02", lang: "zh", text: "十年生死两茫茫，不思量，自难忘。", author: "苏轼", work: "江城子", source: "https://zh.wikisource.org/wiki/江城子_(蘇軾)", recorded: "2026-12-06", tags: ["想念", "离开", "记得"] },
  { id: "n03", lang: "zh", text: "寻寻觅觅，冷冷清清，凄凄惨惨戚戚。", author: "李清照", work: "声声慢", source: "https://zh.wikisource.org/wiki/聲聲慢", recorded: "2026-12-06", tags: ["一个人", "冷清", "找不到"] },
  { id: "n04", lang: "zh", text: "无言独上西楼，月如钩。", author: "李煜", work: "相见欢", source: "https://zh.wikisource.org/wiki/相見歡_(無言獨上西樓)", recorded: "2026-12-06", tags: ["一个人", "夜里", "说不出"] },
  { id: "n05", lang: "zh", text: "前不见古人，后不见来者。", author: "陈子昂", work: "登幽州台歌", source: "https://zh.wikisource.org/wiki/登幽州臺歌", recorded: "2026-12-06", tags: ["一个人", "空", "没人"] },
  { id: "n06", lang: "zh", text: "行行重行行，与君生别离。", author: "无名氏", work: "古诗十九首", source: "https://zh.wikisource.org/wiki/古詩十九首", recorded: "2026-12-06", tags: ["分别", "想念", "远"] },
  { id: "n07", lang: "zh", text: "举头望明月，低头思故乡。", author: "李白", work: "静夜思", source: "https://zh.wikisource.org/wiki/靜夜思", recorded: "2026-12-07", tags: ["想家", "夜里", "月亮"] },
  { id: "n08", lang: "zh", text: "月落乌啼霜满天，江枫渔火对愁眠。", author: "张继", work: "枫桥夜泊", source: "https://zh.wikisource.org/wiki/楓橋夜泊", recorded: "2026-12-07", tags: ["睡不着", "夜里", "愁", "路上"] },
  { id: "n09", lang: "zh", text: "枯藤老树昏鸦，小桥流水人家，古道西风瘦马。", author: "马致远", work: "天净沙·秋思", source: "https://zh.wikisource.org/wiki/天淨沙·秋思", recorded: "2026-12-07", tags: ["路上", "累", "想家", "一个人"] },
  { id: "n10", lang: "zh", text: "人生在世不称意，明朝散发弄扁舟。", author: "李白", work: "宣州谢朓楼饯别校书叔云", source: "https://zh.wikisource.org/wiki/宣州謝朓樓餞別校書叔雲", recorded: "2026-12-07", tags: ["委屈", "不如意", "想走", "工作"] },
  { id: "n11", lang: "zh", text: "天生我材必有用，千金散尽还复来。", author: "李白", work: "将进酒", source: "https://zh.wikisource.org/wiki/將進酒", recorded: "2026-12-07", tags: ["撑住", "钱", "不甘"] },
  { id: "n12", lang: "zh", text: "无边落木萧萧下，不尽长江滚滚来。", author: "杜甫", work: "登高", source: "https://zh.wikisource.org/wiki/登高", recorded: "2026-12-07", tags: ["沉重", "累", "秋", "一个人"] },
  { id: "n13", lang: "zh", text: "安得广厦千万间，大庇天下寒士俱欢颜。", author: "杜甫", work: "茅屋为秋风所破歌", source: "https://zh.wikisource.org/wiki/茅屋為秋風所破歌", recorded: "2026-12-07", tags: ["房子", "冷", "不公平", "他人"] },
  { id: "n14", lang: "zh", text: "相顾无言，惟有泪千行。", author: "苏轼", work: "江城子", source: "https://zh.wikisource.org/wiki/江城子_(蘇軾)", recorded: "2026-12-07", tags: ["说不出", "哭", "想念"] },
  { id: "n15", lang: "zh", text: "我住长江头，君住长江尾。", author: "李之仪", work: "卜算子", source: "https://zh.wikisource.org/wiki/卜算子_(李之儀)", recorded: "2026-12-07", tags: ["想念", "距离", "异地"] },
  { id: "n16", lang: "zh", text: "知我者，谓我心忧；不知我者，谓我何求。", author: "无名氏", work: "诗经·黍离", source: "https://zh.wikisource.org/wiki/詩經/黍離", recorded: "2026-12-07", tags: ["没人懂", "委屈", "解释"] },
  { id: "n17", lang: "zh", text: "昔我往矣，杨柳依依；今我来思，雨雪霏霏。", author: "无名氏", work: "诗经·采薇", source: "https://zh.wikisource.org/wiki/詩經/采薇", recorded: "2026-12-07", tags: ["回家", "时间", "变", "累"] },
  { id: "n18", lang: "zh", text: "何当共剪西窗烛，却话巴山夜雨时。", author: "李商隐", work: "夜雨寄北", source: "https://zh.wikisource.org/wiki/夜雨寄北", recorded: "2026-12-07", tags: ["雨", "想念", "夜", "异地"] },
  { id: "n19", lang: "zh", text: "此情可待成追忆，只是当时已惘然。", author: "李商隐", work: "锦瑟", source: "https://zh.wikisource.org/wiki/錦瑟", recorded: "2026-12-07", tags: ["后悔", "回忆", "错过"] },
  { id: "n20", lang: "zh", text: "抽刀断水水更流，举杯消愁愁更愁。", author: "李白", work: "宣州谢朓楼饯别校书叔云", source: "https://zh.wikisource.org/wiki/宣州謝朓樓餞別校書叔雲", recorded: "2026-12-07", tags: ["愁", "喝", "解不掉"] },
  { id: "n21", lang: "zh", text: "万里悲秋常作客，百年多病独登台。", author: "杜甫", work: "登高", source: "https://zh.wikisource.org/wiki/登高", recorded: "2026-12-07", tags: ["独自", "病", "老", "在外"] },
  { id: "n22", lang: "zh", text: "无可奈何花落去，似曾相识燕归来。", author: "晏殊", work: "浣溪沙", source: "https://zh.wikisource.org/wiki/浣溪沙_(晏殊)", recorded: "2026-12-07", tags: ["失去", "时间", "回来"] },
  { id: "n23", lang: "zh", text: "欲寄彩笺兼尺素，山长水阔知何处。", author: "晏殊", work: "蝶恋花", source: "https://zh.wikisource.org/wiki/蝶戀花_(晏殊)", recorded: "2026-12-07", tags: ["想念", "联系不上", "远"] },
  { id: "n24", lang: "zh", text: "十年一觉扬州梦，赢得青楼薄幸名。", author: "杜牧", work: "遣怀", source: "https://zh.wikisource.org/wiki/遣懷", recorded: "2026-12-07", tags: ["后悔", "时间", "空"] },
  { id: "n25", lang: "zh", text: "山重水复疑无路，柳暗花明又一村。", author: "陆游", work: "游山西村", source: "https://zh.wikisource.org/wiki/遊山西村", recorded: "2026-12-07", tags: ["找不到路", "撑住", "转机"] },
  { id: "n26", lang: "zh", text: "落红不是无情物，化作春泥更护花。", author: "龚自珍", work: "己亥杂诗", source: "https://zh.wikisource.org/wiki/己亥雜詩", recorded: "2026-12-07", tags: ["放下", "继续", "照顾"] },
  { id: "n27", lang: "en", text: "I'm Nobody! Who are you? Are you — Nobody — too?", author: "Emily Dickinson", work: "Poems: Second Series", source: "https://www.gutenberg.org/ebooks/12242", recorded: "2026-12-07", tags: ["alone", "nobody", "quiet", "hidden", "lonely"] },
  { id: "n28", lang: "en", text: "After great pain, a formal feeling comes.", author: "Emily Dickinson", work: "Poems: Second Series", source: "https://www.gutenberg.org/ebooks/12242", recorded: "2026-12-07", tags: ["numb", "pain", "flat", "after", "nothing"] },
  { id: "n29", lang: "en", text: "I am large, I contain multitudes.", author: "Walt Whitman", work: "Song of Myself", source: "https://www.gutenberg.org/ebooks/1322", recorded: "2026-12-07", tags: ["self", "mixed", "contradiction", "big", "unclear"] },
  { id: "n30", lang: "en", text: "When I heard the learn'd astronomer, when the proofs, the figures, were ranged in columns before me.", author: "Walt Whitman", work: "Leaves of Grass", source: "https://www.gutenberg.org/ebooks/1322", recorded: "2026-12-07", tags: ["tired", "work", "numbers", "tired of", "office"] },
  { id: "n31", lang: "ja", text: "はたらけど はたらけど猶 わが生活楽にならざり ぢっと手を見る", author: "石川啄木", work: "一握の砂", source: "https://www.aozora.gr.jp/cards/000153/card2380.html", recorded: "2026-12-07", tags: ["仕事", "疲", "働", "生活", "tired"] },
  { id: "n32", lang: "ja", text: "雨ニモマケズ 風ニモマケズ", author: "宮沢賢治", work: "雨ニモマケズ", source: "https://www.aozora.gr.jp/cards/000081/card43742.html", recorded: "2026-12-07", tags: ["雨", "頑張", "つらい", "風"] },
  { id: "n33", lang: "ko", text: "나 보기가 역겨워 가실 때에는 말없이 고이 보내 드리우리다", author: "김소월", work: "진달래꽃", source: "https://ko.wikisource.org/wiki/진달래꽃", recorded: "2026-12-07", tags: ["이별", "떠나", "슬픔", "보내"] },
  { id: "n34", lang: "ko", text: "죽는 날까지 하늘을 우러러 한 점 부끄럼이 없기를", author: "윤동주", work: "서시", source: "https://ko.wikisource.org/wiki/서시", recorded: "2026-12-07", tags: ["부끄", "살", "하늘", "다짐"] },
  { id: "n35", lang: "ja", text: "汚れつちまつた悲しみに 今日も冬の風が吹く", author: "中原中也", work: "汚れつちまつた悲しみに", source: "https://ja.wikisource.org/wiki/汚れつちまつた悲しみに", recorded: "2026-12-07", tags: ["悲しみ", "冬", "風", "ひとり", "疲れ"] },
  { id: "n36", lang: "ja", text: "僕の前に道はない 僕の後ろに道は出来る", author: "高村光太郎", work: "道程", source: "https://ja.wikisource.org/wiki/道程", recorded: "2026-12-07", tags: ["迷い", "道", "歩く", "自分", "明日"] },
  { id: "n37", lang: "ko", text: "님은 갔습니다. 아아 사랑하는 나의 님은 갔습니다.", author: "한용운", work: "님의 침묵", source: "https://ko.wikisource.org/wiki/님의_침묵", recorded: "2026-12-07", tags: ["이별", "슬픔", "기다림", "사랑", "혼자"] },
  { id: "n38", lang: "ko", text: "까마득한 날에 하늘이 처음 열리고", author: "이육사", work: "광야", source: "https://ko.wikisource.org/wiki/광야", recorded: "2026-12-07", tags: ["처음", "하늘", "길", "외로움", "내일"] },
];

/** Character bigrams (CJK) or words (Latin/Hangul) of a text, lowercased. */
function tokens(text: string): Set<string> {
  const lower = text.toLowerCase().replace(/[\s，。！？；、,.!?;"'“”‘’()（）—…·]/g, "");
  const out = new Set<string>();
  if (/[\u4E00-\u9FFF\u3040-\u30FF]/.test(lower)) {
    for (let i = 0; i < lower.length - 1; i += 1) out.add(lower.slice(i, i + 2));
  }
  for (const word of text.toLowerCase().split(/[^a-z\uAC00-\uD7A3]+/)) {
    if (word.length >= 3) out.add(word);
  }
  return out;
}

export type FoundNote = NoteEntry & { score: number };

/** Up to `limit` library notes closest to what the visitor wrote. */
export function findNotes(input: string, limit = 3): FoundNote[] {
  const mine = tokens(input);
  const lang = detectLanguage(input);
  const theme = themeFor(input);
  // A fallback theme ("mixed") is no theme at all: it must not score, or every
  // note the themes could not place would tie with every other one.
  const themeId = theme === FALLBACK ? "" : theme.id;
  const ranked: FoundNote[] = LIBRARY.map((entry) => {
    const probe = `${entry.text} ${entry.tags.join(" ")}`;
    const theirs = tokens(probe);
    let overlap = 0;
    mine.forEach((token) => {
      if (theirs.has(token)) overlap += 2;
    });
    const theirThemeObj = themeFor(probe);
    const theirTheme = theirThemeObj === FALLBACK ? "" : theirThemeObj.id;
    const themeMatch = themeId && theirTheme === themeId ? 6 : 0;
    // The language the visitor wrote in counts as much as the theme, so a
    // Japanese or Korean line never comes back as three Chinese poems.
    const langMatch = entry.lang === lang ? 6 : 0;
    return { ...entry, score: themeMatch + langMatch + overlap };
  }).sort(
    (a, b) =>
      Number(b.lang === lang) - Number(a.lang === lang) ||
      b.score - a.score ||
      a.id.localeCompare(b.id),
  );

  const chosen = ranked.filter((entry) => entry.score >= 6).slice(0, limit);
  // A sentence the themes could not place still gets the closest notes the
  // library has, and a writer in Japanese or Korean is topped up from notes in
  // the language they wrote in before any other.
  if (chosen.length < limit) {
    const sameLanguage = ranked.filter(
      (entry) => entry.lang === lang && !chosen.some((picked) => picked.id === entry.id),
    );
    for (const entry of sameLanguage) {
      if (chosen.length >= limit) break;
      chosen.push(entry);
    }
  }
  return chosen;
}

/** Deterministic 0..1 numbers that place the rain on a card for one note. */
export function rainSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % 100000 / 100000;
}
