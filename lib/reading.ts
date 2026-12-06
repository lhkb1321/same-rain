// The reading engine: everything here runs in the visitor's browser.
//
// Shape of one reading: the sentence is scored against a small set of situation
// features, the strongest feature names the feeling (2–4 characters in
// Chinese), the rewrite joins what happened and how it felt in one sentence
// without adding a fact the visitor did not write, the situation index is
// matched by those same features, and three card parameters (tone, drift,
// density) are derived from the sentence so the picture is not random.

import { FIGURES, loc, type Figure, type Kind, type Lang, type Tag } from "./figures";

export type { Lang };

export type Tone = "night" | "dusk" | "rain" | "grey";
export type Drift = "rising" | "falling" | "flat";
export type Density = "sparse" | "dense";

export type Match = {
  id: string;
  kind: Kind;
  name: string;
  quote: string;
  gloss: string;
  work: string;
  version: string;
  source: string;
  situation: string;
  reason: string;
  boundary: string;
};

export type Reading = {
  lang: Lang;
  tag: Tag;
  emotion: string;
  rewrite: string;
  tone: Tone;
  drift: Drift;
  density: Density;
  matches: Match[];
  count: number;
};

const WORD: Record<Tag, Record<Lang, string[]>> = {
  "late-night-alone": {
    zh: ["深夜", "半夜", "夜里", "凌晨", "没人等", "屋里没人", "一个人", "空屋", "安静", "独自", "回家"],
    en: ["midnight", "late at night", "alone", "nobody", "no one", "empty", "quiet", "home late", "night"],
    ja: ["深夜", "真夜中", "一人", "誰も", "空っぽ", "静か", "帰宅"],
    ko: ["새벽", "밤", "혼자", "아무도", "빈집", "조용", "귀가"],
  },
  overwork: {
    zh: ["加班", "工作", "上班", "老板", "累", "熬夜", "忙", "项目", "业绩", "开会", "做完"],
    en: ["overtime", "work", "boss", "exhausted", "tired", "busy", "deadline", "shift", "burned out"],
    ja: ["残業", "仕事", "上司", "疲れ", "忙し", "締め切り", "会議"],
    ko: ["야근", "일", "상사", "지치", "피곤", "바쁘", "회의"],
  },
  "family-call": {
    zh: ["家里", "打电话", "妈", "爸", "父母", "话到嘴边", "改口", "都说好", "报喜", "亲人", "回家吃饭"],
    en: ["mother", "father", "parents", "called home", "on the phone", "swallowed", "told them fine"],
    ja: ["実家", "電話", "母", "父", "言いかけて", "大丈夫と言った", "家族"],
    ko: ["본가", "전화", "엄마", "아빠", "부모", "말이", "괜찮다"],
  },
  "left-behind": {
    zh: ["同龄人", "别人都", "还在原地", "落后", "朋友圈", "都有了", "自己还", "同学", "比不上", "落后了"],
    en: ["everyone else", "same age", "behind", "still here", "classmates", "moved on", "peers"],
    ja: ["同世代", "みんな", "置いてけぼり", "遅れ", "同級生", "比べ"],
    ko: ["또래", "다들", "뒤처", "제자리", "친구들", "비교"],
  },
  goodbye: {
    zh: ["分手", "离开", "走了", "失恋", "不再", "散了", "告别", "分开", "离婚", "走了以后"],
    en: ["breakup", "broke up", "left", "gone", "goodbye", "divorce", "ended"],
    ja: ["別れ", "去った", "失恋", "離婚", "いなくなった", "終わった"],
    ko: ["이별", "헤어", "떠났", "돌아가", "끝났", "그만"],
  },
  waiting: {
    zh: ["等", "还没", "结果", "消息", "回信", "回复", "吊着", "没出来", "悬", "通知"],
    en: ["waiting", "not yet", "no answer", "reply", "result", "still nothing", "heard back"],
    ja: ["待って", "まだ", "返事", "結果", "連絡", "来ない"],
    ko: ["기다", "아직", "답", "결과", "연락", "안 와"],
  },
  illness: {
    zh: ["病", "医院", "疼", "住院", "吃药", "检查", "身体", "发烧", "睡不", "失眠"],
    en: ["sick", "ill", "hospital", "pain", "diagnosis", "doctor", "can't sleep", "insomnia"],
    ja: ["病気", "病院", "痛", "薬", "検査", "眠れ"],
    ko: ["아프", "병원", "통증", "약", "검사", "잠이"],
  },
  "self-doubt": {
    zh: ["不够好", "没用", "失败", "比不上", "怀疑", "做错", "撑不住", "讨厌自己", "丢人", "没脸"],
    en: ["not good enough", "failure", "useless", "ashamed", "hate myself", "my fault", "fake"],
    ja: ["ふさわしくない", "役に立たない", "失敗", "恥ずかし", "自分が嫌"],
    ko: ["부족", "쓸모없", "실패", "창피", "한심", "내 탓"],
  },
  "move-away": {
    zh: ["搬", "异乡", "外地", "离开家", "新城市", "租房", "想家", "陌生的城市", "北漂", "出国"],
    en: ["moved", "new city", "abroad", "homesick", "renting", "stranger", "far from home"],
    ja: ["引っ越", "知らない街", "故郷", "一人暮らし", "寂しい街"],
    ko: ["이사", "낯선 도시", "타지", "자취", "고향", "그리"],
  },
  lost: {
    zh: ["不知道", "迷茫", "方向", "没想好", "毕业", "以后", "该怎", "怎么办", "未来"],
    en: ["don't know", "lost", "no idea", "direction", "graduated", "what next", "future"],
    ja: ["分からない", "迷って", "方向", "卒業", "これから", "どうしたら"],
    ko: ["모르겠", "방향", "졸업", "앞으로", "어떻게"],
  },
  silence: {
    zh: ["说不出", "不想说", "说不清", "没人听", "憋着", "沉默", "话到嘴边", "咽下去"],
    en: ["can't say", "unspoken", "no one listens", "kept it in", "silent", "swallowed it"],
    ja: ["言えない", "話せない", "聞いてくれない", "飲み込", "黙って"],
    ko: ["말을 못", "삼켰", "아무도 안", "말하지 못", "입을 다물"],
  },
};

