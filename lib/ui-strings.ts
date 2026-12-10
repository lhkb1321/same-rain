// Every word the site's own code writes for a visitor.
//
// Page copy lives in content/*.json and is rendered from there; this file holds
// the words that belong to controls, states, errors and the chrome, so a label
// is written once and every page says the same thing. The page's language is
// Simplified Chinese (the approved copy); the tool answers in the language the
// visitor wrote in — English, Chinese, Japanese or Korean — and its controls
// follow the page's language.

export type ToolStrings = {
  label: string;
  placeholder: string;
  hint: string;
  languages: string;
  example: string;
  exampleText: string;
  primaryIdle: string;
  primaryReady: string;
  primaryWorking: string;
  errEmpty: string;
  errShort: string;
  errLong: string;
  counter: string;
  feelingLabel: string;
  echoLabel: string;
  todayLabel: string;
  matchesTitle: string;
  matchesOne: string;
  matchesNone: string;
  matchesPending: string;
  matchSource: string;
  matchWork: string;
  downloadCard: string;
  drawing: string;
  cardAlt: string;
  cardCaptionIdle: string;
  cardCaptionResult: string;
  savedLocal: string;
  advanced: string;
  advancedHint: string;
  cardTitleLabel: string;
  cardTitlePlaceholder: string;
  rewriteLabel: string;
  rewritePlaceholder: string;
  toneLabel: string;
  paceLabel: string;
  densityLabel: string;
  toneOptions: { value: string; label: string }[];
  paceOptions: { value: string; label: string }[];
  densityOptions: { value: string; label: string }[];
  drawCard: string;
  startOver: string;
};

export type UiStrings = {
  lang: string;
  skip: string;
  menu: string;
  close: string;
  mainNav: string;
  homeLink: string;
  footerNoteLabel: string;
  tool: ToolStrings;
  journal: {
    title: string;
    empty: string;
    emptyBody: string;
    clear: string;
    clearConfirm: string;
    remove: string;
    entryMeta: string;
    saved: string;
    count: string;
    writeNow: string;
  };
  contact: {
    name: string;
    nameHint: string;
    email: string;
    emailHint: string;
    topic: string;
    topicOptions: { value: string; label: string }[];
    message: string;
    messageHint: string;
    submit: string;
    sending: string;
    sent: string;
    failed: string;
    required: string;
    emailInvalid: string;
    messageShort: string;
  };
  viewTool: string;
  backToTool: string;
  faqTitle: string;
  checkDate: string;
  homeClosingTitle: string;
  homeClosingLede: string;
  otherLanguagesLabel: string;
  journalClosingTitle: string;
  journalClosingLede: string;
};

type Opts = { value: string; label: string }[];
const options = (night: string, dusk: string, deep: string): Opts => [
  { value: "night", label: night },
  { value: "dusk", label: dusk },
  { value: "deep", label: deep },
];
const paces = (still: string, steady: string, heavy: string): Opts => [
  { value: "still", label: still },
  { value: "steady", label: steady },
  { value: "heavy", label: heavy },
];
const densities = (sparse: string, even: string, dense: string): Opts => [
  { value: "sparse", label: sparse },
  { value: "even", label: even },
  { value: "dense", label: dense },
];

