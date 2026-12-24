import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Inicio',
  description:
    'Archivo interactivo en español sobre Bobby Fischer: la partida del siglo, el Campeonato del Mundo de 1972 y la película documental de seis capítulos.',
  alternates: {
    canonical: '/es/',
    languages: { en: '/', es: '/es/' },
  },
  openGraph: {
    title: 'Bobby Fischer — El archivo',
    description: 'Un archivo de ajedrez con partidas verificadas, el Campeonato del Mundo de 1972 y la historia con fuentes.',
    locale: 'es_ES',
    url: '/es/',
  },
};

const CHAPTERS_ES = [
  {
    href: '/es/world-championship',
    label: '1972',
    title: 'La película de 1972',
    description: 'Seis capítulos con fuentes sobre el Campeonato del Mundo de Reikiavik, con posiciones del tablero tomadas de las partidas verificadas.',
  },
  {
    href: '/games/game-of-the-century',
    label: '1956',
    title: 'La partida del siglo',
    description: 'Donald Byrne contra Bobby Fischer, 17 de octubre de 1956, en el Marshall Chess Club de Nueva York. Con repetición en el tablero.',
  },
  {
    href: '/games',
    label: 'Partidas',
    title: 'El archivo de partidas',
    description: 'El registro de la carrera con filtros por año, rival, color y resultado; cada partida tiene su página y su tablero.',
  },
  {
    href: '/games/rematch-1992',
    label: '1992',
    title: 'La revancha no oficial',
    description: 'Los 30 juegos del encuentro Fischer–Spassky de 1992, jugado bajo sanciones de la ONU y etiquetado como no oficial.',
  },
  {
    href: '/documents',
    label: 'Documentos',
    title: 'Transcripciones y notas',
    description: 'La Resolución 757 del Consejo de Seguridad de la ONU, la nota sobre el título de 1975 y el acta de la revancha de 1992.',
  },
  {
    href: '/biography',
    label: 'Biografía',
    title: 'Una vida en jugadas',
    description: 'Una cronología con fuentes, desde Chicago y Brooklyn hasta Reikiavik, con una exposición para cada hito.',
  },
];

export default function SpanishHomePage() {
  return (
    <div className="page-shell" lang="es">
      <section className="page-hero">
        <div>
          <p className="page-kicker">Edición en español</p>
          <h1 className="page-title wide">Bobby Fischer, en el tablero y en el registro.</h1>
          <p className="page-lede">
            Un archivo editorial independiente sobre la carrera de Robert James Fischer. Las partidas se reproducen
            con el mismo motor de reglas en todos los capítulos; cada afirmación histórica lleva su fuente o se
            presenta como interpretación.
          </p>
        </div>
        <div className="page-aside">
          <p>
            Esta edición en español empieza por la película documental de 1972. El resto del archivo está por ahora en
            inglés; los enlaces de cada capítulo te llevan a él.
          </p>
          <p className="source-line">
            <Link href="/">English edition</Link>
            <Link href="/es/world-championship">La película de 1972</Link>
            <Link href="/documents#unscr-757">Resolución 757 (ONU, 1992)</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Capítulos</p>
            <h2 className="section-title">Por dónde empezar.</h2>
          </div>
          <p className="section-copy">
            Seis puertas al archivo. Las páginas enlazadas están en inglés salvo la película de 1972 y esta portada.
          </p>
        </div>
        <div className="chapter-grid">
          {CHAPTERS_ES.map((chapter) => (
            <article key={chapter.href} className="panel chapter-card">
              <p className="eyebrow">{chapter.label}</p>
              <h3>{chapter.title}</h3>
              <p className="small">{chapter.description}</p>
              <p className="source-line">
                <Link href={chapter.href}>Abrir capítulo</Link>
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="panel">
          <div className="panel-head">
            <h3>Método y correcciones</h3>
            <span>Fuentes</span>
          </div>
          <p className="small">
            Todas las partidas se comprueban con chessops antes de mostrarse. La partida del siglo es Donald Byrne
            contra Bobby Fischer (no al revés), jugada el 17 de octubre de 1956. El título de 1975 se resolvió sin
            partida. La revancha de 1992 es no oficial y está fuera de los totales de carrera. El archivo no inventa
            fotografías, documentos ni citas.
          </p>
          <p className="source-line">
            <Link href="/legacy#sources">Fuentes y método (en inglés)</Link>
            <a href="https://en.wikipedia.org/wiki/Bobby_Fischer" target="_blank" rel="noreferrer">
              Wikipedia: Bobby Fischer
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
