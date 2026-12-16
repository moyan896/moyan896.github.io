import {
  PATTERN_NAMES,
  RANK_LABELS,
  SUIT_ORDER,
  SUIT_SYMBOLS,
  type Card,
  type Pattern,
  type PatternType,
  type Suit,
} from './types';

/** 创建标准 54 张扑克牌 */
export function createDeck(): Card[] {
  const deck: Card[] = [];
  const suits: Exclude<Suit, 'JOKER'>[] = ['S', 'H', 'C', 'D'];
  let id = 0;

  for (let rank = 3; rank <= 15; rank++) {
    for (const suit of suits) {
      deck.push({
        id: id++,
        rank,
        suit,
        label: RANK_LABELS[rank],
        suitSymbol: SUIT_SYMBOLS[suit],
        isRed: suit === 'H' || suit === 'D',
      });
    }
  }

  deck.push({
    id: id++,
    rank: 16,
    suit: 'JOKER',
    label: '小王',
    suitSymbol: '✦',
    isRed: false,
  });

  deck.push({
    id: id++,
    rank: 17,
    suit: 'JOKER',
    label: '大王',
    suitSymbol: '★',
    isRed: true,
  });

  return deck;
}

/** Fisher-Yates 洗牌 */
export function shuffleDeck(deck: Card[]): Card[] {
  const arr = [...deck];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** 斗地主标准手牌排序：点数从大到小，同点黑桃 > 红桃 > 梅花 > 方片 */
export function sortCards(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => {
    if (b.rank !== a.rank) return b.rank - a.rank;
    return SUIT_ORDER[b.suit] - SUIT_ORDER[a.suit];
  });
}

/** 根据简码数组构造指定手牌（教学关卡专用，如 '3S','10H','AD','2C','SJ','BJ'） */
export function buildCardsFromCodes(codes: string[]): Card[] {
  const deck = createDeck();
  const codeMap = new Map<string, Card>();

  for (const card of deck) {
    if (card.rank === 16) codeMap.set('SJ', card);
    else if (card.rank === 17) codeMap.set('BJ', card);
    else codeMap.set(`${card.label}${card.suit}`, card);
  }

  const result: Card[] = [];
  for (const code of codes) {
    const found = codeMap.get(code.toUpperCase());
    if (!found) {
      throw new Error(`无效扑克简码: ${code}`);
    }
    result.push(found);
  }
  return sortCards(result);
}

/** 统计各点数出现频次 */
export function groupByRank(cards: Card[]): Map<number, Card[]> {
  const map = new Map<number, Card[]>();
  for (const c of sortCards(cards)) {
    const list = map.get(c.rank) ?? [];
    list.push(c);
    map.set(c.rank, list);
  }
  return map;
}

/** 判断升序点数数组是否严格连续且不包含 2/王（最大到 A=14） */
function isConsecutive(sortedAscRanks: number[]): boolean {
  if (sortedAscRanks.length === 0) return false;
  if (sortedAscRanks[sortedAscRanks.length - 1] >= 15) return false;
  for (let i = 1; i < sortedAscRanks.length; i++) {
    if (sortedAscRanks[i] !== sortedAscRanks[i - 1] + 1) return false;
  }
  return true;
}

function makePattern(
  type: PatternType,
  mainRank: number,
  cards: Card[],
  chainLen?: number
): Pattern {
  const sorted = sortCards(cards);
  const rankName = RANK_LABELS[mainRank] || String(mainRank);
  let label = PATTERN_NAMES[type];

  if (type === 'single') label = `单张 ${rankName}`;
  else if (type === 'pair') label = `对 ${rankName}`;
  else if (type === 'triple') label = `三个 ${rankName}`;
  else if (type === 'triple_single') label = `三带一 (${rankName})`;
  else if (type === 'triple_pair') label = `三带二 (${rankName})`;
  else if (type === 'straight') label = `${sorted.length}连顺子`;
  else if (type === 'double_straight') label = `${chainLen}连对`;
  else if (type === 'airplane') label = `飞机 (${chainLen}连)`;
  else if (type === 'airplane_single') label = `飞机带单 (${chainLen}连)`;
  else if (type === 'airplane_pair') label = `飞机带对 (${chainLen}连)`;
  else if (type === 'four_two_single') label = `四带二单 (${rankName})`;
  else if (type === 'four_two_pair') label = `四带二对 (${rankName})`;
  else if (type === 'bomb') label = `炸弹 ${rankName}！`;
  else if (type === 'rocket') label = '王炸！！';

  return {
    type,
    mainRank,
    length: sorted.length,
    chainLen,
    cards: sorted,
    label,
  };
}