const EVENT: Record<Tag, Record<Lang, [string, string]>> = {
  "late-night-alone": {
    zh: ["你说的是深夜推开门、屋里没有人的那一刻", "那不是你多想，是那间屋子真的空得太久"],
    en: ["you are describing pushing the door open late at night into a place with nobody in it", "that is not you overreacting — the room has simply been empty too long"],
    ja: ["深夜にドアを開けて、誰もいない部屋に入った瞬間のことですね", "考えすぎではなく、その部屋が本当に長く空いていたということです"],
    ko: ["늦은 밤 문을 열었는데 아무도 없는 방에 들어선 순간을 말하고 있네요", "지나친 생각이 아니라, 그 방이 정말 오래 비어 있었다는 뜻입니다"],
  },
  overwork: {
    zh: ["你说的是连着加班、把自己用到没电的那几天", "累到最后，连抱怨的力气也被用掉了"],
    en: ["you are describing days of overtime that ran you flat", "tired to the point where even complaining takes energy you do not have"],
    ja: ["連日の残業で、自分を使い切ってしまった日々のことですね", "疲れすぎて、文句を言う力まで使い果たしています"],
    ko: ["연이은 야근으로 자신을 다 써 버린 며칠을 말하고 있네요", "너무 지쳐서 불평할 힘까지 다 써 버렸습니다"],
  },
  "family-call": {
    zh: ["你说的是给家里打电话、话到嘴边又咽回去的那一次", "那句没说出口的，其实比说出口的重"],
    en: ["you are describing a call home where the real sentence stopped at your mouth", "what stayed unsaid is heavier than what you said"],
    ja: ["実家に電話して、言いかけた言葉を飲み込んだ一度のことですね", "言えなかった一言のほうが、言った言葉より重いのです"],
    ko: ["집에 전화했다가 말이 목에 걸려 삼킨 그 한 번을 말하고 있네요", "하지 못한 그 말이 한 말보다 무겁습니다"],
  },
  "left-behind": {
    zh: ["你说的是同龄人一个个有了去处、自己还站在原地", "那种落后的感觉不是懒，是路还没亮出来"],
    en: ["you are describing peers who have found their place while you are still standing where you were", "that feeling is not laziness — the road ahead just has not lit up yet"],
    ja: ["同世代が次々に行き先を決め、自分だけが同じ場所に立っていることですね", "その遅れは怠けではなく、道がまだ照らされていないだけです"],
    ko: ["또래들은 하나둘 자리를 찾았는데 나만 제자리에 서 있는 것을 말하고 있네요", "그 뒤처짐은 게으름이 아니라 길이 아직 밝혀지지 않은 것입니다"],
  },
  goodbye: {
    zh: ["你说的是一个人从你的日子里慢慢退出去", "留下的空位，不会因为想通了就消失"],
    en: ["you are describing someone slowly stepping out of your days", "the space they leave does not close because you have understood it"],
    ja: ["ある人があなたの日々から少しずつ退いていったことですね", "空いた場所は、納得したからといって埋まるものではありません"],
    ko: ["한 사람이 당신의 하루에서 조금씩 물러난 일을 말하고 있네요", "비워진 자리는 이해했다고 해서 메워지지 않습니다"],
  },
  waiting: {
    zh: ["你说的是结果还没下来、心一直吊着的那段", "等的时候，时间会被拉长"],
    en: ["you are describing the stretch before an answer, with the whole of you hanging off it", "time stretches while you wait"],
    ja: ["結果が出る前の、宙に吊られたような時間のことですね", "待つあいだ、時間は引き伸ばされます"],
    ko: ["결과가 나오기 전, 마음이 매달려 있는 그 시간을 말하고 있네요", "기다리는 동안 시간은 늘어납니다"],
  },
  illness: {
    zh: ["你说的是身体出问题、日子被它按下暂停的那阵子", "害怕和疲惫挤在一起，很难分开"],
    en: ["you are describing a body that stopped your days for a while", "fear and tiredness arrive together and are hard to tell apart"],
    ja: ["体の不調で日常が止まってしまった時期のことですね", "怖さと疲れが重なって、切り分けられません"],
    ko: ["몸 때문에 하루가 멈춰 버린 시기를 말하고 있네요", "두려움과 피로가 겹쳐 쉽게 나뉘지 않습니다"],
  },
  "self-doubt": {
    zh: ["你说的是觉得自己不够好、把自己和别人比的那一刻", "那句话是你对自己说的，它比谁说的都重"],
    en: ["you are describing the moment you measured yourself against someone and came up short", "that sentence is your own, and it weighs more than anyone else's"],
    ja: ["自分はふさわしくないと、誰かと比べてしまった瞬間のことですね", "その言葉はあなた自身のもので、誰の言葉よりも重いのです"],
    ko: ["자신이 부족하다고 누군가와 견주어 본 순간을 말하고 있네요", "그 말은 당신이 스스로 한 말이라 누구 말보다 무겁습니다"],
  },
  "move-away": {
    zh: ["你说的是离开熟悉的地方、在新的城市里重新开始", "陌生的安静会在夜里被放大"],
    en: ["you are describing leaving somewhere familiar to start again in a new city", "the quiet of a strange place gets louder at night"],
    ja: ["慣れた場所を離れ、新しい街でやり直していることですね", "知らない街の静けさは、夜に大きく膨らみます"],
    ko: ["익숙한 곳을 떠나 새 도시에서 다시 시작하는 중이네요", "낯선 곳의 고요는 밤에 더 크게 들립니다"],
  },
  lost: {
    zh: ["你说的是站在路口、还没想清楚往哪走", "没想清楚不是错，是还在找"],
    en: ["you are describing standing at a fork without knowing which way", "not knowing is not a failure — it is still looking"],
    ja: ["分かれ道に立って、どちらへ行くか決めかねていることですね", "分からないのは失敗ではなく、まだ探している途中です"],
    ko: ["갈림길에 서서 어디로 갈지 아직 모르는 것을 말하고 있네요", "모르는 것은 잘못이 아니라 아직 찾는 중입니다"],
  },
  silence: {
    zh: ["你说的是有话说不出口、也没人问起", "没被听见的那部分，会自己沉下去"],
    en: ["you are describing something you could not say and nobody asked about", "the part nobody heard sinks on its own"],
    ja: ["言えなくて、誰にも聞かれなかったことですね", "聞かれなかった部分は、ひとりで沈んでいきます"],
    ko: ["말하지 못했고 아무도 묻지 않은 일을 말하고 있네요", "들리지 않은 부분은 스스로 가라앉습니다"],
  },
};