const zh: UiStrings = {
  lang: "zh",
  skip: "跳到正文",
  menu: "菜单",
  close: "关闭",
  mainNav: "主导航",
  homeLink: "Same Rain 首页",
  footerNoteLabel: "关于这个站",
  tool: {
    label: "你的心事",
    placeholder: "写一句此刻心里的事，写什么都行。",
    hint: "1 到 200 字。写下的字留在你的浏览器里。",
    languages: "可以用中文、English、日本語、한국어 写——回应会用你写的语言回你。",
    example: "不知道说什么？看一个例子",
    exampleText: "又加班到很晚，回家只有一间空房子。没有人等我。",
    primaryIdle: "先写下一句心事",
    primaryReady: "说给我听",
    primaryWorking: "正在本机读这句心事…",
    errEmpty: "先写一句：上面的框还是空的。",
    errShort: "先写下一句吧，一个字也算。",
    errLong: "超过 20000 字了。只留下最想说的那一段吧。",
    counter: "字",
    feelingLabel: "这句话听起来",
    echoLabel: "你自己的词",
    todayLabel: "今天能做的一件事",
    matchesTitle: "相似的处境",
    matchesOne: "条来自心事库",
    matchesNone: "心事库里暂时没有足够接近的一条。你这句话本身仍然站得住。",
    matchesPending: "写下这一句之后，会在这里出现三条约在同样处境里的心声，每条都带出处。",
    matchSource: "收录于",
    matchWork: "读原文",
    downloadCard: "下载这张图（PNG）",
    drawing: "正在画你的图…",
    cardAlt: "一扇夜里淋着雨的窗，颜色取你写下的那句话，玻璃上是你自己开头的那几个字。",
    cardCaptionIdle: "窗就是你的图：一扇雨夜的窗，1080 × 1350。",
    cardCaptionResult: "你的图，在你的浏览器里用你自己的话画成。",
    savedLocal: "已存进这台设备上的心事档案。",
    advanced: "更多设置",
    advancedHint: "这里全部可以不填，不填也能读。",
    cardTitleLabel: "情绪命名",
    cardTitlePlaceholder: "留空就用引擎找到的那个词",
    rewriteLabel: "改写后的那一句",
    rewritePlaceholder: "可选——引擎只会重复你写下的字",
    toneLabel: "色调",
    paceLabel: "走向",
    densityLabel: "密度",
    toneOptions: options("夜", "暮", "深水"),
    paceOptions: paces("静", "稳", "沉"),
    densityOptions: densities("疏", "匀", "密"),
    drawCard: "画进卡片",
    startOver: "重新写一句",
  },
  journal: {
    title: "心事档案",
    empty: "这里还空着。",
    emptyBody: "你每完成一次，句子、回应、图和相似条目就写在这里，只在这台设备上。写一句就会出现。",
    clear: "清空整个档案",
    clearConfirm: "删除这台设备上所有记录？删掉就找不回来了。",
    remove: "删除这一条",
    entryMeta: "记于",
    saved: "条记录只存在这个浏览器里——没有账号，也不会同步。",
    count: "条记录",
    writeNow: "现在写一句",
  },
  contact: {
    name: "你的称呼",
    nameHint: "可以不填。",
    email: "你的邮箱",
    emailHint: "只用来回信，不会显示在站内。",
    topic: "关于什么",
    topicOptions: [
      { value: "general", label: "其他事情" },
      { value: "report", label: "举报一条心事条目" },
      { value: "bug", label: "站点哪里坏了" },
      { value: "privacy", label: "隐私与删除请求" },
    ],
    message: "留言",
    messageHint: "用平常的话写就行。如果你此刻正在危机里，请不要等这条留言——支持页面列了会更快接通的热线。",
    submit: "发送留言",
    sending: "正在发送…",
    sent: "已存下。每条留言我们都会看，回信会寄到你留的邮箱。",
    failed: "这次没发出去。过一会儿再试，或用页脚里的邮箱。",
    required: "这一项要填。",
    emailInvalid: "这看起来不像一个邮箱地址。",
    messageShort: "再多写几个字吧。",
  },
  viewTool: "写一句心事",
  backToTool: "回到文本框",
  faqTitle: "常见问题",
  checkDate: "核查日期",
  homeClosingTitle: "下一句，写在这里",
  homeClosingLede: "你读完的这一刻，心里也许正好有一句。回到上面的框，写下来就行。",
  otherLanguagesLabel: "其他语言：",
  journalClosingTitle: "写一句，档案就多一条",
  journalClosingLede: "档案里的每一条，都是先在文本框里写下的那一句。",
};