/**
 * 识别一组牌的全部合法牌型解释（解决如 333444555666 既可能是 4飞机不带，
 * 也可能是 3飞机带3单；4444+5555 可作为四带二对等边界场景）
 */
export function analyzeAllPatterns(cards: Card[]): Pattern[] {
  const n = cards.length;
  if (n === 0) return [];

  const groups = groupByRank(cards);
  const entries = Array.from(groups.entries()).sort((a, b) => a[0] - b[0]); // 升序点数
  const counts = entries.map(([, list]) => list.length);
  const results: Pattern[] = [];

  // 1. 单张
  if (n === 1) {
    results.push(makePattern('single', entries[0][0], cards));
    return results;
  }

  // 2. 王炸 / 对子
  if (n === 2) {
    if (entries.length === 2 && entries[0][0] === 16 && entries[1][0] === 17) {
      results.push(makePattern('rocket', 17, cards));
    } else if (entries.length === 1 && counts[0] === 2) {
      results.push(makePattern('pair', entries[0][0], cards));
    }
    return results;
  }

  // 3. 三不带
  if (n === 3) {
    if (entries.length === 1 && counts[0] === 3) {
      results.push(makePattern('triple', entries[0][0], cards));
    }
    return results;
  }

  // 4. 炸弹 / 三带一
  if (n === 4) {
    if (entries.length === 1 && counts[0] === 4) {
      results.push(makePattern('bomb', entries[0][0], cards));
    } else if (entries.length === 2) {
      const triple = entries.find(([, list]) => list.length === 3);
      if (triple) {
        results.push(makePattern('triple_single', triple[0], cards));
      }
    }
    return results;
  }

  // 5. 三带二
  if (n === 5 && entries.length === 2) {
    const triple = entries.find(([, list]) => list.length === 3);
    const pair = entries.find(([, list]) => list.length === 2);
    if (triple && pair) {
      results.push(makePattern('triple_pair', triple[0], cards));
    }
  }

  // 6. 单顺（>=5张，每个点数恰好1张且连续 <=A）
  if (n >= 5 && entries.length === n && counts.every((c) => c === 1)) {
    const ranks = entries.map(([r]) => r);
    if (isConsecutive(ranks)) {
      results.push(makePattern('straight', ranks[ranks.length - 1], cards, n));
    }
  }

  // 7. 连对（>=6张偶数，每个点数恰好2张且连续 <=A）
  if (n >= 6 && n % 2 === 0 && counts.every((c) => c === 2)) {
    const ranks = entries.map(([r]) => r);
    if (ranks.length >= 3 && isConsecutive(ranks)) {
      results.push(makePattern('double_straight', ranks[ranks.length - 1], cards, ranks.length));
    }
  }

  // 8. 飞机不带（>=6张且3的倍数，每个点数恰好3张且连续 <=A）
  if (n >= 6 && n % 3 === 0 && counts.every((c) => c === 3)) {
    const ranks = entries.map(([r]) => r);
    if (ranks.length >= 2 && isConsecutive(ranks)) {
      results.push(makePattern('airplane', ranks[ranks.length - 1], cards, ranks.length));
    }
  }

  // 9. 四带二单（6张：有至少1个4张，剩余2张任意但不能双王？标准规则一般允许任意两单或一对）
  if (n === 6) {
    const four = entries.find(([, list]) => list.length === 4);
    if (four) {
      results.push(makePattern('four_two_single', four[0], cards));
    }
  }

  // 10. 四带二对（8张：1个4张 + 2对，或 2个4张其中1个当主体另1个拆成两对）
  if (n === 8) {
    const fours = entries.filter(([, list]) => list.length === 4);
    for (const [fourRank] of fours) {
      const remEntries = entries.filter(([r]) => r !== fourRank);
      const validPairs = remEntries.every(([, list]) => list.length === 2 || list.length === 4);
      const remCount = remEntries.reduce((s, [, list]) => s + list.length, 0);
      if (validPairs && remCount === 4) {
        results.push(makePattern('four_two_pair', fourRank, cards));
      }
    }
  }

  // 11. 飞机带单翅膀（n = 4*k, k >= 2）：找出长度为 k 的连续 >=3张序列
  if (n >= 8 && n % 4 === 0) {
    const k = n / 4;
    const tripleEligible = entries
      .filter(([r, list]) => r <= 14 && list.length >= 3)
      .map(([r]) => r);
    // 滑动窗口枚举所有连续长度 k 的飞机核心
    for (let i = 0; i <= tripleEligible.length - k; i++) {
      const slice = tripleEligible.slice(i, i + k);
      if (isConsecutive(slice)) {
        results.push(makePattern('airplane_single', slice[slice.length - 1], cards, k));
      }
    }
  }

  // 12. 飞机带对翅膀（n = 5*k, k >= 2）：长度为 k 的连续 >=3张序列，且剩余所有牌张数均为偶数（可拆为 k 对）
  if (n >= 10 && n % 5 === 0) {
    const k = n / 5;
    const tripleEligible = entries
      .filter(([r, list]) => r <= 14 && list.length >= 3)
      .map(([r]) => r);

    for (let i = 0; i <= tripleEligible.length - k; i++) {
      const slice = tripleEligible.slice(i, i + k);
      if (!isConsecutive(slice)) continue;
      const coreSet = new Set(slice);
      let allRemEven = true;
      let pairCount = 0;
      for (const [r, list] of entries) {
        const rem = coreSet.has(r) ? list.length - 3 : list.length;
        if (rem % 2 !== 0) {
          allRemEven = false;
          break;
        }
        pairCount += rem / 2;
      }
      if (allRemEven && pairCount === k) {
        results.push(makePattern('airplane_pair', slice[slice.length - 1], cards, k));
      }
    }
  }

  // 去重（同 type + mainRank 只留 1 条）
  const dedup = new Map<string, Pattern>();
  for (const p of results) {
    const key = `${p.type}_${p.mainRank}_${p.length}`;
    if (!dedup.has(key)) dedup.set(key, p);
  }
  return Array.from(dedup.values());
}