const EMOTION: Record<Tag, Record<Lang, string>> = {
  "late-night-alone": { zh: "没着落", en: "adrift", ja: "ぽつんと", ko: "허전함" },
  overwork: { zh: "累到钝", en: "worn thin", ja: "疲れきって", ko: "지쳐 버림" },
  "family-call": { zh: "哽着", en: "stopped up", ja: "喉のつまり", ko: "목이 멤" },
  "left-behind": { zh: "被落下", en: "left behind", ja: "置いていかれ", ko: "뒤처짐" },
  goodbye: { zh: "舍不得", en: "still holding", ja: "名残惜しさ", ko: "미련" },
  waiting: { zh: "悬着", en: "on edge", ja: "宙ぶらりん", ko: "붕 뜬 마음" },
  illness: { zh: "心里发紧", en: "braced", ja: "胸が締まる", ko: "조여 옴" },
  "self-doubt": { zh: "嫌自己", en: "small", ja: "自分嫌い", ko: "자책" },
  "move-away": { zh: "想家", en: "homesick", ja: "故郷が恋しい", ko: "고향이 그리움" },
  lost: { zh: "心里没底", en: "uncertain", ja: "足もとが揺れる", ko: "발밑이 흔들림" },
  silence: { zh: "没被听见", en: "unheard", ja: "聞かれない", ko: "들리지 않음" },
};

