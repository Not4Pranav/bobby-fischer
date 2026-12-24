'use client';

import type { TreeNode } from '@/features/chess/useMoveTree';

export interface MoveListProps {
  mainline: TreeNode[];
  currentId: string;
  currentPath: TreeNode[];
  annotatedIds: Set<string>;
  variations: { id: string; san: string | null; isMain: boolean }[];
  onNavigate: (id: string) => void;
  onReturnToMainline: () => void;
  emptyMessage?: string;
}

export default function MoveList({
  mainline,
  currentId,
  currentPath,
  annotatedIds,
  variations,
  onNavigate,
  onReturnToMainline,
  emptyMessage,
}: MoveListProps) {
  const currentIsVariation = currentPath.some((node) => node.parentId !== null && !node.isMain);
  const grouped: { number: number; white?: TreeNode; black?: TreeNode }[] = [];
  mainline.forEach((node, index) => {
    const number = Math.floor(index / 2) + 1;
    let row = grouped[grouped.length - 1];
    if (!row || row.number !== number) {
      row = { number };
      grouped.push(row);
    }
    if (index % 2 === 0) row.white = node;
    else row.black = node;
  });

  return (
    <div className="move-list">
      <div className="move-list-head">
        <span>Move record</span>
        <span className="mono">{mainline.length} plies</span>
      </div>
      {mainline.length === 0 ? (
        <div style={{ padding: 14 }}>
          <p className="small" style={{ margin: 0 }}>
            {emptyMessage ?? 'No mainline moves are present.'}
          </p>
        </div>
      ) : (
        <div className="move-list-scroll">
          {grouped.map((row) => (
            <div key={row.number} className="move-line">
              <span className="move-number">{row.number}.</span>
              <span className="move-sans">
                {[row.white, row.black].filter(Boolean).map((node) =>
                  node ? (
                    <button
                      key={node.id}
                      type="button"
                      className={`move-ply${node.id === currentId ? ' is-current' : ''}${
                        annotatedIds.has(node.id) ? ' is-annotated' : ''
                      }`}
                      onClick={() => onNavigate(node.id)}
                      aria-label={`Move ${node.san}${annotatedIds.has(node.id) ? ', annotated' : ''}`}
                      aria-current={node.id === currentId ? 'step' : undefined}
                    >
                      {node.san}
                    </button>
                  ) : null,
                )}
              </span>
            </div>
          ))}
          {currentIsVariation ? (
            <div className="variation-row">
              <span className="small" style={{ marginRight: 8 }}>
                Current line:
              </span>
              {currentPath
                .filter((node) => node.id !== 'root')
                .slice(-8)
                .map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    className={`variation-button${node.id === currentId ? ' is-main' : ''}`}
                    onClick={() => onNavigate(node.id)}
                  >
                    {node.san}
                  </button>
                ))}
              <button type="button" className="variation-button" onClick={onReturnToMainline}>
                Return to mainline
              </button>
            </div>
          ) : null}
          {variations.length > 0 ? (
            <div className="variation-row">
              <span className="small" style={{ marginRight: 8 }}>
                From this position:
              </span>
              {variations.map((variation) => (
                <button
                  key={variation.id}
                  type="button"
                  className={`variation-button${variation.isMain ? ' is-main' : ''}`}
                  onClick={() => onNavigate(variation.id)}
                >
                  {variation.san}
                  {variation.isMain ? ' · main' : ''}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