const en: UiStrings = {
  lang: "en",
  skip: "Skip to content",
  menu: "Menu",
  close: "Close",
  mainNav: "Main",
  homeLink: "Same Rain, home",
  footerNoteLabel: "About this site",
  tool: {
    label: "Your note",
    placeholder: "One sentence about right now. Anything at all.",
    hint: "1–200 characters. It stays in this browser.",
    languages: "Write in English, Chinese, Japanese or Korean — the reply comes back in your own language.",
    example: "Show me an example",
    exampleText: "I worked late again and came home to an empty flat. Nobody was waiting up.",
    primaryIdle: "Write a line first",
    primaryReady: "Read it back to me",
    primaryWorking: "Reading it in this browser…",
    errEmpty: "Write a line first — the box above is still empty.",
    errShort: "Write your line first: one character is enough.",
    errLong: "That is over 20,000 characters. Trim it to the part that matters most.",
    counter: "characters",
    feelingLabel: "What this sounds like",
    echoLabel: "Your own words",
    todayLabel: "For today",
    matchesTitle: "Similar situations",
    matchesOne: "voices from the library",
    matchesNone: "Nothing close in the library yet. Your line still stands on its own.",
    matchesPending: "Once you write a line, three voices that sit in the same place will appear here, each with its source.",
    matchSource: "recorded",
    matchWork: "Read the original",
    downloadCard: "Download the picture (PNG)",
    drawing: "Drawing your picture…",
    cardAlt: "A rain-streaked window at night in the colours of what you wrote, with your own opening words on the glass.",
    cardCaptionIdle: "The window is where your picture lands — a rain-streaked pane at night, 1080 × 1350.",
    cardCaptionResult: "Your picture, drawn in this browser from your own words.",
    savedLocal: "Saved to your journal on this device.",
    advanced: "More settings",
    advancedHint: "Everything here is optional; the reading works without it.",
    cardTitleLabel: "Feeling, renamed",
    cardTitlePlaceholder: "Leave empty to use the word the engine found",
    rewriteLabel: "Your sentence, in your own words",
    rewritePlaceholder: "Optional — the engine only ever repeats what you wrote",
    toneLabel: "Tone",
    paceLabel: "Pace",
    densityLabel: "Density",
    toneOptions: options("Night", "Dusk", "Deep water"),
    paceOptions: paces("Still", "Steady", "Heavy"),
    densityOptions: densities("Sparse", "Even", "Dense"),
    drawCard: "Draw it into the window",
    startOver: "Start over",
  },
  journal: {
    title: "Your journal",
    empty: "Nothing kept yet.",
    emptyBody: "Every reading you finish is written here, on this device only. Write a line and it will show up.",
    clear: "Clear the whole journal",
    clearConfirm: "Delete every entry on this device? This cannot be undone.",
    remove: "Delete this entry",
    entryMeta: "Kept",
    saved: "entries are stored in this browser only — no account, no sync.",
    count: "entries",
    writeNow: "Write a line now",
  },
  contact: {
    name: "Your name",
    nameHint: "Optional.",
    email: "Your email",
    emailHint: "Only so we can reply. Never shown on the site.",
    topic: "What is this about",
    topicOptions: [
      { value: "general", label: "Something else" },
      { value: "report", label: "Report a library entry" },
      { value: "bug", label: "Something on the site is broken" },
      { value: "privacy", label: "A privacy or deletion request" },
    ],
    message: "Message",
    messageHint: "Plain words are fine. Please do not paste a crisis you are in the middle of — the support page lists phone lines that answer faster.",
    submit: "Send the message",
    sending: "Sending…",
    sent: "Stored. We read every message; replies go to the email you gave.",
    failed: "That did not go through. Try again in a moment, or use the address in the footer.",
    required: "This field is needed.",
    emailInvalid: "That does not look like an email address.",
    messageShort: "A couple more words, please.",
  },
  viewTool: "Write a line",
  backToTool: "Back to the box",
  faqTitle: "Questions people ask",
  checkDate: "Checked",
  homeClosingTitle: "Write the next line here",
  homeClosingLede: "Something you read above may have matched a line you have not put down yet. Go back to the box and write it.",
  otherLanguagesLabel: "Read this in",
  journalClosingTitle: "Write one line and the file grows by one",
  journalClosingLede: "Every entry here began as a sentence typed into the box on the home page.",
};