const ORDER: Tag[] = ["late-night-alone", "overwork", "family-call", "left-behind", "goodbye", "waiting", "illness", "self-doubt", "move-away", "lost", "silence"];

export function detectLang(text: string): Lang {
  const t = text || "";
  if (/[\u3040-\u30ff]/.test(t)) return "ja";
  if (/[\uac00-\ud7af\u1100-\u11ff]/.test(t)) return "ko";
  if (/[\u4e00-\u9fff]/.test(t)) return "zh";
  if (/[A-Za-z]/.test(t)) return "en";
  return "zh";
}

function score(text: string, lang: Lang): { tag: Tag; ranked: { tag: Tag; score: number }[] } {
  const hay = " " + text.toLowerCase() + " ";
  const ranked = ORDER.map((tag) => {
    let s = 0;
    for (const [l, words] of Object.entries(WORD[tag]) as [Lang, string[]][]) {
      for (const w of words) {
        if (hay.includes(w.toLowerCase())) s += l === lang ? 2 : 1;
      }
    }
    return { tag, score: s };
  }).sort((a, b) => b.score - a.score);
  return { tag: ranked[0].score > 0 ? ranked[0].tag : "silence", ranked };
}

function deriveTone(tag: Tag, ranked: { tag: Tag; score: number }[]): Tone {
  const top = new Set(ranked.filter((r) => r.score > 0).map((r) => r.tag));
  if (top.has("waiting")) return "rain";
  if (top.has("goodbye") || top.has("left-behind")) return "dusk";
  if (top.has("self-doubt")) return "grey";
  if (tag === "silence") return "grey";
  return "night";
}

