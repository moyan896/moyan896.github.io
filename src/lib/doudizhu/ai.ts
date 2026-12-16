import { analyzePattern, findBeatingMoves, groupByRank, sortCards } from './rules';
import {
  RANK_LABELS,
  type BidAdvice,
  type Card,
  type Difficulty,
  type MoveDecision,
  type Pattern,
  type Seat,
} from './types';

/** 判断两个座位是否为队友（同为农民） */
export function isTeammate(a: Seat, b: Seat, landlord: Seat): boolean {
  if (a === b) return true;
  return a !== landlord && b !== landlord;
}

/** 逆时针下一家座位：0 -> 1 -> 2 -> 0 */
export function nextSeat(seat: Seat): Seat {
  return ((seat + 1) % 3) as Seat;
}

/** 估算一副手牌的「总手数」与「结构分」（用于叫分与出牌价值评估） */
function estimateHandStructure(hand: Card[]) {
  if (hand.length === 0) {
    return { turns: 0, bombs: 0, controls: 0, singles: 0, lowSingles: 0 };
  }

  const groups = groupByRank(hand);
  const counts = new Map<number, number>();
  for (const [r, list] of groups.entries()) counts.set(r, list.length);

  let bombs = 0;
  let controls = 0;
  let turns = 0;

  // 1. 王炸
  if ((counts.get(16) || 0) === 1 && (counts.get(17) || 0) === 1) {
    bombs += 1;
    controls += 2;
    turns += 1;
    counts.set(16, 0);
    counts.set(17, 0);
  }

  // 2. 炸弹
  for (let r = 3; r <= 15; r++) {
    if ((counts.get(r) || 0) === 4) {
      bombs += 1;
      controls += 1.5;
      turns += 1;
      counts.set(r, 0);
    }
  }

  // 3. 尽量抽取单顺（贪心保留高价值牌）
  for (let start = 3; start <= 10; start++) {
    let end = start;
    while (end <= 14 && (counts.get(end) || 0) >= 1) end++;
    const len = end - start;
    if (len >= 5) {
      turns += 1;
      for (let r = start; r < end; r++) {
        counts.set(r, (counts.get(r) || 0) - 1);
      }
      start = start - 1; // 允许多条重叠顺子再次检测
    }
  }

  // 4. 统计剩余三张、对子、单张
  let triples = 0;
  let pairs = 0;
  let singles = 0;
  let lowSingles = 0;

  for (let r = 3; r <= 17; r++) {
    const c = counts.get(r) || 0;
    if (c === 3) triples++;
    else if (c === 2) pairs++;
    else if (c === 1) {
      singles++;
      if (r <= 10) lowSingles++;
    }
    if (c > 0) {
      if (r === 17) controls += 1.2;
      else if (r === 16) controls += 0.9;
      else if (r === 15) controls += 0.65 * c;
      else if (r === 14 && c >= 2) controls += 0.4;
    }
  }

  // 三张可以带走一个单张或对子
  const absorbedSingles = Math.min(triples, singles);
  singles -= absorbedSingles;
  const remTriples = triples - absorbedSingles;
  const absorbedPairs = Math.min(remTriples, pairs);
  pairs -= absorbedPairs;

  turns += triples + pairs + singles;
  return { turns, bombs, controls, singles, lowSingles };
}

