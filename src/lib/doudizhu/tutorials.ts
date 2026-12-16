import { buildCardsFromCodes } from './rules';
import type { Pattern, TutorialPuzzle } from './types';

export interface PatternGuideItem {
  type: string;
  name: string;
  rule: string;
  exampleCodes: string[];
  tip: string;
  tier: 'basic' | 'combo' | 'power';
}

export const PATTERN_GUIDE: PatternGuideItem[] = [
  {
    type: 'single',
    name: '单张',
    rule: '任意单张牌。大小顺序：大王 > 小王 > 2 > A > K > Q > J > 10 > ... > 3。',
    exampleCodes: ['AS'],
    tip: '残局防下家报单时，要从大到小顶单张。',
    tier: 'basic',
  },
  {
    type: 'pair',
    name: '对子',
    rule: '两张点数相同的牌（不含大小王），仅能用更大的对子或炸弹压制。',
    exampleCodes: ['KH', 'KD'],
    tip: '手牌中对子多时，先走中小对子试探对手是否缺对。',
    tier: 'basic',
  },
  {
    type: 'triple',
    name: '三不带',
    rule: '三张点数相同的牌。实战中通常更推荐带单或带对以消化散牌。',
    exampleCodes: ['9S', '9H', '9C'],
    tip: '手头没有多余单/对时，也可以直接三不带出完。',
    tier: 'basic',
  },
  {
    type: 'triple_single',
    name: '三带一',
    rule: '三张同点 + 任意一张单牌。比较大小时只看三张部分的点数。',
    exampleCodes: ['JS', 'JH', 'JC', '4D'],
    tip: '处理低点孤立散牌（3、4、5）的王牌工具！',
    tier: 'basic',
  },
  {
    type: 'triple_pair',
    name: '三带二',
    rule: '三张同点 + 任意一对牌。比较大小只看三张部分，不能被三带一压制。',
    exampleCodes: ['QS', 'QH', 'QC', '5S', '5D'],
    tip: '比三带一更难被拦截，适合手里小对子较多时使用。',
    tier: 'basic',
  },
  {
    type: 'straight',
    name: '顺子（单顺）',
    rule: '至少 5 张点数连续的单牌，范围 3~A（2 和大小王不能进顺子）。',
    exampleCodes: ['5S', '6H', '7C', '8D', '9S'],
    tip: '必须相同张数才能互相压制！长顺子是一口气减手数的利器。',
    tier: 'combo',
  },
  {
    type: 'double_straight',
    name: '连对（双顺）',
    rule: '至少 3 组连续的对子（6 张起），最高到 AA，不含 2。',
    exampleCodes: ['7S', '7H', '8C', '8D', '9S', '9H'],
    tip: '极难被普通牌压制，经常能帮你稳稳保住出牌权。',
    tier: 'combo',
  },
  {
    type: 'airplane',
    name: '飞机（不带 / 带单 / 带对）',
    rule: '至少 2 组连续的三张（3~A），可不带、带同数量单牌或同数量对子。',
    exampleCodes: ['8S', '8H', '8C', '9S', '9H', '9D', '3C', '4D'],
    tip: '斗地主里最爽快的清牌组合，一手直接清空 8~10 张！',
    tier: 'combo',
  },
  {
    type: 'four_two',
    name: '四带二（带两单 / 带两对）',
    rule: '四张同点 + 两张单牌（或两对）。注意：四带二不是炸弹，不能压普通牌！',
    exampleCodes: ['10S', '10H', '10C', '10D', '3S', '6H'],
    tip: '非必要不拆炸弹，除非拆完立刻一手清场获胜。',
    tier: 'combo',
  },
  {
    type: 'bomb',
    name: '炸弹（翻倍 ×2）',
    rule: '四张点数相同的牌。可压制除王炸和更大炸弹外的一切牌型，并使倍数 ×2！',
    exampleCodes: ['AS', 'AH', 'AC', 'AD'],
    tip: '尽量留在对手报单/报双或自己能借势冲线时亮出。',
    tier: 'power',
  },
  {
    type: 'rocket',
    name: '王炸 / 火箭（翻倍 ×2）',
    rule: '大王 + 小王同时打出，全场最大无敌牌型！立刻抢回绝对牌权并使倍数 ×2。',
    exampleCodes: ['BJ', 'SJ'],
    tip: '王炸是绝杀保险，手里剩 2 手时先扔王炸即可锁定必胜！',
    tier: 'power',
  },
];

