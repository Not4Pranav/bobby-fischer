/**
 * The 1992 Fischer–Spassky rematch is deliberately kept outside the verified
 * 126-game corpus: it was an unofficial match, played under UN sanctions. All
 * 30 game scores are replayable from the Mark Weeks match archive.
 */
export const REMATCH_1992 = {
  kicker: 'Postscript · 1992',
  title: 'The unofficial rematch.',
  dates: 'September – November 1992',
  sites: 'Sveti Stefan, Montenegro, then Belgrade, Serbia',
  format: 'First to 10 wins; draws did not count; no adjournments',
  result: 'Fischer won 10–5, with 15 draws (17½–12½ counting draws)',
  status: 'Unofficial — not a World Championship match',
  summary:
    'Seventeen years after Reykjavík, Fischer played Spassky again in the Federal Republic of Yugoslavia. The match began at Sveti Stefan and moved to Belgrade once a player had won five games. Fischer won 10–5, with 15 draws: 17½–12½ when draws are counted.',
  context:
    'The match was played while UN sports sanctions were in force against the Federal Republic of Yugoslavia. Fischer’s participation brought him into conflict with the US government, which issued a warrant for his arrest; he did not return to the United States. The 1992 match is not widely counted as a World Championship.',
  corpusNote:
    'All 30 game scores are replayable in this archive from the Mark Weeks match record, cross-checked against chess.rodeo’s 30-game listing. The match stays outside the 126-game verified corpus because it was not a World Championship.',
  href: '/games/rematch-1992',
  sources: [
    {
      label: 'Mark Weeks: 1992 Fischer–Spassky match',
      url: 'https://www.mark-weeks.com/aboutcom/pal4/z92irfbs/blz92iix.htm',
    },
    {
      label: 'Wikipedia: Fischer–Spassky (1992 match)',
      url: 'https://en.wikipedia.org/wiki/Fischer%E2%80%93Spassky_(1992_match)',
    },
  ],
} as const;
