import type { Metadata } from 'next';
import Link from 'next/link';
import DocumentaryScroller from '@/components/site/DocumentaryScroller';
import { MATCH_1972_SUMMARY } from '@/data/worldChampionship';
import { build1972Film } from '@/lib/films';

export const metadata: Metadata = {
  title: 'Campeonato del Mundo 1972',
  description:
    'La película documental de 1972 en español: seis capítulos con fuentes sobre el encuentro Fischer–Spassky en Reikiavik, con posiciones tomadas de las partidas verificadas.',
  alternates: {
    canonical: '/es/world-championship/',
    languages: {
      en: '/world-championship/',
      es: '/es/world-championship/',
    },
  },
};

const CHAPTERS_ES = [
  {
    kicker: 'Capítulo 1 · Partida 1',
    title: 'Un alfil dejado en h2.',
    body:
      'Spassky ganó la primera partida con blancas. Fischer llegó unos nueve minutos tarde, y la partida llegó a un final que parecía tablas hasta 29...Bxh2. Spassky respondió 30.g3, el alfil quedó atrapado y Fischer abandonó en la jugada 56. Unos 2.300 espectadores presenciaron la primera partida.',
    source: 'Fuente: partida de chess.rodeo; registro del encuentro en Wikipedia.',
  },
  {
    kicker: 'Capítulo 2 · Partida 2',
    title: 'La partida que no se jugó.',
    body:
      'Fischer no se presentó a la segunda partida tras la disputa por las cámaras de cine y televisión. El árbitro principal, Lothar Schmid, puso en marcha el reloj de Fischer y, al cabo de una hora, declaró la partida perdida para Spassky según el reglamento. El registro muestra 0–1 sin jugadas.',
    source: 'Fuente: partida de chess.rodeo; registro del encuentro en Wikipedia.',
  },
  {
    kicker: 'Capítulo 3 · Partidas 3–5',
    title: 'Dos puntos abajo y después el empate.',
    body:
      'Fischer ganó la tercera partida con negras en una sala trasera, su primera victoria contra Spassky, y la siguió con una victoria en la quinta. El marcador quedó 2½–2½. Ambas partidas fueron posiciones Nimzo-India o Benoni; las narraciones indican qué jugada inclinó cada una y qué juicios son anotación.',
    source: 'Fuente: partidas de chess.rodeo; registro del encuentro en Wikipedia.',
  },
  {
    kicker: 'Capítulo 4 · Partida 6',
    title: 'La sorpresa del Gambito de Dama.',
    body:
      'Fischer jugó 1.c4, solo la tercera vez que lo hacía en una partida seria, y llegó al Gambito de Dama Rechazado. Su 20.e4 fue la jugada clave, y Spassky abandonó tras 41.Qf4. Fischer pasó por primera vez al frente, 3½–2½; Spassky se unió al público en el aplauso.',
    source: 'Fuente: partida de chess.rodeo; registro del encuentro en Wikipedia.',
  },
  {
    kicker: 'Capítulo 5 · Partida 13',
    title: 'La partida más larga.',
    body:
      'La partida se aplazó en la jugada 42 y Fischer analizó toda la noche. Spassky dejó escapar una línea de tablas en la jugada 69, y Fischer ganó el final de peones contra torre en la jugada 74. Botvinnik y Bronstein la llamaron después una de las mejores partidas del encuentro; sus opiniones son comentario.',
    source: 'Fuente: partida de chess.rodeo; registro del encuentro en Wikipedia.',
  },
  {
    kicker: 'Capítulo 6 · Partida 21 y después',
    title: 'La jugada sellada y el título.',
    body:
      'Spassky selló 41.Bd7 tras el aplazamiento y, el 1 de septiembre, el árbitro anunció su abandono sin reanudar la partida. Fischer ganó 12½–8½ y se convirtió en el undécimo Campeón del Mundo indiscutido. No defendió el título en 1975; la revancha de 1992 se trata por separado como encuentro no oficial.',
    source: 'Fuente: partida de chess.rodeo; registro del encuentro en Wikipedia.',
  },
];

function pointsEs(points: number): string {
  const rounded = Math.round(points * 2) / 2;
  return Number.isInteger(rounded) ? String(rounded) : `${Math.floor(rounded)}½`;
}