const ja: UiStrings = {
  lang: "ja",
  skip: "本文へ",
  menu: "メニュー",
  close: "閉じる",
  mainNav: "メインメニュー",
  homeLink: "Same Rain ホーム",
  footerNoteLabel: "このサイトについて",
  tool: {
    label: "いまの気持ち",
    placeholder: "いま心にあることを一文だけ。何でもかまいません。",
    hint: "1〜200文字。書いた言葉はこのブラウザーの中に残ります。",
    languages: "中文・English・日本語・한국어 のどれで書いても、返事はその言語で返ります。",
    example: "何を書けばいい？例を見る",
    exampleText: "また残業で、帰ったら空っぽの部屋だった。待っていてくれる人はいない。",
    primaryIdle: "まず一文書いてください",
    primaryReady: "聞いてほしい",
    primaryWorking: "この端末で読んでいます…",
    errEmpty: "まず一文を。上の欄がまだ空です。",
    errShort: "まず一行だけ書いてください。一文字でも大丈夫です。",
    errLong: "20000文字を超えました。いちばん残したいところだけにしてください。",
    counter: "文字",
    feelingLabel: "この一文は",
    echoLabel: "あなた自身の言葉",
    todayLabel: "今日できること",
    matchesTitle: "似た状況",
    matchesOne: "件の記録",
    matchesNone: "いまは近い記録が見つかりませんでした。この一文はそれだけで十分に残ります。",
    matchesPending: "一文を書くと、同じ場所にいる三つの声がここに出ます。どれも出典つきです。",
    matchSource: "収録",
    matchWork: "原文を読む",
    downloadCard: "この画像を保存（PNG）",
    drawing: "画像を描いています…",
    cardAlt: "夜の雨の窓。色はあなたが書いた言葉から、ガラスには書き出しの数文字。",
    cardCaptionIdle: "窓があなたの画像になります。雨の夜の窓、1080 × 1350。",
    cardCaptionResult: "あなたの言葉から、このブラウザーで描いた画像です。",
    savedLocal: "この端末の記録に保存しました。",
    advanced: "詳細設定",
    advancedHint: "ここはすべて任意です。空のままでも読めます。",
    cardTitleLabel: "気持ちの名前",
    cardTitlePlaceholder: "空欄ならエンジンが見つけた言葉を使います",
    rewriteLabel: "書き直した一文",
    rewritePlaceholder: "任意——エンジンは書かれた言葉を繰り返すだけです",
    toneLabel: "色調",
    paceLabel: "流れ",
    densityLabel: "密度",
    toneOptions: options("夜", "夕暮れ", "深い水"),
    paceOptions: paces("静か", "穏やか", "重く"),
    densityOptions: densities("疎", "均一", "密"),
    drawCard: "カードに描く",
    startOver: "書き直す",
  },
  journal: {
    title: "心の記録",
    empty: "まだ何もありません。",
    emptyBody: "一度読み終えると、言葉・返事・画像・似た記録がここに残ります。この端末だけに。一文書けば表示されます。",
    clear: "記録をすべて消す",
    clearConfirm: "この端末の記録をすべて削除しますか？元には戻せません。",
    remove: "この記録を削除",
    entryMeta: "記録日",
    saved: "件の記録はこのブラウザーの中だけにあります。アカウントも同期もありません。",
    count: "件",
    writeNow: "いま一文書く",
  },
  contact: {
    name: "お名前",
    nameHint: "任意です。",
    email: "メールアドレス",
    emailHint: "返信のためだけに使います。サイトには表示しません。",
    topic: "内容",
    topicOptions: [
      { value: "general", label: "その他" },
      { value: "report", label: "記録の通報" },
      { value: "bug", label: "サイトの不具合" },
      { value: "privacy", label: "プライバシー・削除の依頼" },
    ],
    message: "メッセージ",
    messageHint: "ふつうの言葉で大丈夫です。いま危機の中にいる場合は、このフォームを待たずに、サポートページの相談窓口へ。",
    submit: "送信する",
    sending: "送信中…",
    sent: "保存しました。すべて目を通し、返信はご記入のメールアドレスへ。",
    failed: "送信できませんでした。少し経ってからもう一度、またはフッターのアドレスへ。",
    required: "この項目は必要です。",
    emailInvalid: "メールアドレスの形式ではないようです。",
    messageShort: "もう少しだけ書いてください。",
  },
  viewTool: "一文書く",
  backToTool: "入力欄へ戻る",
  faqTitle: "よくある質問",
  checkDate: "確認日",
  homeClosingTitle: "次の一行はここに",
  homeClosingLede: "読み終えた今、言えていない一行があるかもしれません。上の枠に戻って書いてください。",
  otherLanguagesLabel: "他の言語で読む：",
  journalClosingTitle: "一行書けば、記録が一つ増える",
  journalClosingLede: "ここにある記録は、どれも入力欄に書いた一行から始まっています。",
};

