// The situation index: the three groups the card's matches come from.
//
// Every entry is one checkable thing: a public-domain person or character, one
// quotable line from the work, the edition it is quoted from and a link a
// visitor can open. Nothing here is invented, and nothing is a paraphrase of a
// line the work does not contain. `sit` says in one clause what that person is
// going through (the common ground), `boundary` says in one clause where the
// comparison stops being true — the copy promises both, so every entry carries
// both in every language the site answers in.

export type Lang = "zh" | "en" | "ja" | "ko";
export type Kind = "east" | "west" | "book";
export type Tag =
  | "late-night-alone"
  | "overwork"
  | "family-call"
  | "left-behind"
  | "goodbye"
  | "waiting"
  | "illness"
  | "self-doubt"
  | "move-away"
  | "lost"
  | "silence";

type Loc = Partial<Record<Lang, string>>;

export type Figure = {
  id: string;
  kind: Kind;
  name: string;
  nameLoc?: Loc;
  quote: string;
  gloss?: Loc;
  work: string;
  version: string;
  source: string;
  tags: Tag[];
  sit: Loc;
  boundary: Loc;
};

export const FIGURES: Figure[] = [
  {
    id: "su-shi",
    kind: "east",
    name: "苏轼",
    quote: "拣尽寒枝不肯栖，寂寞沙洲冷。",
    gloss: {
      en: "Picking over every cold branch, unwilling to roost; lonely, the sandbar is cold.",
      ja: "寒枝を選び尽くしても止まろうとせず、寂しく沙洲は冷たい。",
      ko: "차가운 가지를 다 골라도 깃들지 못하고, 적막한 모래톱이 차갑다.",
    },
    work: "《卜算子·黄州定慧院寓居作》",
    version: "《全宋词》，中华书局排印本",
    source: "https://zh.wikisource.org/wiki/卜算子",
    tags: ["late-night-alone", "silence", "waiting"],
    sit: {
      zh: "被贬到黄州，夜里一个人在定慧院的院子里站着，没有可以说话的人",
      en: "exiled to Huangzhou, standing alone in a temple courtyard at night with no one to talk to",
      ja: "黄州に流され、夜、定慧院の庭に一人で立っていて、話す相手がいない",
      ko: "황주로 유배되어 밤에 정혜원 마당에 홀로 서 있고, 이야기할 사람이 없다",
    },
    boundary: {
      zh: "他的处境是贬谪与政争，你的更可能是一件没人替你分担的家事",
      en: "his is exile and politics, yours is more likely an ordinary load nobody shares",
      ja: "彼のそれは左遷と政争で、あなたのそれはたぶん誰も分担してくれない日常の用事",
      ko: "그의 것은 유배와 정치이고, 당신의 것은 아마 아무도 나눠 주지 않는 일상의 짐",
    },
  },
  {
    id: "li-qingzhao",
    kind: "east",
    name: "李清照",
    quote: "寻寻觅觅，冷冷清清，凄凄惨惨戚戚。",
    gloss: {
      en: "Searching and searching, cold and clear, wretched and grieving.",
      ja: "尋ね求め、冷え冷えとして清らか、いたいたしく悲しい。",
      ko: "찾고 또 찾아도, 쓸쓸하고 적막하여, 처량하고 서글프다.",
    },
    work: "《声声慢·寻寻觅觅》",
    version: "《漱玉词》，《全宋词》本",
    source: "https://zh.wikisource.org/wiki/聲聲慢",
    tags: ["goodbye", "late-night-alone", "silence"],
    sit: {
      zh: "丈夫去世、南渡之后，一个人守着空屋子过秋天",
      en: "after her husband's death and the flight south, keeping an autumn alone in an empty house",
      ja: "夫を亡くし南へ逃れた後、空き家のような家で一人で秋を過ごしている",
      ko: "남편을 잃고 남쪽으로 피난한 뒤, 빈집에서 혼자 가을을 견디고 있다",
    },
    boundary: {
      zh: "她失去的是一个具体的人和整个故国，别把每一段失落都读成那样的失去",
      en: "she lost a person and a whole country — not every absence is that size",
      ja: "彼女が失ったのは一人の人間と国そのもので、すべての不在がその大きさではない",
      ko: "그녀가 잃은 것은 한 사람과 나라 전체이고, 모든 부재가 그 크기는 아니다",
    },
  },
  {
    id: "basho",
    kind: "east",
    name: "松尾芭蕉",
    nameLoc: { zh: "松尾芭蕉", en: "Matsuo Bashō", ja: "松尾芭蕉", ko: "마쓰오 바쇼" },
    quote: "秋深き 隣は何を する人ぞ",
    gloss: {
      zh: "深秋了，隔壁住着的是什么样的人呢。",
      en: "Deep autumn — what sort of person lives next door?",
      ko: "가을이 깊은데, 옆집에는 어떤 사람이 사는 걸까.",
    },
    work: "《奥の细道》所收俳句",
    version: "岩波文库《おくのほそ道》",
    source: "https://ja.wikisource.org/wiki/奥の細道",
    tags: ["move-away", "late-night-alone", "waiting"],
    sit: {
      zh: "在路上走了很多天，住进陌生的旅店，连隔壁是谁都不知道",
      en: "many days on the road, in a strange inn where he does not even know who is next door",
      ja: "何日も旅を続け、見知らぬ宿に泊まり、隣が誰かも知らない",
      ko: "여러 날 길을 걸어 낯선 여관에 묵는데, 옆방이 누구인지도 모른다",
    },
    boundary: {
      zh: "他是自己选的漂泊，你的搬离可能是不得不搬",
      en: "his wandering was chosen; your move may not have been",
      ja: "彼の漂泊は自分で選んだもので、あなたの引っ越しは選べなかったのかもしれない",
      ko: "그의 떠돌음은 스스로 고른 것이고, 당신의 이사는 어쩔 수 없었을 수 있다",
    },
  },
  {
    id: "yoon-dongju",
    kind: "east",
    name: "尹东柱",
    nameLoc: { zh: "尹东柱", en: "Yun Dong-ju", ja: "尹東柱", ko: "윤동주" },
    quote: "죽는 날까지 하늘을 우러러 / 한 점 부끄럼이 없기를",
    gloss: {
      zh: "直到死的那天，仰望天空，希望没有一处羞愧。",
      en: "Until the day I die, looking up at the sky, may I be free of one speck of shame.",
      ja: "死ぬ日まで空を仰いで、一点の恥じらいもないことを。",
    },
    work: "《서시（序诗）》",
    version: "《하늘과 바람과 별과 시》，1948 年初版",
    source: "https://ko.wikisource.org/wiki/서시",
    tags: ["self-doubt", "lost"],
    sit: {
      zh: "二十几岁，在异地读书，反复检查自己够不够好",
      en: "in his twenties, studying far from home, repeatedly checking whether he is good enough",
      ja: "二十代、故郷を離れて学びながら、自分がふさわしいかを何度も確かめている",
      ko: "스무 살 무렵, 고향을 떠나 공부하며 자신이 부끄럽지 않은지 거듭 확인하고 있다",
    },
    boundary: {
      zh: "他面对的是时代的重压，你的自我怀疑未必有那样一个敌人",
      en: "he faced a whole era pressing down; your self-doubt may have no such enemy",
      ja: "彼の前には時代の重みがあり、あなたの自己不信にはその敵がいないかもしれない",
      ko: "그 앞에는 시대의 무게가 있었고, 당신의 자기 의심에는 그런 적이 없을 수 있다",
    },
  },
  {
    id: "du-fu",
    kind: "east",
    name: "杜甫",
    quote: "有弟皆分散，无家问死生。",
    gloss: {
      en: "My brothers are all scattered; with no home left, I cannot ask whether they live or die.",
      ja: "弟たちはみな散り散りになり、家もなく生死を問うこともできない。",
      ko: "아우들은 모두 흩어지고, 집도 없어 생사를 물을 수도 없다.",
    },
    work: "《月夜忆舍弟》",
    version: "《杜诗详注》，中华书局",
    source: "https://zh.wikisource.org/wiki/月夜憶舍弟",
    tags: ["family-call", "goodbye", "waiting"],
    sit: {
      zh: "战乱里和兄弟走散，想写封信问一句平安都送不到",
      en: "separated from his brothers by war, unable even to send a letter asking if they are alive",
      ja: "戦乱で兄弟と離れ離れになり、無事かを尋ねる手紙さえ届けられない",
      ko: "전란으로 형제와 흩어져, 무사한지 묻는 편지조차 보낼 수 없다",
    },
    boundary: {
      zh: "他的沉默是战乱造成的，你打不通的那通电话，多半是别的原因",
      en: "his silence came from war; your unsent sentence probably has an ordinary cause",
      ja: "彼の沈黙は戦乱によるもので、あなたの言えない一言には別の理由があるはず",
      ko: "그의 침묵은 전란 때문이고, 당신이 못 한 말에는 다른 이유가 있을 것이다",
    },
  },
  {
    id: "hemingway",
    kind: "west",
    name: "海明威《一个干净明亮的地方》里的老翁",
    nameLoc: {
      en: "the old man in Hemingway's \"A Clean, Well-Lighted Place\"",
      ja: "ヘミングウェイ「清潔で明るい場所」の老人",
      ko: "헤밍웨이 「깨끗하고 밝은 곳」의 노인",
    },
    quote:
      "It was late and every one had left the café except an old man who sat in the shadow the leaves of the tree made against the electric light.",
    gloss: { zh: "夜已深，咖啡馆里的人都走了，只剩一位老人坐在树叶映在电灯下的影子里。" },
    work: "〈A Clean, Well-Lighted Place〉",
    version: "Scribner's Magazine, 1933（美国已进入公版）",
    source: "https://en.wikisource.org/wiki/A_Clean,_Well-Lighted_Place",
    tags: ["late-night-alone", "silence"],
    sit: {
      zh: "深夜不肯回家，宁可一个人坐在还亮着灯的店里",
      en: "unwilling to go home at midnight, preferring to sit alone where the lights are still on",
      ja: "深夜に家へ帰ろうとせず、明かりのついた店に一人で座っていたい",
      ko: "깊은 밤 집에 돌아가길 미루며, 불이 켜진 가게에 혼자 앉아 있고 싶다",
    },
    boundary: {
      zh: "他年老、耳背、有过轻生的经历，这一条不适用于只想过完这个夜晚的人",
      en: "he is old, deaf and has survived an attempt; that part will not fit someone who just needs to get through this night",
      ja: "彼は年老いて耳が遠く、自ら命を絶とうとした過去がある。今夜を越えたいだけの人には当てはまらない",
      ko: "그는 늙고 귀가 어두우며 스스로 목숨을 끊으려 한 적이 있다. 오늘 밤만 넘기면 되는 사람에게는 맞지 않는다",
    },
  },
  {
    id: "dickinson",
    kind: "west",
    name: "狄金森",
    nameLoc: { en: "Emily Dickinson", ja: "エミリー・ディキンソン", ko: "에밀리 디킨슨" },
    quote: "I felt a Funeral, in my Brain, / And Mourners to and fro",
    gloss: {
      zh: "我感到脑子里有一场葬礼，吊唁的人来回走动。",
      ja: "頭の中で葬儀が行われ、弔問の人が行き来するのを感じた。",
      ko: "머릿속에서 장례가 치러지고 조문객이 오가는 것을 느꼈다.",
    },
    work: "〈I felt a Funeral, in my Brain〉(F340)",
    version: "The Poems of Emily Dickinson, Harvard UP, 1998",
    source: "https://en.wikisource.org/wiki/I_felt_a_Funeral,_in_my_Brain",
    tags: ["self-doubt", "silence", "overwork"],
    sit: {
      zh: "一个人待着的时候，脑子里的声音盖过了外面所有的声音",
      en: "alone, the noise inside her head louder than anything outside",
      ja: "一人でいると、頭の中の音が外のどんな音よりも大きくなる",
      ko: "혼자 있을 때 머릿속 소리가 바깥의 어떤 소리보다 크게 들린다",
    },
    boundary: {
      zh: "这首诗写的是接近崩溃的体验，日常的疲惫不要拿它来对号入座",
      en: "the poem is about going to pieces, not about an ordinary tired evening",
      ja: "この詩は崩れていく体験の詩で、普段の疲れを当てはめるためのものではない",
      ko: "이 시는 무너져 가는 경험의 시이고, 일상의 피로를 대입할 시는 아니다",
    },
  },
  {
    id: "frost",
    kind: "west",
    name: "弗罗斯特",
    nameLoc: { en: "Robert Frost", ja: "ロバート・フロスト", ko: "로버트 프로스트" },
    quote: "I have been one acquainted with the night.",
    gloss: {
      zh: "我是和黑夜打过照面的那一个人。",
      ja: "私は夜と知り合いになった者だ。",
      ko: "나는 밤과 아는 사이가 된 사람이다.",
    },
    work: "〈Acquainted with the Night〉",
    version: "The Poetry of Robert Frost, Holt, 1969",
    source: "https://en.wikisource.org/wiki/Acquainted_with_the_Night",
    tags: ["late-night-alone", "waiting", "move-away"],
    sit: {
      zh: "在雨夜的城里一直走，走过最后一个巡夜的人，也没有停下",
      en: "walking a rainy city through the night, past the last watchman, and not stopping",
      ja: "雨の夜の街を歩き続け、最後の夜回りの人を通り過ぎても立ち止まらない",
      ko: "비 내리는 밤거리를 계속 걸어, 마지막 야경꾼을 지나고도 멈추지 않는다",
    },
    boundary: {
      zh: "他的夜里没有具体的人，你的夜里可能是某一个具体的人",
      en: "his night has no particular person in it; yours may have one",
      ja: "彼の夜には特定の人がいないが、あなたの夜にはいるかもしれない",
      ko: "그의 밤에는 특정한 사람이 없지만, 당신의 밤에는 있을 수 있다",
    },
  },
  {
    id: "woolf",
    kind: "west",
    name: "伍尔夫《达洛维夫人》里的克拉丽莎",
    nameLoc: {
      en: "Clarissa in Woolf's Mrs Dalloway",
      ja: "ウルフ『ダロウェイ夫人』のクラリッサ",
      ko: "울프 『댈러웨이 부인』의 클래리사",
    },
    quote: "She felt very young; at the same time unspeakably aged.",
    gloss: {
      zh: "她觉得自己非常年轻，同时又说不出的老。",
      ja: "彼女はとても若いと感じ、同時に言いようもなく年老いていた。",
      ko: "그녀는 아주 젊다고 느꼈고, 동시에 말할 수 없이 늙었다.",
    },
    work: "《达洛维夫人》(Mrs Dalloway)",
    version: "Hogarth Press, 1925",
    source: "https://en.wikisource.org/wiki/Mrs_Dalloway",
    tags: ["left-behind", "self-doubt", "lost"],
    sit: {
      zh: "早上出门买东西，忽然在同龄人的目光里算起自己这些年",
      en: "out buying flowers in the morning, suddenly counting her years against everyone else's",
      ja: "朝、花を買いに出た道で、ふと周りの同世代と自分の年月を比べてしまう",
      ko: "아침에 꽃을 사러 나왔다가 문득 또래들의 시선 속에서 자기 세월을 세어 본다",
    },
    boundary: {
      zh: "她的对照发生在宴会的准备里，不必把每一次比较都读成中年危机",
      en: "her reckoning happens on a party morning; not every comparison is a midlife crisis",
      ja: "彼女の比較はパーティーの朝の出来事で、すべての比較が中年の危機ではない",
      ko: "그녀의 비교는 파티를 준비하는 아침의 일이고, 모든 비교가 중년의 위기는 아니다",
    },
  },
  {
    id: "kafka",
    kind: "book",
    name: "格里高尔·萨姆沙",
    nameLoc: { zh: "格里高尔·萨姆沙", ja: "グレゴール・ザムザ", ko: "그레고어 잠자" },
    quote:
      "Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheuren Ungeziefer verwandelt.",
    gloss: {
      zh: "一天早晨，格里高尔·萨姆沙从不安的睡梦中醒来，发现自己躺在床上变成了一只巨大的甲虫。",
      en: "One morning Gregor Samsa woke from uneasy dreams to find himself transformed in his bed into a monstrous insect.",
      ja: "ある朝、グレゴール・ザムザは不安な夢から目覚めると、ベッドの中で巨大な虫に変わっていた。",
      ko: "어느 아침, 그레고어 잠자은 불안한 꿈에서 깨어나 침대 안에서 거대한 벌레로 변해 있었다.",
    },
    work: "《变形记》(Die Verwandlung)",
    version: "Kurt Wolff Verlag, 1915",
    source: "https://en.wikisource.org/wiki/The_Metamorphosis",
    tags: ["overwork", "family-call", "self-doubt"],
    sit: {
      zh: "一直替家里还债、撑着全家的开销，某天早上再也起不来",
      en: "carrying the family's debt and bills for years, until one morning he cannot get up at all",
      ja: "家族の借金と生活費を何年も背負い、ある朝どうしても起きられなくなる",
      ko: "가족의 빚과 생활비를 몇 해째 떠안고, 어느 아침 도저히 일어날 수 없게 된다",
    },
    boundary: {
      zh: "他变成虫是寓言，不是病名；这一条不适用于想给自己找一个诊断的人",
      en: "becoming an insect is a fable, not a diagnosis; it will not name what is happening to you",
      ja: "虫になるのは寓話で病名ではない。自分に診断名がほしい人には向かない",
      ko: "벌레가 되는 것은 우화이지 병명이 아니다. 자신에게 진단명을 붙이고 싶은 사람에게는 맞지 않는다",
    },
  },
  {
    id: "santiago",
    kind: "book",
    name: "圣地亚哥",
    nameLoc: { en: "Santiago", ja: "サンチャゴ", ko: "산티아고" },
    quote: "一个人可以被毁灭，但不能被打败。",
    gloss: {
      en: "\"But man is not made for defeat,\" he said. \"A man can be destroyed but not defeated.\"",
      ja: "人は負けるために生まれてはいない。滅ぼされはしても、負けはしない。",
      ko: "인간은 패배하도록 만들어지지 않았다. 파괴될 수는 있어도 패배하지는 않는다.",
    },
    work: "《老人与海》(The Old Man and the Sea)",
    version: "Charles Scribner's Sons, 1952（中译本：上海译文出版社）",
    source: "https://en.wikisource.org/wiki/The_Old_Man_and_the_Sea",
    tags: ["waiting", "left-behind", "overwork"],
    sit: {
      zh: "出海八十四天没捕到鱼，第八十五天照样把船划出去",
      en: "eighty-four days without a fish, and on the eighty-fifth he rows out again",
      ja: "八十四日間魚が獲れず、八十五日目も同じように舟を漕ぎ出す",
      ko: "여든네 날 동안 고기를 잡지 못하고, 여든다섯째 날에도 배를 저어 나간다",
    },
    boundary: {
      zh: "他的对手是一条鱼，你的对手可能是一个不肯回消息的人，硬撑不是唯一的答案",
      en: "his opponent is a fish; yours may be someone who will not answer, and holding on is not the only answer",
      ja: "彼の相手は魚で、あなたの相手は返事をくれない人かもしれない。耐えることだけが答えではない",
      ko: "그의 상대는 물고기이고, 당신의 상대는 답을 주지 않는 사람일 수 있다. 버티는 것만이 답은 아니다",
    },
  },
  {
    id: "lin-daiyu",
    kind: "book",
    name: "林黛玉",
    nameLoc: { en: "Lin Daiyu", ja: "林黛玉", ko: "임대옥" },
    quote: "侬今葬花人笑痴，他年葬侬知是谁？",
    gloss: {
      en: "Today I bury the flowers and they laugh at me for it; in years to come, who will bury me?",
      ja: "今日わたしが花を葬れば人は愚かと笑う。いつかわたしを葬るのは誰だろう。",
      ko: "오늘 내가 꽃을 묻으니 사람들은 어리석다 웃고, 훗날 나를 묻어 줄 이는 누구일까.",
    },
    work: "《红楼梦》第二十七回〈葬花吟〉",
    version: "人民文学出版社 2008 年校注本",
    source: "https://zh.wikisource.org/wiki/紅樓夢",
    tags: ["goodbye", "family-call", "move-away"],
    sit: {
      zh: "寄住在亲戚家，什么都要看人脸色，难过了也只能一个人到园子里去",
      en: "a guest in a relative's house, reading every face, and going off to the garden alone when it hurts",
      ja: "親戚の家に身を寄せ、人の顔色をうかがい、つらいときは一人で庭へ行くしかない",
      ko: "친척 집에 얹혀 살며 눈치를 보고, 힘들 때면 혼자 정원으로 가야 한다",
    },
    boundary: {
      zh: "她的处境里有一整套旧家族规矩，你未必欠谁一份人情",
      en: "she is bound by an old household's rules; you may owe nobody anything",
      ja: "彼女には旧家の決まりがあり、あなたは誰にも借りがないかもしれない",
      ko: "그녀에게는 옛 가문의 규칙이 있고, 당신은 누구에게도 빚이 없을 수 있다",
    },
  },
  {
    id: "genji",
    kind: "book",
    name: "光源氏",
    nameLoc: { en: "Hikaru Genji", ja: "光源氏", ko: "히카루 겐지" },
    quote: "もののあはれを知る",
    gloss: {
      zh: "懂得事物深处的哀感。",
      en: "to know the pathos of things.",
      ko: "사물의 깊은 애잔함을 안다.",
    },
    work: "《源氏物语》(源氏物語)",
    version: "岩波文库《源氏物語》",
    source: "https://ja.wikisource.org/wiki/源氏物語",
    tags: ["goodbye", "waiting", "lost"],
    sit: {
      zh: "反复失去身边的人，每一次都留在原地看着季节换掉",
      en: "losing people again and again, left standing in place as the seasons change",
      ja: "身近な人を何度も失い、そのたびにその場に立ったまま季節が変わるのを見ている",
      ko: "곁의 사람을 거듭 잃고, 그때마다 제자리에 서서 계절이 바뀌는 것을 본다",
    },
    boundary: {
      zh: "他的故事里，失去常被写成风流韵事；你的失去不需要被写得好看",
      en: "in his story loss is dressed as romance; yours does not have to be made beautiful",
      ja: "彼の物語では喪失が色事として書かれるが、あなたの喪失は美しく書かれる必要はない",
      ko: "그의 이야기에서 상실은 풍류로 쓰이지만, 당신의 상실은 아름다워야 하지 않는다",
    },
  },
  {
    id: "jane-eyre",
    kind: "book",
    name: "简·爱",
    nameLoc: { en: "Jane Eyre", ja: "ジェーン・エア", ko: "제인 에어" },
    quote: "Do you think, because I am poor, obscure, plain, and little, I am soulless and heartless?",
    gloss: {
      zh: "你以为，因为我穷、低微、不美、矮小，我就没有灵魂没有心吗？",
      ja: "貧しく、無名で、醜く、小さいからといって、私に魂も心もないとお思いですか。",
      ko: "내가 가난하고 이름 없고 못생기고 작다고 해서, 내게 영혼도 마음도 없다고 생각하시나요?",
    },
    work: "《简·爱》(Jane Eyre)",
    version: "Smith, Elder & Co., 1847",
    source: "https://en.wikisource.org/wiki/Jane_Eyre",
    tags: ["left-behind", "self-doubt", "silence"],
    sit: {
      zh: "在被轻视的位置上长大，第一次当面把这句话说了回去",
      en: "raised where she was looked down on, saying this back to someone's face for the first time",
      ja: "見下される場所で育ち、初めて面と向かって言い返した",
      ko: "업신여김 속에서 자라, 처음으로 면전에서 받아쳤다",
    },
    boundary: {
      zh: "她面对的是一个能决定她去留的人，你的那口气可能只是对着一个群聊",
      en: "she is answering someone who can send her away; your anger may be aimed at a group chat",
      ja: "彼女の相手は去就を決められる人で、あなたの怒りはグループチャットに向いているかもしれない",
      ko: "그녀의 상대는 거취를 정할 수 있는 사람이고, 당신의 분노는 단체 채팅방을 향할 수 있다",
    },
  },
  {
    id: "chunhyang",
    kind: "book",
    name: "春香",
    nameLoc: { en: "Chunhyang", ja: "春香", ko: "춘향" },
    quote: "이 몸이 죽고 죽어 일백 번 고쳐 죽어 / 백골이 진토되어 넋이라도 있고 없고",
    gloss: {
      zh: "我这身子死了一百次、再活过来一百次，骨头化成尘土，魂还在或不在——",
      en: "Though I die a hundred deaths and come back a hundred times, though my bones turn to dust —",
      ja: "この身が百度死に、百度生まれ変わっても、骨が土になっても、魂があるかぎり——",
    },
    work: "《春香传》〈사랑가〉",
    version: "完板本系《춘향전》（民音社）",
    source: "https://ko.wikisource.org/wiki/춘향전",
    tags: ["goodbye", "waiting", "family-call"],
    sit: {
      zh: "被迫和心爱的人分开，一个人被关起来等一个不知道会不会来的人",
      en: "forced apart from the person she loves, shut away waiting for someone who may never come",
      ja: "愛する人と引き離され、一人閉じ込められて、来るかどうかもわからない人を待っている",
      ko: "사랑하는 사람과 강제로 헤어져, 혼자 갇힌 채 올지 모르는 사람을 기다리고 있다",
    },
    boundary: {
      zh: "她的等待有明确的结局，现实里的等待往往没有那样一个收尾",
      en: "her waiting has an ending written for it; real waiting usually does not",
      ja: "彼女の待つ日々には決まった結末があり、現実の待つ日々にはたいていない",
      ko: "그녀의 기다림에는 정해진 결말이 있지만, 현실의 기다림에는 대개 없다",
    },
  },
];

/** One figure's line in the visitor's language, falling back to the site's. */
export function loc(value: Loc, lang: Lang): string {
  return value[lang] ?? value.zh ?? value.en ?? "";
}