export default function SpanishWorldChampionshipPage() {
  const film = build1972Film(CHAPTERS_ES);
  const summary = MATCH_1972_SUMMARY;
  return (
    <div className="page-shell" lang="es">
      <p className="eyebrow">
        <Link href="/es">← Edición en español</Link> / <Link href="/world-championship">English chapter</Link>
      </p>
      <section className="page-hero">
        <div>
          <p className="page-kicker">Capítulo 03 / Campeonato del Mundo · Reikiavik 1972</p>
          <h1 className="page-title wide">El encuentro que hizo mirar al mundo.</h1>
          <p className="page-lede">
            Bobby Fischer desafió a Boris Spassky en Laugardalshöll, Reikiavik. El encuentro terminó el 1 de septiembre
            de 1972 con Fischer por delante 12½–8½: siete victorias, tres derrotas y once tablas, incluida la partida 2
            perdida por incomparecencia.
          </p>
        </div>
        <div className="page-aside">
          <p>
            Las {summary.fischerWins + summary.spasskyWins + summary.draws} entradas del encuentro están en el capítulo
            inglés, cada una con su tablero. La partida 2 no tiene jugadas porque se adjudicó a Spassky por
            incomparecencia; el archivo lo dice en lugar de inventar una partida.
          </p>
          <p>
            La cobertura de la época presentó el encuentro como una contienda de la Guerra Fría. Ese marco forma parte
            de la historia, pero no sustituye la lectura de las partidas.
          </p>
          <p className="source-line">
            <Link href="/documents#unscr-757">Resolución 757 del Consejo de Seguridad (1992)</Link>
            <Link href="/games/game-of-the-century">La partida del siglo (1956)</Link>
            <a href="https://en.wikipedia.org/wiki/World_Chess_Championship_1972" target="_blank" rel="noreferrer">
              Wikipedia: World Chess Championship 1972
            </a>
          </p>
        </div>
      </section>

      <section className="section" id="documental">
        <div className="section-head">
          <div>
            <p className="eyebrow">La película del encuentro</p>
            <h2 className="section-title">Lo que muestra el registro.</h2>
          </div>
          <p className="section-copy">
            Seis capítulos tomados de las partidas verificadas y de la historia documentada. Cada entrada del registro
            distingue lo <strong>documentado</strong> de la <strong>interpretación</strong>: lo primero es lo que
            muestran la partida y el registro; lo segundo es argumento o anotación.
          </p>
        </div>
        <DocumentaryScroller
          steps={film}
          locale="es"
          label="La película de 1972"
          intro="Desplázate o usa las flechas para recorrer los seis capítulos. El escenario sigue el capítulo activo y muestra una posición de la partida verificada; la partida 2, perdida por incomparecencia, no tiene tablero."
        />
        <p className="source-line" style={{ marginTop: 18 }}>
          <span>
            Resultado final: Fischer {pointsEs(summary.fischerPoints)}–{pointsEs(summary.spasskyPoints)} Spassky ·{' '}
            {summary.fischerWins} victorias, {summary.spasskyWins} derrotas y {summary.draws} tablas.
          </span>
          <Link href="/world-championship">Capítulo completo en inglés</Link>
        </p>
      </section>

      <section className="section">
        <div className="panel">
          <div className="panel-head">
            <h3>Fuentes de esta película</h3>
            <span>Método</span>
          </div>
          <ul className="rules-list">
            <li>
              <a href="https://chess.rodeo/library/pairs/fischer-vs-spassky?from=1972&to=1972" target="_blank" rel="noreferrer">
                chess.rodeo: Fischer vs Spassky, 1972
              </a>{' '}
              — las partidas y los resultados.
            </li>
            <li>
              <a href="https://www.365chess.com/tournaments/World_Championship_28th_1972" target="_blank" rel="noreferrer">
                365Chess: World Championship 28th, 1972
              </a>{' '}
              — fechas, aperturas y comprobación del resultado.
            </li>
            <li>
              <a href="https://en.wikipedia.org/wiki/World_Chess_Championship_1972" target="_blank" rel="noreferrer">
                Wikipedia: World Chess Championship 1972
              </a>{' '}
              — contexto histórico y resúmenes publicados citados en las entradas.
            </li>
          </ul>
          <p className="footnote" style={{ marginTop: 14 }}>
            Las posiciones del tablero se recalculan al compilar desde las partidas verificadas. Las opiniones de los
            comentaristas se marcan como interpretación; la partida y el resultado son el registro. Esta es una
            traducción editorial de los seis capítulos del capítulo inglés.
          </p>
        </div>
      </section>
    </div>
  );
}