function deriveDrift(text: string): Drift {
  if (/[想会再希明天以后还]|hope|again|tomorrow|will|still|希望|また|내일/.test(text)) return "rising";
  if (/[空没人走离晚冷完不]|empty|gone|left|late|never|없|去った/.test(text)) return "falling";
  return "flat";
}

function deriveDensity(text: string): Density {
  const heavy = (text.match(/[，。！？、,.;!?]/g) || []).length;
  return text.length > 24 || heavy > 2 ? "dense" : "sparse";
}

function figureScore(fig: Figure, tag: Tag, ranked: { tag: Tag; score: number }[]): number {
  let s = 0;
  if (fig.tags.includes(tag)) s += 10;
  for (const r of ranked) if (r.score > 0 && fig.tags.includes(r.tag)) s += Math.min(r.score, 4);
  return s;
}

function toMatch(fig: Figure, lang: Lang): Match {
  return {
    id: fig.id,
    kind: fig.kind,
    name: fig.nameLoc?.[lang] ?? fig.name,
    quote: fig.quote,
    gloss: loc(fig.gloss ?? {}, lang),
    work: fig.work,
    version: fig.version,
    source: fig.source,
    situation: loc(fig.sit, lang),
    reason: loc(fig.sit, lang),
    boundary: loc(fig.boundary, lang),
  };
}

const KINDS: Kind[] = ["east", "west", "book"];

export function readNote(raw: string): Reading {
  const text = (raw || "").trim();
  const lang = detectLang(text);
  const { tag, ranked } = score(text, lang);

  const core = text.replace(/[。.!！?？\s]+$/g, "");
  const [event, feel] = EVENT[tag][lang];
  const rewrite = lang === "zh"
    ? `「${core}」——${event}，${feel}。`
    : lang === "ja"
      ? `「${core}」——${event}、${feel}。`
      : lang === "ko"
        ? `「${core}」——${event}. ${feel}.`
        : `"${core}" — ${event}, and ${feel}.`;

  const matches: Match[] = [];
  for (const kind of KINDS) {
    const pool = FIGURES.filter((f) => f.kind === kind);
    let best = pool[0];
    let bestScore = -1;
    for (const fig of pool) {
      const s = figureScore(fig, tag, ranked);
      if (s > bestScore) { best = fig; bestScore = s; }
    }
    matches.push(toMatch(best, lang));
  }

  return {
    lang,
    tag,
    emotion: EMOTION[tag][lang],
    rewrite,
    tone: deriveTone(tag, ranked),
    drift: deriveDrift(text),
    density: deriveDensity(text),
    matches,
    count: matches.length,
  };
}

/** The three people again, for a sentence a visitor edited by hand. */
export function matchSentence(raw: string): Match[] {
  const text = (raw || "").trim();
  const lang = detectLang(text);
  const { tag, ranked } = score(text, lang);
  const out: Match[] = [];
  for (const kind of KINDS) {
    const pool = FIGURES.filter((f) => f.kind === kind);
    let best = pool[0];
    let bestScore = -1;
    for (const fig of pool) {
      const s = figureScore(fig, tag, ranked);
      if (s > bestScore) { best = fig; bestScore = s; }
    }
    out.push(toMatch(best, lang));
  }
  return out;
}

/** One example sentence per language, the same thing the copy lists. */
export const EXAMPLE: Record<Lang, string> = {
  zh: "加班到深夜回家，屋里没人等我",
  en: "I got home at midnight after overtime and nobody was waiting for me",
  ja: "残業で深夜に帰ったら、待っている人がいなかった",
  ko: "야근하고 자정에 집에 왔는데 기다리는 사람이 없었다",
};