const ko: UiStrings = {
  lang: "ko",
  skip: "본문으로",
  menu: "메뉴",
  close: "닫기",
  mainNav: "주 메뉴",
  homeLink: "Same Rain 홈",
  footerNoteLabel: "이 사이트에 대해",
  tool: {
    label: "지금의 마음",
    placeholder: "지금 마음에 있는 것을 한 문장으로. 무엇이든 좋습니다.",
    hint: "1~200자. 쓴 문장은 이 브라우저에 남습니다.",
    languages: "中文·English·日本語·한국어 어느 언어로 써도 답은 그 언어로 돌아옵니다.",
    example: "무슨 말을 써야 할지 모르겠다면 예시 보기",
    exampleText: "또 야근하고 돌아온 집은 텅 빈 방이었다. 기다리는 사람은 없었다.",
    primaryIdle: "먼저 한 문장 써 주세요",
    primaryReady: "들려주세요",
    primaryWorking: "이 기기에서 읽는 중…",
    errEmpty: "먼저 한 문장을. 위 칸이 아직 비어 있습니다.",
    errShort: "먼저 한 줄만 적어 주세요. 한 글자라도 괜찮습니다.",
    errLong: "20000자를 넘었습니다. 가장 남기고 싶은 부분만 적어 주세요.",
    counter: "자",
    feelingLabel: "이 문장은",
    echoLabel: "당신의 말로",
    todayLabel: "오늘 할 수 있는 일",
    matchesTitle: "비슷한 처지",
    matchesOne: "개의 기록",
    matchesNone: "지금은 가까운 기록이 없습니다. 이 문장만으로도 충분히 남습니다.",
    matchesPending: "한 문장을 쓰면 같은 자리에 있는 세 목소리가 여기에 나옵니다. 모두 출처가 붙습니다.",
    matchSource: "수록",
    matchWork: "원문 읽기",
    downloadCard: "이 그림 내려받기 (PNG)",
    drawing: "그림을 그리는 중…",
    cardAlt: "밤에 비가 내리는 창. 색은 당신이 쓴 문장에서, 유리에는 첫 몇 글자.",
    cardCaptionIdle: "창이 당신의 그림이 됩니다. 비 내리는 밤의 창, 1080 × 1350.",
    cardCaptionResult: "당신의 문장으로 이 브라우저에서 그린 그림입니다.",
    savedLocal: "이 기기의 마음 기록에 저장했습니다.",
    advanced: "자세한 설정",
    advancedHint: "여기는 모두 선택 사항입니다. 비워 두어도 읽습니다.",
    cardTitleLabel: "감정 이름",
    cardTitlePlaceholder: "비워 두면 엔진이 찾은 단어를 씁니다",
    rewriteLabel: "다시 쓴 한 문장",
    rewritePlaceholder: "선택 — 엔진은 쓴 문장을 되풀이할 뿐입니다",
    toneLabel: "색조",
    paceLabel: "흐름",
    densityLabel: "밀도",
    toneOptions: options("밤", "황혼", "깊은 물"),
    paceOptions: paces("고요", "차분", "무겁게"),
    densityOptions: densities("성기게", "고르게", "빽빽하게"),
    drawCard: "카드에 그리기",
    startOver: "다시 쓰기",
  },
  journal: {
    title: "마음 기록",
    empty: "아직 아무것도 없습니다.",
    emptyBody: "한 번 마치면 문장·답·그림·비슷한 기록이 여기에 남습니다. 이 기기에만. 한 문장 쓰면 나타납니다.",
    clear: "기록 모두 지우기",
    clearConfirm: "이 기기의 기록을 모두 지울까요? 되돌릴 수 없습니다.",
    remove: "이 기록 지우기",
    entryMeta: "기록일",
    saved: "개의 기록은 이 브라우저에만 있습니다. 계정도 동기화도 없습니다.",
    count: "개 기록",
    writeNow: "지금 한 문장 쓰기",
  },
  contact: {
    name: "이름",
    nameHint: "선택 사항입니다.",
    email: "이메일",
    emailHint: "답장에만 씁니다. 사이트에 표시하지 않습니다.",
    topic: "무엇에 관한 것인가요",
    topicOptions: [
      { value: "general", label: "그 밖의 일" },
      { value: "report", label: "기록 신고" },
      { value: "bug", label: "사이트 오류" },
      { value: "privacy", label: "개인정보·삭제 요청" },
    ],
    message: "메시지",
    messageHint: "평소 쓰는 말로 괜찮습니다. 지금 위기 상황이라면 이 양식을 기다리지 말고 지원 페이지의 전화 안내를 보세요.",
    submit: "보내기",
    sending: "보내는 중…",
    sent: "저장했습니다. 모든 메시지를 읽고, 답장은 남긴 이메일로 보냅니다.",
    failed: "보내지 못했습니다. 잠시 뒤 다시 시도하거나 아래 푸터의 주소를 써 주세요.",
    required: "이 항목은 필요합니다.",
    emailInvalid: "이메일 주소 형식이 아닌 것 같습니다.",
    messageShort: "조금만 더 써 주세요.",
  },
  viewTool: "한 문장 쓰기",
  backToTool: "입력 칸으로",
  faqTitle: "자주 묻는 질문",
  checkDate: "확인일",
  homeClosingTitle: "다음 문장은 여기에",
  homeClosingLede: "읽고 나니 아직 꺼내지 못한 한 문장이 떠오를 수 있습니다. 위의 입력란으로 돌아가 적어 보세요.",
  otherLanguagesLabel: "다른 언어로 읽기:",
  journalClosingTitle: "한 줄 쓰면 기록이 하나 늘어납니다",
  journalClosingLede: "이 기록의 모든 항목은 입력란에 적은 한 줄에서 시작했습니다.",
};