export const STRATEGY_CARDS = [
  {
    badge: '心法 01 · 叫地主',
    title: '算大牌、看手数，不盲目硬抢',
    body: '大王、小王、2 和炸弹是「硬控制牌」。如果手里大牌多且散牌少（<=7 手），果断叫 3 分；若 3~8 碎单成堆又缺 2，宁可不叫，做农民二打一胜率更高。',
  },
  {
    badge: '心法 02 · 农民配合',
    title: '地主上家「顶大牌」，地主下家「跑小牌」',
    body: '如果你在地主上家（先于地主出牌），要敢于用 J/Q/K 顶住地主不让他顺小牌；队友打出大牌控场或快走完时，要学会果断「不出」让队友继续出！',
  },
  {
    badge: '心法 03 · 记牌器重点',
    title: '新手先记三件事：大小王、四张 2、断张防炸弹',
    body: '不必死记全部 54 张牌！先盯紧大王、小王和 4 张 2 还剩几张（确认自己的 A/2 是否已成全场最大），再看记牌器里有没有哪点数还剩 4 张（提防暗炸）。',
  },
  {
    badge: '心法 04 · 残局控权',
    title: '算准最后两手：先抢权、再清场',
    body: '残局最怕把最小的单张留到最后没人接。如果你手里有一张绝对最大的牌（如王炸、炸弹或断王后的 2），先用它把控制权抓牢，或先出能逼出对手大牌的组合。',
  },
];