/** 评估叫分建议（给 AI 叫分与玩家教学建议） */
export function evaluateBid(hand: Card[], currentHighestBid: number): BidAdvice {
  const groups = groupByRank(hand);
  const hasBigJoker = groups.has(17);
  const hasSmallJoker = groups.has(16);
  const twoCount = groups.get(15)?.length || 0;
  const aceCount = groups.get(14)?.length || 0;

  let bombCount = 0;
  for (const [, list] of groups.entries()) {
    if (list.length === 4) bombCount++;
  }
  const hasRocket = hasBigJoker && hasSmallJoker;

  const { turns, lowSingles } = estimateHandStructure(hand);

  let score = 0;
  if (hasRocket) score += 8;
  else {
    if (hasBigJoker) score += 4;
    if (hasSmallJoker) score += 3;
  }
  score += twoCount * 2.2;
  score += aceCount * 0.85;
  score += bombCount * 5.2;
  if (turns <= 6) score += 2.5;
  else if (turns >= 10) score -= 2;
  if (lowSingles >= 5) score -= 1.5;

  let idealBid: 0 | 1 | 2 | 3 = 0;
  if (score >= 9.5) idealBid = 3;
  else if (score >= 6.4) idealBid = 2;
  else if (score >= 4.2) idealBid = 1;

  const finalBid: 0 | 1 | 2 | 3 = idealBid > currentHighestBid ? idealBid : 0;

  const highlights: string[] = [];
  if (hasRocket) highlights.push('手握王炸');
  else if (hasBigJoker) highlights.push('有大王控场');
  else if (hasSmallJoker) highlights.push('有小王');
  if (bombCount > 0) highlights.push(`${bombCount} 个炸弹`);
  if (twoCount >= 2) highlights.push(`${twoCount} 张 2`);
  if (turns <= 7) highlights.push(`牌型整齐(约${turns}手)`);

  let reason = '';
  if (finalBid === 3) {
    reason = `${highlights.join('、') || '大牌充足'}，控牌权极强，果断叫 3 分抢地主！`;
  } else if (finalBid === 2) {
    reason = `${highlights.join('、') || '牌力中上'}，整体牌力不错，适合叫 2 分试探。`;
  } else if (finalBid === 1) {
    reason = `${highlights.join('、') || '略有大牌'}，手牌尚可，可叫 1 分博一下底牌。`;
  } else if (idealBid > 0 && currentHighestBid >= idealBid) {
    reason = `当前已叫到 ${currentHighestBid} 分，本手牌力略逊一筹，稳健选择不叫更安全。`;
  } else {
    reason = `大牌较少且散牌偏多（约 ${turns} 手），建议不叫，做农民配合队友更稳。`;
  }

  return { bid: finalBid, strength: Number(score.toFixed(1)), reason };
}

function removeCards(hand: Card[], played: Card[]): Card[] {
  const ids = new Set(played.map((c) => c.id));
  return hand.filter((c) => !ids.has(c.id));
}

export interface ChooseMoveContext {
  hand: Card[];
  seat: Seat;
  landlordSeat: Seat;
  target: Pattern | null;
  lastPlaySeat: Seat | null;
  handCounts: Record<Seat, number>;
  difficulty: Difficulty;
}

/**
 * 核心出牌智能引擎（同时驱动 AI 牌友与「AI 教练支招」）
 */