/** 识别一组牌的最佳合法牌型（若传入 target，则优先匹配能压制 target 的合法解释） */
export function analyzePattern(cards: Card[], target: Pattern | null = null): Pattern | null {
  const all = analyzeAllPatterns(cards);
  if (all.length === 0) return null;

  if (target) {
    const beating = all.filter((p) => canBeat(p, target));
    if (beating.length > 0) {
      // 优先同类型且主点数最大
      beating.sort((a, b) => b.mainRank - a.mainRank);
      return beating[0];
    }
  }

  // 默认优先级：王炸 > 炸弹 > 飞机不带 > 飞机带对 > 飞机带单 > 顺子/连对 > 四带二 > 三带 > 对/单
  const priority: Record<PatternType, number> = {
    rocket: 100,
    bomb: 95,
    airplane: 85,
    airplane_pair: 82,
    airplane_single: 80,
    double_straight: 75,
    straight: 74,
    four_two_pair: 70,
    four_two_single: 68,
    triple_pair: 60,
    triple_single: 58,
    triple: 55,
    pair: 40,
    single: 30,
  };

  all.sort((a, b) => priority[b.type] - priority[a.type] || b.mainRank - a.mainRank);
  return all[0];
}

/** 判断 play 是否可以压制 target（target=null 表示自由先手） */
export function canBeat(play: Pattern, target: Pattern | null): boolean {
  if (!target) return true;
  if (play.type === 'rocket') return true;
  if (target.type === 'rocket') return false;
  if (play.type === 'bomb') {
    if (target.type !== 'bomb') return true;
    return play.mainRank > target.mainRank;
  }
  if (target.type === 'bomb') return false;
  if (play.type !== target.type) return false;
  if (play.length !== target.length) return false;
  return play.mainRank > target.mainRank;
}