/** 5 个可真实上桌实操的互动教学关卡 */
export const TUTORIAL_PUZZLES: TutorialPuzzle[] = [
  {
    id: 'lesson-1-straight',
    step: 1,
    title: '顺子压制：一口气反客为主',
    badge: '新手入门 · 牌型压制',
    concept: '单顺必须「张数相同」且「最大点数更大」才能压制',
    description:
      '上家地主「晴空」刚打出一手 5 连顺子（4-5-6-7-8）。观察你手里的牌，凑出一手更大的 5 连顺子压制她，然后用剩下的大牌拿下本局！',
    goalHint: '选中 6、7、8、9、10 五张连续单牌，压过对手的 4-5-6-7-8！',
    landlordSeat: 2,
    playerCards: ['6S', '7H', '8C', '9D', '10S', '2H', '2D'],
    rightCards: ['3S', '3H', 'KC'],
    leftCards: ['9C', 'QD', 'KH'],
    tableCards: ['4S', '5H', '6C', '7D', '8S'],
    tableSeat: 2,
    checkFirstMove: (_chosen, pat: Pattern | null) => {
      if (pat && pat.type === 'straight' && pat.length === 5 && pat.mainRank >= 10) {
        return {
          ok: true,
          feedback: '太棒了！用 6-7-8-9-10 精准压制 5 连顺子，现在你手握对 2 稳拿牌权！',
        };
      }
      return {
        ok: false,
        feedback: '试试选出 6、7、8、9、10 组成 5 连顺子来压过桌面的 4-5-6-7-8 哦！',
      };
    },
    successNote: '你已掌握顺子的核心法则：同长度比最大张，顺手一次消掉 5 张牌！',
  },
  {
    id: 'lesson-2-airplane',
    step: 2,
    title: '飞机起飞：一手清走 8 张杂牌',
    badge: '组合进阶 · 飞机带单',
    concept: '两组连续三张 + 两张单牌 = 飞机带单，直接一手清空手牌！',
    description:
      '现在轮到你自由先手，手里一共有 8 张牌：三个 9、三个 10，再加上 3 和 5 两张小散牌。别傻傻拆开分 4 手出，把它们合成「飞机带单」一口气全出直接秒杀！',
    goalHint: '全选你的 8 张牌（999 + 10 10 10 + 3 + 5），直接组成飞机带两单获胜！',
    landlordSeat: 0,
    playerCards: ['9S', '9H', '9C', '10S', '10H', '10D', '3S', '5H'],
    rightCards: ['AS', 'AH', '2C', 'BJ'],
    leftCards: ['KS', 'KH', '2S', 'SJ'],
    checkFirstMove: (_chosen, pat: Pattern | null) => {
      if (pat && pat.type === 'airplane_single' && pat.length === 8) {
        return {
          ok: true,
          feedback: '完美起飞！8 张牌合为「飞机带单」一手清光，对手连大王小王都没机会出！',
        };
      }
      return {
        ok: false,
        feedback: '提示：把 999、10 10 10 和两张单牌 3、5 全部一起选中，组成 8 张「飞机带单」一口气出完！',
      };
    },
    successNote: '学会拼飞机，哪怕对手握着大小王也根本来不及拦截，这就是减手数的威力！',
  },
  {
    id: 'lesson-3-teammate',
    step: 3,
    title: '农民默契：过牌让队友绝杀',
    badge: '团队配合 · 意识课',
    concept: '当队友已经打大牌压住地主且只剩 1 张时，千万别用更大牌「抢队友牌权」！',
    description:
      '你和右家「枫影」是农民队友，左家「晴空」是地主。刚才队友「枫影」已经打出单张 A 压住了地主，而且队友手里只剩最后 1 张牌！你手里有 2，这时你该怎么选？',
    goalHint: '看看右上角队友「枫影」的剩余牌数，点击「不出」把牌权留给队友！',
    landlordSeat: 2,
    playerCards: ['2S', '7H', '8C', '9D'],
    rightCards: ['KD'],
    leftCards: ['4S', '5C', '6H', '10D'],
    tableCards: ['AH'],
    tableSeat: 1,
    checkFirstMove: (chosen) => {
      if (chosen.length === 0) {
        return {
          ok: true,
          feedback: '漂亮的大局观！主动过牌不内耗，队友「枫影」顺利拿到先手、一举走完获胜！',
        };
      }
      return {
        ok: false,
        feedback: '小心！桌面的 A 是队友「枫影」打的，而且队友只剩 1 张牌了，压队友只会把好局打碎。试试点「不出」吧！',
      };
    },
    successNote: '斗地主里「懂得什么时候不出」比盲目压牌更高级，二打一永远要互相成就！',
  },
  {
    id: 'lesson-4-block-single',
    step: 4,
    title: '防报单警报：绝不送小单张',
    badge: '防守反击 · 顶牌技巧',
    concept: '下家地主仅剩 1 张牌时，先手尽量走对子/组合牌，绝不能随手出小单！',
    description:
      '轮到你先手！注意看右家地主「枫影」手里只剩 1 张单牌（且是一张 Q）。你手里有 4、对 8 和一张大王。如果先出单张 4 就会直接送地主赢——选出正确的破局顺序！',
    goalHint: '先打「对 8」（地主剩 1 张肯定要不起），再出大王控场，最后单张 4 轻松收尾！',
    landlordSeat: 1,
    playerCards: ['BJ', '8S', '8H', '4C'],
    rightCards: ['QS'],
    leftCards: ['6S', '7C', '9H'],
    checkFirstMove: (_chosen, pat: Pattern | null) => {
      if (pat && pat.type === 'pair') {
        return {
          ok: true,
          feedback: '教科书级防守！先走对 8 消耗掉对子，地主只有 1 张牌根本接不住，接着大王稳收！',
        };
      }
      if (pat && pat.type === 'single' && pat.mainRank === 17) {
        return {
          ok: true,
          feedback: '先出大王顶住也没问题，只要不先放小单 4 就能稳稳拿下！继续出完剩下的牌吧。',
        };
      }
      return {
        ok: false,
        feedback: '千万别先出小单张 4！下家地主只剩 1 张 Q，出 4 会直接送地主赢。试试先出「对 8」！',
      };
    },
    successNote: '牢记「下家报单不放小单」铁律，利用牌型差异让对手的最后一张牌烂在手里！',
  },
  {
    id: 'lesson-5-endgame-rocket',
    step: 5,
    title: '王炸收官：两步必胜残局',
    badge: '毕业考核 · 残局必杀',
    concept: '对手出大对子压制时，用王炸夺回绝对牌权 + 一次性三带二清场！',
    description:
      '最终毕业残局！地主「晴空」刚甩出一对 2（手里只剩最后 2 张牌随时要走完）。你手里握着王炸 + 三个 J + 一对 6。请抓住唯一必胜路径，一口气翻盘绝杀！',
    goalHint: '第一步打出「王炸（大王+小王）」拦截对 2 抢回先手，第二步用「三个 J 带一对 6」全清获胜！',
    landlordSeat: 2,
    playerCards: ['BJ', 'SJ', 'JS', 'JH', 'JC', '6S', '6D'],
    rightCards: ['5S', '7H', '9C'],
    leftCards: ['KS', 'KD'],
    tableCards: ['2S', '2C'],
    tableSeat: 2,
    checkFirstMove: (_chosen, pat: Pattern | null) => {
      if (pat && pat.type === 'rocket') {
        return {
          ok: true,
          feedback: '轰！！王炸直接砸碎地主的对 2 并翻倍！现在你手里 5 张正好是「三带二」，直接绝杀吧！',
        };
      }
      return {
        ok: false,
        feedback: '对手打的是对 2 且只剩 2 张牌了，只有选中「大王 + 小王」打出王炸才能拦截并一举反杀！',
      };
    },
    successNote: '恭喜你通过全部 5 关紫罗兰斗地主特训！现在就去「模拟对打」大显身手吧 ✦',
  },
];

/** 辅助校验：构造预览用牌对象 */
export function getGuideCards(codes: string[]) {
  return buildCardsFromCodes(codes);
}
