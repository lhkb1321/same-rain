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
    zh: ["你说的是回到家、屋里没有人的那一刻", "那一刻是什么滋味，你自己最清楚"],
    en: ["you are describing coming home to a place with nobody in it", "how that moment feels is something you know yourself"],
    ja: ["家に帰って、誰もいない部屋に入った瞬間のことですね", "その瞬間がどんな味だったかは、あなた自身がいちばん知っています"],
    ko: ["집에 돌아왔는데 아무도 없는 방에 들어선 순간을 말하고 있네요", "그 순간이 어떤 느낌이었는지는 당신이 가장 잘 압니다"],
  },
  overwork: {
    zh: ["你说的是工作一直压着、人一天天被用没了", "累到那样是什么感觉，你自己清楚"],
    en: ["you are describing work that keeps pressing on you", "what tiredness feels like at that point is yours to say"],
    ja: ["仕事がずっと押しかけてくることを言っていますね", "その疲れがどんなものかは、あなた自身が知っています"],
    ko: ["일이 계속 밀려오는 것을 말하고 있네요", "그 피로가 어떤 것인지는 당신이 알고 있습니다"],
  },
  "family-call": {
    zh: ["你说的是给家里打电话、有话没说出口的那一次", "没说出口的那句是什么，只有你知道"],
    en: ["you are describing a call home where something stayed unsaid", "what that sentence was is yours to know"],
    ja: ["家に電話して、言わずに終わったことがあったということですね", "言えなかった言葉が何だったかは、あなただけが知っています"],
    ko: ["집에 전화했는데 하지 못한 말이 있었던 일을 말하고 있네요", "하지 못한 그 말이 무엇이었는지는 당신만 압니다"],
  },
  "left-behind": {
    zh: ["你说的是别人有了去处、自己还站在原地", "站在原地时是什么感受，你自己知道"],
    en: ["you are describing others moving on while you stand where you are", "how that feels from where you stand is yours to say"],
    ja: ["ほかの人が進んでいくなかで、自分だけが同じ場所に立っていることですね", "その場に立っている感じは、あなた自身が知っています"],
    ko: ["다른 사람들은 나아가는데 나만 제자리에 서 있는 것을 말하고 있네요", "그 자리에 서 있는 느낌은 당신이 압니다"],
  },
  goodbye: {
    zh: ["你说的是一个人从你的日子里退了出去", "他走后空出来的那一块是什么样子，只有你知道"],
    en: ["you are describing someone stepping out of your days", "what the space they leave looks like is yours to know"],
    ja: ["ある人があなたの日々から退いていったことですね", "その人が去ったあとの空白がどんなものかは、あなた自身が知っています"],
    ko: ["한 사람이 당신의 하루에서 물러난 일을 말하고 있네요", "그 사람이 떠난 자리가 어떤지는 당신이 압니다"],
  },
  waiting: {
    zh: ["你说的是结果还没下来、心一直吊着的这段时间", "吊着的时候是什么滋味，你自己知道"],
    en: ["you are describing the time before an answer arrives, with your mind hanging on it", "what that waiting feels like is yours to say"],
    ja: ["結果が出る前の、宙に吊られたような時間のことですね", "その待ち時間がどんなものかは、あなた自身が知っています"],
    ko: ["결과가 나오기 전, 마음이 매달려 있는 시간을 말하고 있네요", "그 기다림이 어떤 것인지는 당신이 압니다"],
  },
  illness: {
    zh: ["你说的是身体出问题、日子被它按了暂停", "身体不舒服时是什么感受，你自己最清楚"],
    en: ["you are describing a body that stopped your days", "what it feels like in that body is yours to say"],
    ja: ["体の具合で日常が止まってしまったことですね", "その体がどんな感じかは、あなた自身がいちばん知っています"],
    ko: ["몸 때문에 하루가 멈춰 버린 일을 말하고 있네요", "그 몸이 어떤 느낌인지는 당신이 가장 잘 압니다"],
  },
  "self-doubt": {
    zh: ["你说的是觉得自己不够好的那一刻", "那句话是你对自己说的，是什么分量只有你知道"],
    en: ["you are describing the moment you judged yourself not good enough", "that sentence is your own, and its weight is yours to know"],
    ja: ["自分はふさわしくないと思った瞬間のことですね", "その言葉がどれだけ重いかは、あなた自身が知っています"],
    ko: ["자신이 부족하다고 느낀 순간을 말하고 있네요", "그 말이 얼마나 무거운지는 당신이 압니다"],
  },
  "move-away": {
    zh: ["你说的是离开熟悉的地方、在新的城市里重新开始", "在新地方是什么滋味，你自己知道"],
    en: ["you are describing leaving somewhere familiar to start again in a new city", "what that new place feels like is yours to say"],
    ja: ["慣れた場所を離れ、新しい街でやり直していることですね", "新しい場所がどんな感じかは、あなた自身が知っています"],
    ko: ["익숙한 곳을 떠나 새 도시에서 다시 시작하는 것을 말하고 있네요", "새로운 곳이 어떤 느낌인지는 당신이 압니다"],
  },
  lost: {
    zh: ["你说的是站在路口、还没想清楚往哪走", "站在路口是什么感受，只有你知道"],
    en: ["you are describing standing at a fork without knowing which way", "what standing there feels like is yours to say"],
    ja: ["分かれ道に立って、どちらへ行くか決めかねていることですね", "その場に立つ感じは、あなた自身が知っています"],
    ko: ["갈림길에 서서 어디로 갈지 아직 모르는 것을 말하고 있네요", "그 자리에 서 있는 느낌은 당신이 압니다"],
  },
  silence: {
    zh: ["你说的是有话说不出口、也没有人问起", "没被问起的时候是什么滋味，你自己知道"],
    en: ["you are describing something you could not say and nobody asked about", "what that silence is like is yours to say"],
    ja: ["言えずに終わって、誰にも聞かれなかったことですね", "その静けさがどんなものかは、あなた自身が知っています"],
    ko: ["말하지 못했고 아무도 묻지 않은 일을 말하고 있네요", "그 침묵이 어떤 것인지는 당신이 압니다"],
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
    ? `「${core}」——${event}。${feel}`
    : lang === "ja"
      ? `「${core}」——${event}。${feel}`
      : lang === "ko"
        ? `「${core}」——${event}. ${feel}`
        : `"${core}" — ${event}. ${feel}`;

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