/** 从手牌中挑出指定数量的单张翅膀（优先挑非炸弹、非王、低点数散牌） */
function pickKickersSingle(
  groups: Map<number, Card[]>,
  excludeRanks: Set<number>,
  count: number
): Card[] | null {
  const candidates: { rank: number; card: Card; weight: number }[] = [];
  for (const [rank, list] of groups.entries()) {
    if (excludeRanks.has(rank)) continue;
    // 权重越低越优先当翅膀：单牌(0) < 对子(20) < 三张(45) < 炸弹(90)，且低点数优先
    const groupPenalty =
      list.length === 1 ? 0 : list.length === 2 ? 20 : list.length === 3 ? 45 : 90;
    const rankPenalty = rank >= 16 ? 120 : rank === 15 ? 70 : rank;
    for (let i = 0; i < list.length; i++) {
      candidates.push({
        rank,
        card: list[i],
        weight: groupPenalty + rankPenalty + i * 25,
      });
    }
  }
  candidates.sort((a, b) => a.weight - b.weight);
  if (candidates.length < count) return null;
  // 避免把大小王拆开同时塞进翅膀（除非迫不得已）
  return candidates.slice(0, count).map((c) => c.card);
}

/** 从手牌中挑出指定数量的对子翅膀（优先低点纯对子，不拆炸弹） */
function pickKickersPair(
  groups: Map<number, Card[]>,
  excludeRanks: Set<number>,
  pairCount: number
): Card[] | null {
  const pairPools: { cards: Card[]; weight: number }[] = [];
  for (const [rank, list] of groups.entries()) {
    if (excludeRanks.has(rank) || list.length < 2) continue;
    const basePenalty = list.length === 2 ? 0 : list.length === 3 ? 35 : 85;
    const rankPenalty = rank === 15 ? 65 : rank;
    pairPools.push({ cards: list.slice(0, 2), weight: basePenalty + rankPenalty });
    if (list.length === 4) {
      pairPools.push({ cards: list.slice(2, 4), weight: 95 + rankPenalty });
    }
  }
  pairPools.sort((a, b) => a.weight - b.weight);
  if (pairPools.length < pairCount) return null;
  const picked: Card[] = [];
  for (let i = 0; i < pairCount; i++) {
    picked.push(...pairPools[i].cards);
  }
  return picked;
}

/**
 * 枚举手牌中所有能压制 target 的合法候选用牌（按由小到大排列，同点数已去重；炸弹与王炸放在末尾）
 * 当 target === null 时，枚举常用自由先手出法（单、对、三、三带、顺子、连对、飞机、四带二、炸弹、王炸）
 */
