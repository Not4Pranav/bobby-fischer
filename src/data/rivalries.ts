import type { SourceLink } from './timeline';

export interface RivalProfile {
  id: string;
  name: string;
  aliases: string[];
  role: string;
  relationship: string;
  overview: string;
  styleNote: string;
  styleKind: 'documented' | 'interpretation';
  sources: SourceLink[];
}

export const RIVAL_PROFILES: RivalProfile[] = [
  {
    id: 'spassky',
    name: 'Boris Spassky',
    aliases: ['spassky', 'boris spassky', 'boris v spassky'],
    role: 'World Chess Champion, 1969–1972',
    relationship: 'Fischer’s opponent in the 1972 World Championship and the 1992 unofficial rematch.',
    overview:
      'Spassky was World Champion when Fischer challenged him in Reykjavík. The 1972 match is included in full: 21 entries, with Game 2 a forfeit. Fischer won 12½–8½.',
    styleNote:
      'Spassky’s play combined sharp attacking chess with a flexible, classical approach. The 1972 scores themselves are the archive’s evidence; no single label can contain a career.',
    styleKind: 'interpretation',
    sources: [
      { label: 'Wikipedia: Boris Spassky', url: 'https://en.wikipedia.org/wiki/Boris_Spassky' },
      { label: 'chess.rodeo: Fischer vs Spassky, 1972', url: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972' },
    ],
  },
  {
    id: 'petrosian',
    name: 'Tigran Petrosian',
    aliases: ['petrosian', 'tigran petrosian', 'tigran v petrosian'],
    role: 'World Chess Champion, 1963–1969',
    relationship: 'Fischer’s opponent in the 1971 Candidates final.',
    overview:
      'Petrosian’s reputation for defensive resilience made him a formidable match opponent. Fischer defeated him 6½–2½ in Buenos Aires; all nine games are included in this archive.',
    styleNote:
      'Petrosian was famous for prophylaxis and exchange sacrifices. His drawing and defensive resources are part of the historical assessment; the archive uses the game scores rather than a made-up style rating.',
    styleKind: 'interpretation',
    sources: [
      { label: 'Wikipedia: Tigran Petrosian', url: 'https://en.wikipedia.org/wiki/Tigran_Petrosian' },
      { label: 'chess.rodeo: Fischer vs Petrosian, 1971', url: 'https://chess.rodeo/library/pairs/fischer-vs-petrosian?from=1971&to=1971' },
    ],
  },
  {
    id: 'taimanov',
    name: 'Mark Taimanov',
    aliases: ['taimanov', 'mark taimanov', 'mark e taimanov'],
    role: 'Soviet Grandmaster',
    relationship: 'Fischer’s opponent in the 1971 Candidates quarter-final.',
    overview:
      'Fischer defeated Taimanov 6–0 in Vancouver. All six games are in this archive, with the complete move records and results.',
    styleNote:
      'Taimanov was an attacking player and a strong tournament competitor. The 6–0 match score is the salient fact in this archive; the positions are presented without a fictional private narrative.',
    styleKind: 'interpretation',
    sources: [
      { label: 'Wikipedia: Mark Taimanov', url: 'https://en.wikipedia.org/wiki/Mark_Taimanov' },
      { label: 'chess.rodeo: Fischer vs Taimanov, 1971', url: 'https://chess.rodeo/library/pairs/fischer-vs-taimanov?from=1971&to=1971' },
    ],
  },
  {
    id: 'larsen',
    name: 'Bent Larsen',
    aliases: ['larsen', 'bent larsen'],
    role: 'Danish Grandmaster',
    relationship: 'Fischer’s opponent in the 1971 Candidates semi-final.',
    overview:
      'Larsen was one of the leading players outside the Soviet Union. Fischer beat him 6–0 in Denver; all six games are included here.',
    styleNote:
      'Larsen played inventive, uncompromising chess and was willing to enter irregular positions. The archive’s corpus can show the actual openings and results; it makes no totalising claim about style.',
    styleKind: 'interpretation',
    sources: [
      { label: 'Wikipedia: Bent Larsen', url: 'https://en.wikipedia.org/wiki/Bent_Larsen' },
      { label: 'chess.rodeo: Fischer vs Larsen, 1971', url: 'https://chess.rodeo/library/pairs/fischer-vs-larsen?from=1971&to=1971' },
    ],
  },
  {
    id: 'tal',
    name: 'Mikhail Tal',
    aliases: ['tal', 'mikhail tal'],
    role: 'World Chess Champion, 1960–1961',
    relationship: 'Fischer’s contemporary and a recurring rival in the late 1950s and early 1960s.',
    overview:
      'Tal’s world championship reign overlapped with Fischer’s rise. Fischer and Tal met in Candidates and tournament play; games between them from My 60 Memorable Games are included in the comparison corpus when present.',
    styleNote:
      'Tal was known for speculative sacrifices and sustained tactical pressure. That reputation is a historical description; the comparison tool computes with actual scores, not with a style score.',
    styleKind: 'interpretation',
    sources: [
      { label: 'Wikipedia: Mikhail Tal', url: 'https://en.wikipedia.org/wiki/Mikhail_Tal' },
      { label: 'Fischer, My 60 Memorable Games (1969)', url: 'https://github.com/brianerdelyi/ChessPGN' },
    ],
  },
  {
    id: 'botvinnik',
    name: 'Mikhail Botvinnik',
    aliases: ['botvinnik', 'mikhail botvinnik'],
    role: 'World Chess Champion, 1948–1957, 1958–1960 and 1961–1963',
    relationship: 'The dominant Soviet champion during Fischer’s early career.',
    overview:
      'Botvinnik was World Champion when Fischer began to play internationally. The comparison tool looks for their encounters inside the archive’s corpus; it does not supply a complete head-to-head record.',
    styleNote:
      'Botvinnik’s approach was deeply prepared and positional. That description is sourced from general chess history; the archive’s numerical comparison is limited to the games it actually holds.',
    styleKind: 'interpretation',
    sources: [
      { label: 'Wikipedia: Mikhail Botvinnik', url: 'https://en.wikipedia.org/wiki/Mikhail_Botvinnik' },
      { label: 'Fischer, My 60 Memorable Games (1969)', url: 'https://github.com/brianerdelyi/ChessPGN' },
    ],
  },
];

export function rivalById(id: string): RivalProfile | undefined {
  return RIVAL_PROFILES.find((profile) => profile.id === id);
}

export function rivalMatchesName(profile: RivalProfile, player: string): boolean {
  const lower = player.toLowerCase();
  return profile.aliases.some((alias) => {
    const pattern = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z])${pattern}([^a-z]|$)`).test(lower);
  });
}
