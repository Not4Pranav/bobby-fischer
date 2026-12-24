export interface CrosstableRow {
  position: string;
  name: string;
  points: string;
}

export interface Crosstable {
  eventId: string;
  title: string;
  note: string;
  rows: CrosstableRow[];
  sourceName: string;
  sourceUrl: string;
}

/**
 * Hand-checked final standings for marquee events. Only events whose crosstable
 * has been checked against the source are listed here; other events derive
 * Fischer's score from the games in the archive.
 */
export const CROSSTABLES: Record<string, Crosstable> = {
  '1970-palma-de-mallorca-interzonal': {
    eventId: '1970-palma-de-mallorca-interzonal',
    title: 'Final standings — Palma de Mallorca Interzonal, 1970',
    note: 'Final standings after 23 rounds. Fischer scored 18½ (15 wins, 7 draws, 1 loss); the round-23 game against Panno was won by forfeit. Top six qualified for the 1971 Candidates; the archive notes the tie-break play-off between Portisch and Smyslov only as a source fact.',
    sourceName: 'OlimpBase: Interzonal, Palma de Mallorca 1970',
    sourceUrl: 'https://www.olimpbase.org/ind-wcc/wc1972-iz.html',
    rows: [
      { position: '1', name: 'Robert James Fischer', points: '18½' },
      { position: '2–4', name: 'Bent Larsen', points: '15' },
      { position: '2–4', name: 'Efim Geller', points: '15' },
      { position: '2–4', name: 'Robert Hübner', points: '15' },
      { position: '5–6', name: 'Mark Taimanov', points: '14' },
      { position: '5–6', name: 'Wolfgang Uhlmann', points: '14' },
      { position: '7–8', name: 'Lajos Portisch', points: '13½' },
      { position: '7–8', name: 'Vassily Smyslov', points: '13½' },
      { position: '9–10', name: 'Lev Polugaevsky', points: '13' },
      { position: '9–10', name: 'Svetozar Gligorić', points: '13' },
      { position: '11–12', name: 'Oscar Panno', points: '12½' },
      { position: '11–12', name: 'Henrique Mecking', points: '12½' },
      { position: '13', name: 'Vlastimil Hort', points: '11½' },
      { position: '14', name: 'Borislav Ivkov', points: '10½' },
      { position: '15–16', name: 'Duncan Suttles', points: '10' },
      { position: '15–16', name: 'Dragoljub Minić', points: '10' },
      { position: '17', name: 'Samuel Reshevsky', points: '9½' },
      { position: '18–19', name: 'Milan Matulović', points: '9' },
      { position: '18–19', name: 'William Addison', points: '9' },
      { position: '20–22', name: 'Miroslav Filip', points: '8½' },
      { position: '20–22', name: 'Renato Naranja', points: '8½' },
      { position: '20–22', name: 'Tudev Ujtumen', points: '8½' },
      { position: '23', name: 'Jorge Rubinetti', points: '6' },
      { position: '24', name: 'Eleazar Jiménez Zerquera', points: '5½' },
    ],
  },
};

export function crosstableFor(eventId: string): Crosstable | undefined {
  return CROSSTABLES[eventId];
}