export function findBeatingMoves(hand: Card[], target: Pattern | null): Pattern[] {
  const sorted = sortCards(hand);
  const groups = groupByRank(sorted);
  const ascRanks = Array.from(groups.keys()).sort((a, b) => a - b);
  const moves: Pattern[] = [];

  const addIfValid = (cards: Card[], forcedTarget: Pattern | null) => {
    const p = analyzePattern(cards, forcedTarget);
    if (p && canBeat(p, forcedTarget)) {
      moves.push(p);
    }
  };

  // 如果整手牌恰好就是合法牌型且能压过目标，放首位确保残局不漏算
  const fullHandPat = analyzePattern(sorted, target);
  if (fullHandPat && canBeat(fullHandPat, target)) {
    moves.push(fullHandPat);
  }

  const addBombsAndRocket = (minBombRank = 0) => {
    for (const r of ascRanks) {
      const list = groups.get(r)!;
      if (list.length === 4 && r > minBombRank) {
        moves.push(makePattern('bomb', r, list));
      }
    }
    if (groups.has(16) && groups.has(17)) {
      moves.push(makePattern('rocket', 17, [groups.get(16)![0], groups.get(17)![0]]));
    }
  };

  if (target) {
    if (target.type === 'rocket') return [];

    if (target.type === 'single') {
      for (const r of ascRanks) {
        if (r > target.mainRank) {
          moves.push(makePattern('single', r, [groups.get(r)![0]]));
        }
      }
      addBombsAndRocket();
    } else if (target.type === 'pair') {
      for (const r of ascRanks) {
        const list = groups.get(r)!;
        if (r > target.mainRank && list.length >= 2) {
          moves.push(makePattern('pair', r, list.slice(0, 2)));
        }
      }
      addBombsAndRocket();
    } else if (target.type === 'triple') {
      for (const r of ascRanks) {
        const list = groups.get(r)!;
        if (r > target.mainRank && list.length >= 3) {
          moves.push(makePattern('triple', r, list.slice(0, 3)));
        }
      }
      addBombsAndRocket();
    } else if (target.type === 'triple_single') {
      for (const r of ascRanks) {
        const list = groups.get(r)!;
        if (r > target.mainRank && list.length >= 3) {
          const kicker = pickKickersSingle(groups, new Set([r]), 1);
          if (kicker) addIfValid([...list.slice(0, 3), ...kicker], target);
        }
      }
      addBombsAndRocket();
    } else if (target.type === 'triple_pair') {
      for (const r of ascRanks) {
        const list = groups.get(r)!;
        if (r > target.mainRank && list.length >= 3) {
          const kicker = pickKickersPair(groups, new Set([r]), 1);
          if (kicker) addIfValid([...list.slice(0, 3), ...kicker], target);
        }
      }
      addBombsAndRocket();
    } else if (target.type === 'straight') {
      const len = target.length;
      for (let start = 3; start <= 14 - len + 1; start++) {
        const end = start + len - 1;
        if (end <= target.mainRank) continue;
        const picked: Card[] = [];
        let ok = true;
        for (let r = start; r <= end; r++) {
          const list = groups.get(r);
          if (!list || list.length < 1) {
            ok = false;
            break;
          }
          picked.push(list[0]);
        }
        if (ok) moves.push(makePattern('straight', end, picked, len));
      }
      addBombsAndRocket();
    } else if (target.type === 'double_straight') {
      const chainLen = target.chainLen || target.length / 2;
      for (let start = 3; start <= 14 - chainLen + 1; start++) {
        const end = start + chainLen - 1;
        if (end <= target.mainRank) continue;
        const picked: Card[] = [];
        let ok = true;
        for (let r = start; r <= end; r++) {
          const list = groups.get(r);
          if (!list || list.length < 2) {
            ok = false;
            break;
          }
          picked.push(list[0], list[1]);
        }
        if (ok) moves.push(makePattern('double_straight', end, picked, chainLen));
      }
      addBombsAndRocket();
    } else if (
      target.type === 'airplane' ||
      target.type === 'airplane_single' ||
      target.type === 'airplane_pair'
    ) {
      const k =
        target.chainLen ||
        (target.type === 'airplane'
          ? target.length / 3
          : target.type === 'airplane_single'
            ? target.length / 4
            : target.length / 5);
      for (let start = 3; start <= 14 - k + 1; start++) {
        const end = start + k - 1;
        if (end <= target.mainRank) continue;
        const core: Card[] = [];
        const coreRanks = new Set<number>();
        let ok = true;
        for (let r = start; r <= end; r++) {
          const list = groups.get(r);
          if (!list || list.length < 3) {
            ok = false;
            break;
          }
          core.push(list[0], list[1], list[2]);
          coreRanks.add(r);
        }
        if (!ok) continue;

        if (target.type === 'airplane') {
          moves.push(makePattern('airplane', end, core, k));
        } else if (target.type === 'airplane_single') {
          const kickers = pickKickersSingle(groups, coreRanks, k);
          if (kickers) addIfValid([...core, ...kickers], target);
        } else {
          const kickers = pickKickersPair(groups, coreRanks, k);
          if (kickers) addIfValid([...core, ...kickers], target);
        }
      }
      addBombsAndRocket();
    } else if (target.type === 'four_two_single') {
      for (const r of ascRanks) {
        const list = groups.get(r)!;
        if (r > target.mainRank && list.length === 4) {
          const kickers = pickKickersSingle(groups, new Set([r]), 2);
          if (kickers) addIfValid([...list, ...kickers], target);
        }
      }
      addBombsAndRocket();
    } else if (target.type === 'four_two_pair') {
      for (const r of ascRanks) {
        const list = groups.get(r)!;
        if (r > target.mainRank && list.length === 4) {
          const kickers = pickKickersPair(groups, new Set([r]), 2);
          if (kickers) addIfValid([...list, ...kickers], target);
        }
      }
      addBombsAndRocket();
    } else if (target.type === 'bomb') {
      addBombsAndRocket(target.mainRank);
    }
  } else {
    // 自由先手枚举（给 AI 和提示引擎全面候选项）
    // 1. 单张 & 对子 & 三张 & 三带
    for (const r of ascRanks) {
      const list = groups.get(r)!;
      moves.push(makePattern('single', r, [list[0]]));
      if (list.length >= 2) moves.push(makePattern('pair', r, list.slice(0, 2)));
      if (list.length >= 3) {
        moves.push(makePattern('triple', r, list.slice(0, 3)));
        const k1 = pickKickersSingle(groups, new Set([r]), 1);
        if (k1) addIfValid([...list.slice(0, 3), ...k1], null);
        const k2 = pickKickersPair(groups, new Set([r]), 1);
        if (k2) addIfValid([...list.slice(0, 3), ...k2], null);
      }
    }

    // 2. 所有单顺（5..12）
    for (let start = 3; start <= 10; start++) {
      const picked: Card[] = [];
      for (let r = start; r <= 14; r++) {
        const list = groups.get(r);
        if (!list) break;
        picked.push(list[0]);
        if (picked.length >= 5) {
          moves.push(makePattern('straight', r, [...picked], picked.length));
        }
      }
    }

    // 3. 所有连对（>=3对）
    for (let start = 3; start <= 12; start++) {
      const picked: Card[] = [];
      let pairs = 0;
      for (let r = start; r <= 14; r++) {
        const list = groups.get(r);
        if (!list || list.length < 2) break;
        picked.push(list[0], list[1]);
        pairs++;
        if (pairs >= 3) {
          moves.push(makePattern('double_straight', r, [...picked], pairs));
        }
      }
    }

    // 4. 所有飞机（不带 / 带单 / 带对）
    for (let start = 3; start <= 13; start++) {
      const core: Card[] = [];
      const coreRanks = new Set<number>();
      let k = 0;
      for (let r = start; r <= 14; r++) {
        const list = groups.get(r);
        if (!list || list.length < 3) break;
        core.push(list[0], list[1], list[2]);
        coreRanks.add(r);
        k++;
        if (k >= 2) {
          moves.push(makePattern('airplane', r, [...core], k));
          const ks = pickKickersSingle(groups, coreRanks, k);
          if (ks) addIfValid([...core, ...ks], null);
          const kp = pickKickersPair(groups, coreRanks, k);
          if (kp) addIfValid([...core, ...kp], null);
        }
      }
    }

    // 5. 四带二
    for (const r of ascRanks) {
      const list = groups.get(r)!;
      if (list.length === 4) {
        const ks = pickKickersSingle(groups, new Set([r]), 2);
        if (ks) addIfValid([...list, ...ks], null);
        const kp = pickKickersPair(groups, new Set([r]), 2);
        if (kp) addIfValid([...list, ...kp], null);
      }
    }

    // 6. 炸弹与王炸
    addBombsAndRocket();
  }

  // 去重（按 type + mainRank + length + cardIds）
  const seen = new Set<string>();
  const unique: Pattern[] = [];
  for (const m of moves) {
    const key = `${m.type}:${m.mainRank}:${m.length}:${m.cards.map((c) => c.id).join(',')}`;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(m);
    }
  }
  return unique;
}

/** 计算外部未知剩余牌张数（记牌器：整副 54 张减去玩家手牌与已打出牌） */
export function computeRemainingCards(
  playerHand: Card[],
  playedHistory: Card[]
): Record<number, number> {
  const counts: Record<number, number> = {};
  for (let r = 3; r <= 15; r++) counts[r] = 4;
  counts[16] = 1;
  counts[17] = 1;

  for (const c of playerHand) {
    if (counts[c.rank] > 0) counts[c.rank]--;
  }
  for (const c of playedHistory) {
    if (counts[c.rank] > 0) counts[c.rank]--;
  }
  return counts;
}
