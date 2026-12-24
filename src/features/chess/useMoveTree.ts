'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Move, Square } from 'chessops/types';
import { makeSanAndPlay } from 'chessops/san';
import { parseUci } from 'chessops/util';
import type { LegalMove, LastMove, ReplayMove } from './types';
import {
  applyMove,
  fenFromPosition,
  findPlyBySan as findPlyIndex,
  gameStatus,
  legalMovesFrom,
  movesToDisplaySquare,
  positionFromFen,
} from './rules';

export interface TreeNode {
  id: string;
  parentId: string | null;
  san: string | null;
  uci: string | null;
  fen: string;
  children: string[];
  isMain: boolean;
  lastMove: LastMove | null;
}

export interface PromotionChoice {
  from: Square;
  target: Square;
  moves: LegalMove[];
}

export interface MoveTreeOptions {
  initialFen: string;
  mainline?: ReplayMove[];
  startPly?: number | null;
  onUserMove?: (node: TreeNode, fen: string) => void;
}

interface TreeState {
  nodes: Record<string, TreeNode>;
  currentId: string;
  nextId: number;
}

function initialTree(initialFen: string, mainline: ReplayMove[] | undefined, startPly: number | null | undefined): {
  state: TreeState;
  mainlineIds: string[];
} {
  const root: TreeNode = {
    id: 'root',
    parentId: null,
    san: null,
    uci: null,
    fen: initialFen,
    children: [],
    isMain: true,
    lastMove: null,
  };
  const nodes: Record<string, TreeNode> = { root };
  const mainlineIds: string[] = [];
  let parentId = 'root';
  let pos = positionFromFen(initialFen);

  (mainline ?? []).forEach((entry, index) => {
    const move = parseUci(entry.uci);
    if (!move) return;
    const before = pos.clone();
    const next = pos.clone();
    let san: string;
    try {
      san = makeSanAndPlay(next, move);
    } catch {
      return;
    }
    const id = `main-${index + 1}`;
    const applied = applyMove(before, move);
    const node: TreeNode = {
      id,
      parentId,
      san,
      uci: entry.uci,
      fen: applied.fen,
      children: [],
      isMain: true,
      lastMove: applied.lastMove,
    };
    nodes[id] = node;
    nodes[parentId] = { ...nodes[parentId], children: [...nodes[parentId].children, id] };
    parentId = id;
    pos = next;
    mainlineIds.push(id);
  });

  let currentId = 'root';
  if (startPly !== null && startPly !== undefined && startPly > 0) {
    const mapped = mainlineIds[Math.min(startPly, mainlineIds.length) - 1];
    if (mapped) currentId = mapped;
  }

  return { state: { nodes, currentId, nextId: 1 }, mainlineIds };
}