export function chooseBestMove(ctx: ChooseMoveContext): MoveDecision {
  const { hand, seat, landlordSeat, target, lastPlaySeat, handCounts, difficulty } = ctx;
  const sorted = sortCards(hand);
  const candidates = findBeatingMoves(sorted, target);

  if (candidates.length === 0) {
    return {
      cards: [],
      pattern: null,
      reason: '当前手牌无法压过桌面牌型，选择「不出」。',
    };
  }

  // 0. 一手出完绝杀：任何时候只要能直接走完，立刻出！
  const instantWin = candidates.find((c) => c.cards.length === sorted.length);
  if (instantWin) {
    return {
      cards: instantWin.cards,
      pattern: instantWin,
      reason: `一手「${instantWin.label}」直接清空手牌，锁定胜局！`,
    };
  }

  const nextS = nextSeat(seat);
  const prevS = nextSeat(nextS);
  const nextIsOpponent = !isTeammate(seat, nextS, landlordSeat);
  const prevIsOpponent = !isTeammate(seat, prevS, landlordSeat);

  const oppMinCards = Math.min(
    nextIsOpponent ? handCounts[nextS] : 99,
    prevIsOpponent ? handCounts[prevS] : 99
  );
  const nextCount = handCounts[nextS];

  const teammateSeat: Seat | null =
    seat === landlordSeat ? null : nextIsOpponent ? prevS : nextS;
  const teammateCount = teammateSeat !== null ? handCounts[teammateSeat] : 99;

  // =========================================================
  // 场景 A：自由先手（桌面上无待压制牌）
  // =========================================================
  if (!target) {
    // 进阶技巧：检查两手必胜（王炸/大炸弹 + 剩余一手走完）
    for (const c of candidates) {
      if (c.type === 'rocket' || c.type === 'bomb') {
        const rem = removeCards(sorted, c.cards);
        if (rem.length > 0 && analyzePattern(rem, null)) {
          return {
            cards: c.cards,
            pattern: c,
            reason: `先用${c.label}稳拿绝对牌权，下一手刚好一次性走完获胜！`,
          };
        }
      }
    }

    // 队友报单（仅剩 1 张）：主动喂一张最小单牌送队友走！
    if (teammateCount === 1 && difficulty === 'standard') {
      const singles = candidates
        .filter((c) => c.type === 'single')
        .sort((a, b) => a.mainRank - b.mainRank);
      if (singles.length > 0 && singles[0].mainRank <= 12) {
        return {
          cards: singles[0].cards,
          pattern: singles[0],
          reason: `队友仅剩 1 张牌，送出一张小单牌「${RANK_LABELS[singles[0].mainRank]}」助攻队友冲线！`,
        };
      }
    }

    // 队友报双（仅剩 2 张）：尝试喂小对子
    if (teammateCount === 2 && difficulty === 'standard') {
      const pairs = candidates
        .filter((c) => c.type === 'pair')
        .sort((a, b) => a.mainRank - b.mainRank);
      if (pairs.length > 0 && pairs[0].mainRank <= 11) {
        return {
          cards: pairs[0].cards,
          pattern: pairs[0],
          reason: `队友仅剩 2 张，送出小对子「${pairs[0].label}」帮队友接牌！`,
        };
      }
    }

    const baseStruct = estimateHandStructure(sorted);
    let best: { pattern: Pattern; score: number; reason: string } | null = null;

    // 农民协作定位：地主上家（下家就是地主）在先手时优先出中大单张顶牌或走组合牌，绝不轻易放 3/4/5 给地主顺走
    const isLandlordPrev = seat !== landlordSeat && nextS === landlordSeat;

    for (const cand of candidates) {
      // 非残局先手尽量不出炸弹和王炸
      if (cand.type === 'rocket' || cand.type === 'bomb') continue;

      const rem = removeCards(sorted, cand.cards);
      const after = estimateHandStructure(rem);

      // 核心评分：手数下降越多越好 + 一次消掉牌数越多越好 + 优先低点数保留大牌控制权
      let score = (baseStruct.turns - after.turns) * 28 + cand.length * 4.2;

      // 偏好组合牌（飞机 > 顺子/连对 > 三带 > 对子 > 单张），非冲刺局严禁把炸弹拆成四带二
      if (cand.type.startsWith('airplane')) score += 16;
      else if (cand.type === 'straight' || cand.type === 'double_straight') score += 13;
      else if (cand.type === 'triple_single' || cand.type === 'triple_pair') score += 10;
      else if (cand.type === 'triple') score += 5;
      else if (cand.type === 'pair') score += 3;
      else if (cand.type === 'four_two_single' || cand.type === 'four_two_pair') score -= 65;

      // 优先出低点牌，保留 2/王/A 控制权
      score -= cand.mainRank * 1.45;
      if (cand.mainRank >= 15) score -= 16;
      if (cand.mainRank >= 16) score -= 24;

      // 地主上家顶牌策略（进阶模式生效）：若要出单张，偏好 J/Q/K 顶住地主小牌，避免白送 3~7
      if (isLandlordPrev && difficulty === 'standard' && cand.type === 'single' && handCounts[landlordSeat] > 2) {
        if (cand.mainRank >= 11 && cand.mainRank <= 13) score += 14;
        else if (cand.mainRank <= 7) score -= 10;
      }

      // 严禁在非终局随意拆毁手中炸弹
      if (after.bombs < baseStruct.bombs && rem.length > 2) score -= 120;

      // 关键防守：下家是对手且报单（剩 1 张）！
      let reason = '';
      if (nextIsOpponent && nextCount === 1) {
        if (cand.type === 'single') {
          if (cand.mainRank >= 14) {
            score += 12; // 顶大单卡住下家
            reason = `下家对手已报单，打出高张「${cand.label}」顶牌防偷跑！`;
          } else {
            score -= 42; // 严禁给报单对手送小单！
          }
        } else {
          score += 18;
          reason = `下家对手仅剩 1 张单牌，优先走「${cand.label}」既减手数又不送单！`;
        }
      } else if (nextIsOpponent && nextCount === 2) {
        if (cand.type === 'pair' && cand.mainRank <= 12) {
          score -= 22;
        }
      }

      if (!reason) {
        if (cand.type.startsWith('airplane') || cand.type === 'straight' || cand.type === 'double_straight') {
          reason = `先手打「${cand.label}」一口气消化 ${cand.length} 张牌，大幅减少剩余手数。`;
        } else if (cand.type === 'triple_single' || cand.type === 'triple_pair') {
          reason = `打出「${cand.label}」顺带清理低点杂牌，同时保留大牌控场。`;
        } else if (cand.type === 'pair') {
          reason = `先走小对子「${cand.label}」试探牌型分布，留大牌掌握主动权。`;
        } else {
          reason = `出「${cand.label}」顺走散牌，保持整体牌型完整。`;
        }
      }

      if (!best || score > best.score) {
        best = { pattern: cand, score, reason };
      }
    }

    if (best) {
      return { cards: best.pattern.cards, pattern: best.pattern, reason: best.reason };
    }

    // 兜底（比如手里只剩炸弹/王炸）
    const fallback = candidates[0];
    return {
      cards: fallback.cards,
      pattern: fallback,
      reason: `打出「${fallback.label}」掌握牌权。`,
    };
  }

  // =========================================================
  // 场景 B：跟牌 / 压牌（桌面有 target）
  // =========================================================
  const lastIsTeammate =
    lastPlaySeat !== null && isTeammate(seat, lastPlaySeat, landlordSeat);

  // 1. 队友配合逻辑：如果当前桌面最大牌是队友出的
  if (lastIsTeammate) {
    // 若队友快赢了（<=4张），或者队友打出的已经足够大（>=K的单张、>=J的对子、顺子/三带/炸弹），直接过牌让队友控场！
    const teammateStrong =
      teammateCount <= 4 ||
      target.type === 'bomb' ||
      target.type === 'rocket' ||
      (target.type === 'single' && target.mainRank >= 13) ||
      (target.type === 'pair' && target.mainRank >= 11) ||
      target.length >= 4;

    if (teammateStrong) {
      return {
        cards: [],
        pattern: null,
        reason: `桌面是队友的「${target.label}」，主动过牌把牌权留给队友继续控场！`,
      };
    }

    // 即使队友出的是中小牌，如果只剩下用 2/王/炸弹 才能压，也不要硬压队友
    const cheapFollows = candidates.filter(
      (c) => c.type === target.type && c.mainRank <= 14
    );
    if (cheapFollows.length === 0) {
      return {
        cards: [],
        pattern: null,
        reason: `这是队友的牌，无需消耗大牌或炸弹内耗，选择过牌。`,
      };
    }

    // 如果自己手牌也很少且能顺手低成本接牌，就顺一张；在练习模式下温和顺牌
    const bestCheap = cheapFollows.sort((a, b) => a.mainRank - b.mainRank)[0];
    const baseStruct = estimateHandStructure(sorted);
    const afterStruct = estimateHandStructure(removeCards(sorted, bestCheap.cards));
    if (afterStruct.turns <= baseStruct.turns && bestCheap.mainRank <= 12) {
      return {
        cards: bestCheap.cards,
        pattern: bestCheap,
        reason: `顺手用中张「${bestCheap.label}」接过队友小牌，不拆牌型同时压制地主。`,
      };
    }
    return {
      cards: [],
      pattern: null,
      reason: `让队友继续出牌更划算，保持自身牌型完整。`,
    };
  }

  // 2. 对手出牌：按局势评估「是否压制」与「用哪张压制」
  const oppDanger = oppMinCards <= 3;
  const oppWarning = oppMinCards <= 6;
  const isFarmerVsLandlord = seat !== landlordSeat;
  const baseStruct = estimateHandStructure(sorted);

  const sameTypeMoves = candidates.filter((c) => c.type === target.type);
  const bombMoves = candidates.filter((c) => c.type === 'bomb' || c.type === 'rocket');

  // 评估同类型跟牌
  let bestSame: { pattern: Pattern; cost: number } | null = null;
  for (const cand of sameTypeMoves) {
    const after = estimateHandStructure(removeCards(sorted, cand.cards));
    // 成本越低越好：不拆炸弹、不增加手数、点数尽量小
    let cost = cand.mainRank * 1.45;
    if (after.bombs < baseStruct.bombs) cost += 65;
    cost += (after.turns - baseStruct.turns) * 22;
    if (cand.mainRank >= 15) cost += isFarmerVsLandlord ? 5 : 10;
    if (cand.mainRank >= 16) cost += isFarmerVsLandlord ? 11 : 17;

    if (!bestSame || cost < bestSame.cost) {
      bestSame = { pattern: cand, cost };
    }
  }

  if (bestSame) {
    const p = bestSame.pattern;
    const after = estimateHandStructure(removeCards(sorted, p.cards));
    const brokeBomb = after.bombs < baseStruct.bombs;
    const tooCostly =
      !oppDanger &&
      (brokeBomb ||
        (after.turns > baseStruct.turns + 1 &&
          p.mainRank >= (isFarmerVsLandlord ? 16 : 15) &&
          sorted.length > 7));

    if (!tooCostly || oppDanger) {
      let reason = `用「${p.label}」最小代价压过对手，抢回出牌节奏。`;
      if (oppDanger) {
        reason = `对手仅剩 ${oppMinCards} 张牌，果断出「${p.label}」全力拦截！`;
      } else if (after.turns < baseStruct.turns) {
        reason = `出「${p.label}」刚好压制对手且顺手减少 1 手牌，一举两得。`;
      }
      return { cards: p.cards, pattern: p, reason };
    }
  }

  // 3. 考虑是否动用炸弹 / 王炸
  if (bombMoves.length > 0) {
    const smallestBomb = bombMoves.sort((a, b) =>
      a.type === 'rocket' ? 1 : b.type === 'rocket' ? -1 : a.mainRank - b.mainRank
    )[0];

    const remAfterBomb = removeCards(sorted, smallestBomb.cards);
    const remStruct = estimateHandStructure(remAfterBomb);

    const shouldBomb =
      oppDanger ||
      remStruct.turns <= 2 ||
      (isFarmerVsLandlord && teammateCount <= 3) ||
      (oppWarning && difficulty === 'standard' && target.length >= 4) ||
      (target.type === 'bomb' && remStruct.turns <= 4);

    if (shouldBomb) {
      return {
        cards: smallestBomb.cards,
        pattern: smallestBomb,
        reason: oppDanger
          ? `警报！对手只剩 ${oppMinCards} 张牌，果断亮出「${smallestBomb.label}」逆转翻倍抢回牌权！`
          : `自身只剩约 ${remStruct.turns} 手牌，打出「${smallestBomb.label}」接管牌桌直奔终点！`,
      };
    }
  }

  return {
    cards: [],
    pattern: null,
    reason: '此时强行拆牌或交炸弹代价太高，先「不出」保留大牌等下一轮机会。',
  };
}
