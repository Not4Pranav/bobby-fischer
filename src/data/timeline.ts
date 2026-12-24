export interface SourceLink {
  label: string;
  url: string;
}

export interface LifeMilestone {
  id: string;
  year: string;
  title: string;
  date: string;
  summary: string;
  body: string[];
  sources: SourceLink[];
  image?: string;
  imageAlt?: string;
  imageCredit?: string;
  relatedHref?: string;
  relatedLabel?: string;
  annotationKind: 'documented' | 'interpretation';
}

export const LIFE_TIMELINE: LifeMilestone[] = [
  {
    id: '1943-born',
    year: '1943',
    title: 'Born in Chicago',
    date: '9 March 1943',
    summary: 'Robert James Fischer was born in Chicago, Illinois.',
    body: [
      'Robert James Fischer was born on 9 March 1943 in Chicago. His family soon moved to Brooklyn, where he grew up.',
      'The later public record of his childhood is thin, but the outline is stable: he was raised by his mother, Regina, alongside his older sister Joan and brother-in-law Russell.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer — early life', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
      { label: 'Frank Brady, Endgame (2011) — biographical record', url: 'https://search.worldcat.org/title/Endgame%3A%20Bobby%20Fischer\'s%20Remarkable%20Rise%20and%20Fall%20from%20Grace/oclc/630500119' },
    ],
    annotationKind: 'documented',
  },
  {
    id: '1949-learns-chess',
    year: '1949',
    title: 'A chess set at six',
    date: '1949',
    summary: 'Fischer learned the moves at age six after his sister brought home a chess set.',
    body: [
      'The frequently repeated account is simple: Joan Fischer bought a chess set from a candy store and learned the moves with her younger brother. Bobby took to the game immediately.',
      'This is not the first time a child learned chess, but it is the point at which the later biography begins. The timeline therefore corrects the vague claim that he “gained attention” in 1949: he learned the game.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer — early life', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
      { label: 'Frank Brady, Endgame (2011) — biographical record', url: 'https://search.worldcat.org/title/Endgame%3A%20Bobby%20Fischer\'s%20Remarkable%20Rise%20and%20Fall%20from%20Grace/oclc/630500119' },
    ],
    annotationKind: 'documented',
  },
  {
    id: '1956-weekend',
    year: '1956',
    title: 'The Game of the Century',
    date: '17 October 1956',
    summary: 'Fischer won the U.S. Junior Championship and defeated Donald Byrne at the Marshall Chess Club.',
    body: [
      'On 17 October 1956, the 13-year-old Fischer played Donald Byrne in the third Lessing J. Rosenwald Trophy Tournament at the Marshall Chess Club in New York. Fischer had the black pieces.',
      'The score, preserved in full in this archive, includes 17...Be6, the move with which the game is most often identified, and finishes 41...Rc2#. The game became known as the Game of the Century.',
    ],
    sources: [
      { label: 'chess.rodeo: Byrne vs Fischer, 1956', url: 'https://chess.rodeo/library/games/byrne-fischer-new-york-rosenwald-1956' },
      { label: 'Wikipedia: Game of the Century', url: 'https://en.wikipedia.org/wiki/Game_of_the_Century_(chess)' },
    ],
    image: '/archive/bobby-fischer-1956.jpg',
    imageAlt: 'Bobby Fischer, aged thirteen, photographed at the Manhattan Chess Club in April 1956.',
    imageCredit: 'United Press, 3 April 1956. Public domain, via Wikimedia Commons.',
    relatedHref: '/games/game-of-the-century',
    relatedLabel: 'Replay the complete game',
    annotationKind: 'documented',
  },
  {
    id: '1958-titles',
    year: '1958',
    title: 'U.S. Champion and grandmaster',
    date: '1958',
    summary: 'At fourteen he won the U.S. Championship; later in the year he became a grandmaster at fifteen.',
    body: [
      'Fischer won the 1957–58 U.S. Championship in January 1958 at the age of fourteen, becoming the youngest U.S. champion to that point.',
      'The FIDE grandmaster title followed later in 1958. He was fifteen, then the youngest grandmaster in history. The archive groups the two achievements in one milestone rather than treating them as unrelated events.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer — career', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
    ],
    annotationKind: 'documented',
  },
  {
    id: '1962-curacao',
    year: '1962',
    title: 'The Candidates at Curaçao',
    date: '1962',
    summary: 'Fischer finished fourth and publicly accused the Soviet players of collusion.',
    body: [
      'Fischer played the Candidates Tournament in Curaçao in 1962, finishing fourth. He did not qualify for a world championship match.',
      'He publicly accused the Soviet players of agreeing quick draws among themselves. The accusation is part of the historical record; the archive reports it as a controversy, not as a settled fact about every game.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer — 1962 Candidates', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
    ],
    annotationKind: 'documented',
  },
  {
    id: '1970-palma',
    year: '1970',
    title: 'Winner at Palma de Mallorca',
    date: '1970',
    summary: 'Fischer won the Palma de Mallorca Interzonal and advanced to the Candidates.',
    body: [
      'Fischer won the Interzonal tournament at Palma de Mallorca in 1970. The result put him into the 1971 Candidates matches.',
      'The Interzonal was the start of a run of tournament and match victories that carried him to the world title in 1972.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer — 1970 Interzonal', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
      { label: 'OlimpBase: Interzonal, Palma de Mallorca 1970', url: 'https://olimpbase.org/ind-wcc/wc1972-iz.html' },
    ],
    relatedHref: '/games/palma-1970',
    relatedLabel: 'Open the 23 games',
    annotationKind: 'documented',
  },
  {
    id: '1971-candidates',
    year: '1971',
    title: 'Three Candidates matches',
    date: '1971',
    summary: 'Fischer beat Taimanov 6–0, Larsen 6–0 and Petrosian 6½–2½.',
    body: [
      'Fischer defeated Mark Taimanov 6–0 in Vancouver, Bent Larsen 6–0 in Denver and Tigran Petrosian 6½–2½ in Buenos Aires. All twenty-one games are in this archive.',
      'The scores, not remembered summaries, are the foundation of the Games section. The 1971 matches were the direct route to Boris Spassky and Reykjavik.',
    ],
    sources: [
      { label: 'chess.rodeo: Fischer vs Taimanov, 1971', url: 'https://chess.rodeo/library/pairs/fischer-vs-taimanov?from=1971&to=1971' },
      { label: 'chess.rodeo: Fischer vs Larsen, 1971', url: 'https://chess.rodeo/library/pairs/fischer-vs-larsen?from=1971&to=1971' },
      { label: 'chess.rodeo: Fischer vs Petrosian, 1971', url: 'https://chess.rodeo/library/pairs/fischer-vs-petrosian?from=1971&to=1971' },
    ],
    relatedHref: '/games/petrosian-1971',
    relatedLabel: 'Open the Candidates matches',
    annotationKind: 'documented',
  },
  {
    id: '1972-world-champion',
    year: '1972',
    title: 'World Chess Champion',
    date: '1 September 1972',
    summary: 'Fischer defeated Boris Spassky 12½–8½ in Reykjavik.',
    body: [
      'The World Chess Championship was played at Laugardalshöll in Reykjavik. After 21 games, Fischer had won 12½–8½. Game 2 had been awarded to Spassky when Fischer did not appear.',
      'Fischer became the first American-born player to win the undisputed world title. The contemporary press framed the match in Cold War terms; the archive treats that framing as historical context, not as the whole meaning of the chess.',
    ],
    sources: [
      { label: 'chess.rodeo: Fischer vs Spassky, 1972', url: 'https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972' },
      { label: 'Wikipedia: World Chess Championship 1972', url: 'https://en.wikipedia.org/wiki/World_Chess_Championship_1972' },
    ],
    image: '/archive/bobby-fischer-1972.jpg',
    imageAlt: 'Bobby Fischer in Amsterdam, 31 January 1972.',
    imageCredit: 'Bert Verhoeff for Anefo / Dutch National Archives. CC0, via Wikimedia Commons.',
    relatedHref: '/world-championship',
    relatedLabel: 'Enter the 1972 chapter',
    annotationKind: 'documented',
  },
  {
    id: '1975-forfeit',
    year: '1975',
    title: 'The title passes without a match',
    date: '1975',
    summary: 'FIDE declared Anatoly Karpov World Champion after Fischer did not defend the title.',
    body: [
      'Fischer did not agree terms to defend his title in 1975. FIDE declared Anatoly Karpov the new World Champion by default.',
      'The dispute is often reduced to a refusal to play. The record is more specific: the number of games, prize fund and match conditions were all part of the negotiation. Fischer did not play the match.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer — 1975', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
    ],
    annotationKind: 'documented',
  },
  {
    id: '1992-rematch',
    year: '1992',
    title: 'The unofficial rematch',
    date: '1992',
    summary: 'Fischer defeated Spassky again in Yugoslavia while UN sanctions were in force.',
    body: [
      'Fischer and Spassky played a 30-game rematch in Yugoslavia in 1992. Fischer won 17½–12½.',
      'The match was not an official world championship and was played while UN sanctions were in place. The archive calls it an unofficial rematch rather than a second title match.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer — 1992 rematch', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
      { label: 'chess.rodeo: 1992 match scores', url: 'https://chess.rodeo/library/pairs/fischer-vs-spassky' },
    ],
    relatedHref: '/games/rematch-1992',
    relatedLabel: 'Open the 1992 match',
    annotationKind: 'documented',
  },
  {
    id: '1996-chess960',
    year: '1996',
    title: 'Fischer Random Chess announced',
    date: '1996',
    summary: 'Fischer presented his randomized starting-position format in Buenos Aires; FIDE later codified it as Chess960.',
    body: [
      'Fischer announced his version of randomized chess in Buenos Aires in 1996. The starting positions shuffle the back rank subject to bishops-on-opposite-colours and king-between-rooks rules.',
      'FIDE later codified the format as Chess960. The separate Chess960 laboratory on this site uses the Scharnagl numbering 0–959 and the standard castling rules.',
    ],
    sources: [
      { label: 'Wikipedia: Chess960', url: 'https://en.wikipedia.org/wiki/Chess960' },
      { label: 'FIDE: Guidelines II — Chess960 Rules', url: 'https://handbook.fide.com/chapter/GuidelinesII' },
    ],
    relatedHref: '/chess960',
    relatedLabel: 'Open the Chess960 laboratory',
    annotationKind: 'documented',
  },
  {
    id: '2004-japan',
    year: '2004–05',
    title: 'Detention and Icelandic citizenship',
    date: '2004–05',
    summary: 'Fischer was detained in Japan over an expired passport; Iceland granted him citizenship and he was released in 2005.',
    body: [
      'Fischer was detained at Narita Airport in 2004 after attempting to travel on an expired United States passport. He spent several months in detention while his legal status was contested.',
      'Iceland granted him citizenship in 2005, and he was released in March 2005. He moved to Iceland, where he spent his final years.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer — later life', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
      { label: 'Wikipedia: Bobby Fischer — detention and citizenship', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
    ],
    annotationKind: 'documented',
  },
  {
    id: '2008-death',
    year: '2008',
    title: 'Death in Reykjavík',
    date: '17 January 2008',
    summary: 'Fischer died in Reykjavík at the age of 64.',
    body: [
      'Robert James Fischer died in Reykjavík on 17 January 2008, aged 64. He had been living in Iceland since his release from detention in Japan.',
      'His grave is in the Selfoss area of Iceland. The archive records the date and place without turning the ending into a metaphor.',
    ],
    sources: [
      { label: 'Wikipedia: Bobby Fischer', url: 'https://en.wikipedia.org/wiki/Bobby_Fischer' },
    ],
    annotationKind: 'documented',
  },
];

export function milestoneById(id: string): LifeMilestone | undefined {
  return LIFE_TIMELINE.find((milestone) => milestone.id === id);
}
