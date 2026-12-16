export type Suit = 'S' | 'H' | 'C' | 'D' | 'JOKER';

export interface Card {
  /** 0..53 唯一牌编号 */
  id: number;
  /** 3..15 (11=J, 12=Q, 13=K, 14=A, 15=2), 16=小王, 17=大王 */
  rank: number;
  suit: Suit;
  label: string;
  suitSymbol: string;
  isRed: boolean;
}

export type PatternType =
  | 'single'
  | 'pair'
  | 'triple'
  | 'triple_single'
  | 'triple_pair'
  | 'straight'
  | 'double_straight'
  | 'airplane'
  | 'airplane_single'
  | 'airplane_pair'
  | 'four_two_single'
  | 'four_two_pair'
  | 'bomb'
  | 'rocket';

export interface Pattern {
  type: PatternType;
  /** 用于同牌型比大小的主点数（顺子/连对/飞机取最大连续点数） */
  mainRank: number;
  /** 牌张总数 */
  length: number;
  /** 连续段长度（顺子张数、连对对数、飞机三张组数） */
  chainLen?: number;
  cards: Card[];
  label: string;
}

/** 座位编号：0 = 玩家（下）、1 = 右家（下家）、2 = 左家（上家），逆时针出牌 0 -> 1 -> 2 -> 0 */
export type Seat = 0 | 1 | 2;

export type Difficulty = 'practice' | 'standard';

export type GamePhase = 'idle' | 'bidding' | 'playing' | 'gameover';

export interface MoveDecision {
  /** 空数组表示「不出 / 要不起」 */
  cards: Card[];
  pattern: Pattern | null;
  reason: string;
}

export interface BidAdvice {
  bid: 0 | 1 | 2 | 3;
  strength: number;
  reason: string;
}

export interface TutorialPuzzle {
  id: string;
  step: number;
  title: string;
  badge: string;
  concept: string;
  description: string;
  goalHint: string;
  landlordSeat: Seat;
  playerCards: string[];
  rightCards: string[];
  leftCards: string[];
  /** 桌面当前需要玩家应对的牌（为空表示玩家先手自由出牌） */
  tableCards?: string[];
  tableSeat?: Seat;
  /** 校验玩家第一步出牌是否符合教学目标（若省略则要求直接赢下本残局） */
  checkFirstMove?: (chosen: Card[], pattern: Pattern | null) => { ok: boolean; feedback: string };
  successNote: string;
}

export const RANK_LABELS: Record<number, string> = {
  3: '3',
  4: '4',
  5: '5',
  6: '6',
  7: '7',
  8: '8',
  9: '9',
  10: '10',
  11: 'J',
  12: 'Q',
  13: 'K',
  14: 'A',
  15: '2',
  16: '小王',
  17: '大王',
};

export const SUIT_SYMBOLS: Record<Suit, string> = {
  S: '♠',
  H: '♥',
  C: '♣',
  D: '♦',
  JOKER: '★',
};

export const SUIT_ORDER: Record<Suit, number> = {
  JOKER: 5,
  S: 4,
  H: 3,
  C: 2,
  D: 1,
};

export const PATTERN_NAMES: Record<PatternType, string> = {
  single: '单张',
  pair: '对子',
  triple: '三不带',
  triple_single: '三带一',
  triple_pair: '三带二',
  straight: '顺子',
  double_straight: '连对',
  airplane: '飞机不带',
  airplane_single: '飞机带单',
  airplane_pair: '飞机带对',
  four_two_single: '四带二单',
  four_two_pair: '四带二对',
  bomb: '炸弹',
  rocket: '王炸',
};

export const SEAT_PROFILES: Record<
  Seat,
  { name: string; title: string; avatar: string; position: string }
> = {
  0: {
    name: '墨言侠尘',
    title: '你 · 紫罗兰桌主',
    avatar: '/images/avatar-chibi.webp',
    position: '50% 50%',
  },
  1: {
    name: '枫影',
    title: '右家 · 下家牌友',
    avatar: '/images/art-autumn-maple.webp',
    position: '48% 24%',
  },
  2: {
    name: '晴空',
    title: '左家 · 上家牌友',
    avatar: '/images/art-summer-bubble.webp',
    position: '50% 24%',
  },
};