const table: Record<string, UiStrings> = { zh, en, ja, ko };

/** The strings for a language; the site's language, English, is the default. */
export function uiStringsFor(language?: string | null): UiStrings {
  if (!language) return en;
  const key = language.split("-")[0].toLowerCase();
  return table[key] ?? en;
}

/** The four languages the site reads a note in, named in their own language. */
const LANGUAGE_NAMES: Record<string, { lang: string; label: string }> = {
  en: { lang: "en", label: "English" },
  zh: { lang: "zh", label: "Chinese" },
  ja: { lang: "ja", label: "Japanese" },
  ko: { lang: "ko", label: "Korean" },
};

/**
 * The other languages the same note can be read in, so a visitor in the US,
 * Japan or Korea sees that the site is not English-only: each one is the same
 * page with the note box ready in that language (`/?note-lang=<lang>`), and the
 * reply, the feeling picture and the similar notes all come back in it.
 */
export function languagesFor(
  language?: string | null,
): { lang: string; label: string; href: string }[] {
  const current = (language ?? "en").split("-")[0].toLowerCase();
  return Object.values(LANGUAGE_NAMES)
    .filter((entry) => entry.lang !== current)
    .map((entry) => ({ ...entry, href: `/?note-lang=${entry.lang}` }));
}

export const uiStrings = en;
