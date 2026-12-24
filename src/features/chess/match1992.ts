/**
 * The 1992 Fischer–Spassky rematch sits outside the verified World Championship
 * corpus. Its 30 game records come from the Mark Weeks match archive and are
 * reconstructed into PGN here from headers and movetext.
 */
export const REMATCH_1992_ROUNDS = 30;
export const REMATCH_1992_EVENT = 'Fischer-Spassky rematch (unofficial)';

export interface Rematch1992Json {
  id?: string;
  white_player?: string;
  black_player?: string;
  result?: string;
  library_event?: string;
  library_eco?: string;
  opening_name?: string;
  library_slug?: string;
  source_url?: string;
  movetext: string;
}

export function rematch1992Site(round: number): string {
  return round <= 11 ? 'Sveti Stefan, Yugoslavia' : 'Belgrade, Yugoslavia';
}

export function rematch1992ShortSite(round: number): string {
  return round <= 11 ? 'Sveti Stefan' : 'Belgrade';
}

export function rematch1992Pgn(round: number, json: Rematch1992Json): string {
  const white = json.white_player ?? (round % 2 === 1 ? 'Fischer, Robert James' : 'Spassky, Boris V');
  const black = json.black_player ?? (round % 2 === 1 ? 'Spassky, Boris V' : 'Fischer, Robert James');
  const result = json.result ?? '*';
  const eco = json.library_eco ?? '';
  return [
    `[Event "${REMATCH_1992_EVENT}"]`,
    `[Site "${rematch1992Site(round)}"]`,
    '[Date "1992.??.??"]',
    `[Round "${round}"]`,
    `[White "${white}"]`,
    `[Black "${black}"]`,
    `[Result "${result}"]`,
    eco ? `[ECO "${eco}"]` : null,
    '',
    json.movetext.trim(),
    '',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}