export function useMoveTree(options: MoveTreeOptions) {
  const { initialFen, mainline, startPly } = options;
  const mainlineKey = mainline?.map((move) => move.uci).join(',') ?? '';
  const seed = useMemo(
    () => initialTree(initialFen, mainline, startPly),
    // A game is treated as a new object when its starting FEN or score changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialFen, mainlineKey, startPly],
  );

  const [state, setState] = useState<TreeState>(seed.state);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [selected, setSelected] = useState<Square | null>(null);
  const [legalMoves, setLegalMoves] = useState<LegalMove[]>([]);
  const [promotion, setPromotion] = useState<PromotionChoice | null>(null);
  const onUserMoveRef = useRef(options.onUserMove);
  onUserMoveRef.current = options.onUserMove;
  const seedKeyRef = useRef('');

  useEffect(() => {
    const key = `${initialFen}|${mainlineKey}|${startPly ?? ''}`;
    if (seedKeyRef.current !== key) {
      seedKeyRef.current = key;
      stateRef.current = seed.state;
      setState(seed.state);
      setSelected(null);
      setLegalMoves([]);
      setPromotion(null);
    }
  }, [initialFen, mainlineKey, startPly, seed]);

  const nodes = state.nodes;
  const currentId = state.currentId;
  const current = nodes[currentId] ?? nodes.root;

  const clearSelection = useCallback(() => {
    setSelected(null);
    setLegalMoves([]);
  }, []);

  const path = useMemo(() => {
    const stack: TreeNode[] = [];
    let cursor: TreeNode | undefined = current;
    let guard = 0;
    while (cursor && guard < 10000) {
      stack.push(cursor);
      cursor = cursor.parentId ? nodes[cursor.parentId] : undefined;
      guard += 1;
    }
    return stack.reverse();
  }, [current, nodes]);

  const position = useMemo(() => positionFromFen(current.fen), [current.fen]);
  const status = useMemo(
    () => gameStatus(position, path.map((node) => node.fen)),
    [position, path],
  );
  const kingSquare = useMemo(
    () => (status.inCheck ? (position.board.kingOf(position.turn) ?? null) : null),
    [position, status.inCheck],
  );

  const playMove = useCallback((move: Move) => {
    const previous = stateRef.current;
    const base = previous.nodes[previous.currentId];
    if (!base) return;
    const pos = positionFromFen(base.fen);
    const before = pos.clone();
    const next = pos.clone();
    const san = makeSanAndPlay(next, move);
    const applied = applyMove(before, move);
    const existing = base.children
      .map((id) => previous.nodes[id])
      .find((child) => child && child.uci === applied.uci);
    setSelected(null);
    setLegalMoves([]);
    setPromotion(null);
    if (existing) {
      const nextState = { ...previous, currentId: existing.id };
      stateRef.current = nextState;
      setState(nextState);
      if (onUserMoveRef.current) onUserMoveRef.current(existing, existing.fen);
      return;
    }
    const id = `var-${previous.nextId}`;
    const child: TreeNode = {
      id,
      parentId: base.id,
      san,
      uci: applied.uci,
      fen: applied.fen,
      children: [],
      isMain: false,
      lastMove: applied.lastMove,
    };
    const nextState: TreeState = {
      ...previous,
      nextId: previous.nextId + 1,
      currentId: id,
      nodes: {
        ...previous.nodes,
        [base.id]: { ...base, children: [...base.children, id] },
        [id]: child,
      },
    };
    stateRef.current = nextState;
    setState(nextState);
    if (onUserMoveRef.current) onUserMoveRef.current(child, child.fen);
  }, []);

  const tryMoveFromTo = useCallback(
    (from: Square, target: Square, promotionRole?: LegalMove['promotion']): boolean => {
      if (current.fen !== nodes[currentId]?.fen) return false;
      const pos = positionFromFen(current.fen);
      let matches = movesToDisplaySquare(pos, from, target, promotionRole);
      if (matches.length === 0) {
        setSelected(null);
        setLegalMoves([]);
        setPromotion(null);
        return false;
      }
      if (matches.length > 1 && !promotionRole) {
        setSelected(from);
        setLegalMoves(matches);
        setPromotion({ from, target, moves: matches });
        return true;
      }
      if (matches.length === 1) {
        const move = parseUci(matches[0].uci);
        if (move) playMove(move);
        return true;
      }
      return true;
    },
    [current, currentId, nodes, playMove],
  );

  const selectSquare = useCallback(
    (square: Square) => {
      if (promotion) return;
      if (selected !== null) {
        if (square === selected) {
          if (legalMoves.some((move) => move.displayTo === square)) {
            tryMoveFromTo(selected, square);
            return;
          }
          clearSelection();
          return;
        }
        if (legalMoves.some((move) => move.displayTo === square)) {
          tryMoveFromTo(selected, square);
          return;
        }
        if (legalMoves.some((move) => move.to === square)) {
          tryMoveFromTo(selected, square);
          return;
        }
      }
      const pos = positionFromFen(current.fen);
      const piece = pos.board.get(square);
      if (piece && piece.color === pos.turn) {
        setSelected(square);
        setLegalMoves(legalMovesFrom(pos, square));
        setPromotion(null);
      } else {
        clearSelection();
      }
    },
    [clearSelection, current.fen, legalMoves, promotion, selected, tryMoveFromTo],
  );

  const choosePromotion = useCallback(
    (role: LegalMove['promotion']) => {
      if (!promotion) return;
      const match = promotion.moves.find((move) => move.promotion === role);
      setPromotion(null);
      if (match) {
        const move = parseUci(match.uci);
        if (move) playMove(move);
      }
    },
    [playMove, promotion],
  );

  const cancelPromotion = useCallback(() => {
    setPromotion(null);
    clearSelection();
  }, [clearSelection]);

  const navigate = useCallback((id: string) => {
    const previous = stateRef.current;
    if (!previous.nodes[id]) return;
    const nextState = { ...previous, currentId: id };
    stateRef.current = nextState;
    setState(nextState);
    setSelected(null);
    setLegalMoves([]);
    setPromotion(null);
  }, []);

  const stepBack = useCallback(() => {
    if (!current.parentId) return;
    navigate(current.parentId);
  }, [current.parentId, navigate]);

  const stepForward = useCallback(() => {
    if (current.children.length === 0) return;
    const mainChild = current.children.find((id) => nodes[id]?.isMain);
    navigate(mainChild ?? current.children[current.children.length - 1]);
  }, [current.children, navigate, nodes]);

  const reset = useCallback(() => {
    stateRef.current = seed.state;
    setState(seed.state);
    setSelected(null);
    setLegalMoves([]);
    setPromotion(null);
  }, [seed.state]);

  const jumpToPly = useCallback(
    (ply: number) => {
      const id = ply <= 0 ? 'root' : seed.mainlineIds[Math.min(ply, seed.mainlineIds.length) - 1];
      navigate(id ?? 'root');
    },
    [navigate, seed.mainlineIds],
  );

  const jumpToEnd = useCallback(() => {
    const id = seed.mainlineIds[seed.mainlineIds.length - 1] ?? 'root';
    navigate(id);
  }, [navigate, seed.mainlineIds]);

  const goToMainlineFromCurrent = useCallback(() => {
    const id = seed.mainlineIds[Math.max(0, Math.min(path.length - 1, seed.mainlineIds.length) - 1)];
    if (id) navigate(id);
  }, [navigate, path.length, seed.mainlineIds]);

  return {
    nodes,
    current,
    currentId,
    path,
    fen: current.fen,
    turn: position.turn,
    selected,
    legalMoves,
    promotion,
    status,
    kingSquare,
    lastMove: current.lastMove,
    atStart: current.parentId === null,
    atMainlineEnd: currentId === (seed.mainlineIds[seed.mainlineIds.length - 1] ?? 'root'),
    canGoBack: current.parentId !== null,
    canGoForward: current.children.length > 0,
    goBack: stepBack,
    goForward: stepForward,
    navigate,
    reset,
    jumpToPly,
    jumpToEnd,
    goToMainlineFromCurrent,
    selectSquare,
    tryMoveFromTo,
    playMove,
    choosePromotion,
    cancelPromotion,
    clearSelection,
    setSelectedSquare: setSelected,
    findPlyBySan: (san: string, occurrence = 0) => findPlyIndex(mainline ?? [], san, occurrence) + 1,
    initialFen,
    mainlineIds: seed.mainlineIds,
    variationsAtCurrent: current.children
      .map((id) => nodes[id])
      .filter(Boolean)
      .map((node) => ({ id: node.id, san: node.san, isMain: node.isMain })),
  };
}
