export interface DeepLinkParams {
  game: string | null;
  ply: number | null;
  round: number | null;
  plate: string | null;
  tab: string | null;
  puzzle: string | null;
  experiment: string | null;
}

function parsePairs(source: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!source) return result;
  for (const part of source.split('&')) {
    if (!part) continue;
    const [rawKey, rawValue = ''] = part.split('=');
    try {
      result[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue.replace(/\+/g, ' '));
    } catch {
      result[rawKey] = rawValue;
    }
  }
  return result;
}

/** Reads deep-link parameters from the query string and from the hash fallback. */
export function readDeepLink(): DeepLinkParams {
  if (typeof window === 'undefined') {
    return { game: null, ply: null, round: null, plate: null, tab: null, puzzle: null, experiment: null };
  }
  const query = parsePairs(window.location.search.replace(/^\?/, ''));
  const hash = parsePairs(window.location.hash.replace(/^#/, ''));
  const merged = { ...hash, ...query };
  const toInt = (value: string | undefined): number | null => {
    if (!value) return null;
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const toText = (value: string | undefined): string | null => (value && value.length > 0 ? value : null);
  return {
    game: toText(merged.game),
    ply: toInt(merged.ply),
    round: toInt(merged.round),
    plate: toText(merged.plate),
    tab: toText(merged.tab),
    puzzle: toText(merged.puzzle),
    experiment: toText(merged.experiment),
  };
}

export interface WorkspaceLinkTarget {
  path: string;
  game?: string;
  round?: number;
}

export function buildPositionUrl(target: WorkspaceLinkTarget, ply: number): string {
  const params = new URLSearchParams();
  if (target.game) params.set('game', target.game);
  if (target.round !== undefined) params.set('round', String(target.round));
  params.set('ply', String(Math.max(0, Math.round(ply))));
  return `${target.path}#${params.toString()}`;
}
