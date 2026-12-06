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

// Connectives carry no fact: they only join the visitor's own words, so the
// rewrite can never add a scene, a duration, a cause or a reassurance.
// (D01: a rewrite that said "late at night", "empty too long" or "not you
// overreacting" for "I worked late again and came home to an empty flat"
// invented facts the site's identity forbids.)
const JOIN: Record<Lang, { and: string; then: string; so: string; at: string }> = {
  zh: { and: "，也", then: "，然后", so: "，于是", at: "时" },
  en: { and: ", and ", then: ", then ", so: ", so ", at: " when " },
  ja: { and: "、そして", then: "、それから", so: "、だから", at: "とき" },
  ko: { and: ", 그리고 ", then: ", 그러고 나서 ", so: ", 그래서 ", at: " 때 " },
};

const SUFFIX = /[。！？!?.…，,、；;：:\s]+$/;

function clause(text: string): string {
  return text.trim().replace(SUFFIX, "");
}

function clean(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

function cap(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** The visitor's own sentence(s), split at what they wrote, nothing added. */
function parts(text: string): string[] {
  return text
    .split(/(?<=[。！？!?；;])\s*|(?<=\.)\s+(?=[A-Z])/)
    .map(clause)
    .filter((p) => p.length > 0);
}

/**
 * Say the visitor's own sentence back, joined with neutral connectives only
 * ("，也", ", and", "，然后"). A condition ("...的时候") becomes the head of the
 * sentence, so the subject they wrote answers the same shape. No new fact, no
 * advice, no comfort is ever added; the visitor can edit the line before it is
 * drawn into the card.
 */
export function rewriteOf(raw: string, lang: Lang): string {
  const text = clean(raw).replace(SUFFIX, "");
  if (!text) return "";
  const segs = parts(text);
  const join = JOIN[lang];

  if (segs.length >= 2) {
    let head = segs[0];
    const rest = segs.slice(1);
    if (lang === "zh" || lang === "ja") {
      if (/(的时候|时|なら|たら)$/.test(head)) return `${head}${rest.join(join.then)}`;
      return `${head}${rest.map((r) => join.and + r).join("")}`;
    }
    if (lang === "ko") {
      return `${segs.join(join.and)}`;
    }
    const first = cap(head);
    return `${first}${rest.map((r) => join.and + r).join("")}`;
  }

  const one = segs[0];
  if (!one) return text;

  // One sentence: turn the visitor's scene condition into the head of the same
  // shape where their own words allow it (zh "加班到深夜回家" + "屋里没人等我").
  const scene = one.match(/^(.+?(?:的时候|时))([^，,。]{2,})$/) ;
  if ((lang === "zh" || lang === "ja") && scene) {
    return `${scene[1]}，${scene[2]}`;
  }
  const enScene = one.match(/^(when .+?|after .+?),? (i .+|my .+|we .+)$/i);
  if (lang === "en" && enScene) {
    return `${cap(enScene[1])}, ${enScene[2]}`;
  }
  const koScene = one.match(/^(.+?(?:는데|때)) ([^.]+)$/);
  if (lang === "ko" && koScene) {
    return `${koScene[1]}, ${koScene[2]}`;
  }
  return lang === "en" ? cap(one) : one;
}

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

  const rewrite = rewriteOf(text, lang);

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
