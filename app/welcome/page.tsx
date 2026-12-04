'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import KlibraLogo from '@/components/KlibraLogo';

type Lang = 'it' | 'en';

/* ─────────────────────────────────────────────
   PALETTE (stessa dell'app)
───────────────────────────────────────────── */
const C = {
  ink: '#162b1d',
  forest: '#2c4132',
  deep: '#0b2013',
  cream: '#fcf9f4',
  paper: '#f6f3ee',
  sand: '#f0ede8',
  line: '#e5e2dd',
  mint: '#d0e9d4',
  sage: '#95ad9a',
  sageLight: '#b4cdb8',
  slate: '#4e6073',
  grey: '#74777d',
  peach: '#ffdbce',
  bark: '#392117',
  rose: '#c84060',
};

/* ─────────────────────────────────────────────
   COPY
───────────────────────────────────────────── */
const T = {
  it: {
    nav: { why: 'Perché', features: 'Cosa fa', privacy: 'Privacy', cta: 'Accedi' },
    hero: {
      label: 'Il diario di lettura personale',
      titleA: 'Ogni libro',
      titleB: 'lascia un',
      titleMark: 'segno.',
      sub: 'Klibra tiene il passo con te: segni dove sei arrivato, lui ti dice quando finirai. Conserva le frasi che ti hanno colpito e trasforma un anno di pagine in qualcosa da guardare.',
      cta: 'Entra nella lista',
      login: 'Ho già un account',
      note: 'Gratis · Si installa dal browser · Nessuna pubblicità',
    },
    why: {
      label: 'Perché esiste',
      quote: 'Leggiamo tanto.\nRicordiamo poco.\nE non sappiamo mai\nquanto manca alla fine.',
      body: [
        'Klibra è nato da un lettore che voleva un posto suo dove tenere i libri. Non un social network dove esibirli, non un negozio che prova a venderne altri: un quaderno, solo più intelligente.',
        'Ogni volta che chiudi il libro scrivi la pagina a cui sei arrivato. Da quel gesto piccolo nasce tutto il resto: il tuo ritmo, la data in cui finirai, i giorni in cui hai letto, la memoria di quello che hai letto.',
      ],
      principles: [
        { icon: 'lock', title: 'Tuo, non di un algoritmo', desc: 'Niente feed, niente follower, niente pubblicità. Ci sono solo i tuoi libri e il tuo modo di leggerli.' },
        { icon: 'spa', title: 'Costanza, non pressione', desc: 'Numeri che ti accompagnano senza giudicarti: ritmo, previsioni, giorni di lettura. Nessuna gara con nessuno.' },
        { icon: 'bolt', title: 'Leggero come un segnalibro', desc: 'Si apre dal browser e si installa sul telefono in tre tocchi. Nessuno store, sempre aggiornato.' },
      ],
    },
    journey: {
      label: 'Cosa fa',
      title: 'La vita di un libro,\ndalla prima all’ultima pagina.',
      sub: 'Sei capitoli, dal momento in cui lo trovi a quello in cui lo chiudi per l’ultima volta.',
      chapters: [
        {
          num: '01', kicker: 'Trova', title: 'Ogni libro, in un attimo.',
          desc: 'Cerca per titolo, autore o ISBN, oppure inquadra il codice a barre con la fotocamera. Se non sai cosa leggere, sfoglia le classifiche La Feltrinelli in 15 categorie.',
          bullets: ['Scansione del codice a barre', 'Classifiche italiane aggiornate', 'Inserimento manuale per i libri introvabili'],
        },
        {
          num: '02', kicker: 'Leggi', title: 'Un gesto, alla fine di ogni lettura.',
          desc: 'Quando chiudi il libro segni la pagina raggiunta e, se vuoi, quanti minuti hai letto. Klibra ricava le pagine lette, la tua velocità e la tua serie di giorni consecutivi.',
          bullets: ['Sessioni registrate a mano, senza timer', 'Velocità in pagine all’ora', 'Serie di giorni di lettura'],
        },
        {
          num: '03', kicker: 'Prevedi', title: 'Sai già quando lo finirai.',
          desc: 'Dalle tue ultime sessioni Klibra calcola il tuo ritmo reale e ti dice in che giorno arriverai all’ultima pagina, quante sessioni mancano e quanto tempo ti serve ancora.',
          bullets: ['Stima basata sulle ultime tre settimane', 'Sessioni e tempo che mancano', 'Si aggiorna a ogni sessione'],
        },
        {
          num: '04', kicker: 'Conserva', title: 'Le frasi che ti hanno fermato.',
          desc: 'Fotografa la pagina, traccia un riquadro sul passaggio e Klibra lo trascrive. Correggi, salva, ritrovalo quando vuoi. La lettura del testo avviene sul telefono: la foto non viene caricata.',
          bullets: ['Riconoscimento del testo sul dispositivo', 'Riquadro per leggere solo il passaggio', 'Oppure scrivi la citazione a mano'],
        },
        {
          num: '05', kicker: 'Ordina', title: 'Scaffali che hanno senso per te.',
          desc: 'Oltre a “da leggere”, “in lettura” e “letti”, crea i tuoi scaffali: i libri per l’estate, quelli da regalare, quelli da rileggere. Un libro può stare su più scaffali.',
          bullets: ['Scaffali personali illimitati', 'Un libro, più scaffali', 'Filtri rapidi in libreria'],
        },
        {
          num: '06', kicker: 'Festeggia', title: 'Una card per ogni libro finito.',
          desc: 'Quando arrivi all’ultima pagina Klibra crea una card con copertina, pagine, giorni di lettura e la tua citazione preferita. Tre stili, pronta da condividere.',
          bullets: ['Tre stili: Bosco, Carta, Tramonto', 'Con la tua citazione preferita', 'Pronta per le storie'],
        },
      ],
    },
    heatmap: {
      label: 'Il tuo anno',
      title: 'Un anno di lettura,\na colpo d’occhio.',
      sub: 'Ogni quadratino è un giorno. Più è scuro, più hai letto. Tocca un giorno per vedere cosa leggevi.',
      stats: [
        { value: '186', label: 'giorni di lettura' },
        { value: '7.420', label: 'pagine' },
        { value: '23', label: 'giorni di fila, record' },
      ],
      less: 'meno', more: 'più',
    },
    more: {
      title: 'E poi, tutto il resto.',
      items: [
        { icon: 'leaderboard', title: 'Statistiche', desc: 'Obiettivo annuale, mesi, generi, autori più letti.' },
        { icon: 'auto_awesome', title: 'Il tuo anno in libri', desc: 'Un riepilogo da condividere a fine anno.' },
        { icon: 'ink_highlighter', title: 'Appunti fotografici', desc: 'Foto delle pagine con evidenziatore e note.' },
        { icon: 'star', title: 'Voti e note', desc: 'Stelle, date e pensieri su ogni libro.' },
        { icon: 'dark_mode', title: 'Tema scuro', desc: 'Per leggere i tuoi numeri anche a letto.' },
        { icon: 'install_mobile', title: 'Come un’app', desc: 'Sulla schermata Home, a tutto schermo.' },
      ],
    },
    privacy: {
      label: 'Privacy',
      title: 'Le tue pagine\nrestano tue.',
      sub: 'Un diario di lettura dice molto di chi lo tiene. Per questo Klibra è costruito per essere privato.',
      items: [
        { icon: 'smartphone', title: 'Il testo si legge sul telefono', desc: 'Il riconoscimento delle citazioni gira sul dispositivo. La foto scattata per estrarre una frase non viene caricata: salvi solo il testo.' },
        { icon: 'visibility_off', title: 'Nessun profilo pubblico', desc: 'Non c’è un feed e nessuno vede cosa leggi. Condividi solo quello che scegli tu, quando lo scegli tu.' },
        { icon: 'block', title: 'Nessuna pubblicità', desc: 'Non ci sono annunci né libri sponsorizzati. Quello che leggi non diventa una vetrina.' },
      ],
    },
    install: {
      title: 'Sempre con te,\nsu ogni telefono.',
      sub: 'Klibra è una Progressive Web App: si installa direttamente dal browser su iPhone e Android, senza passare dagli store.',
      iosLabel: 'iPhone',
      androidLabel: 'Android',
      ios: ['Apri Klibra in Safari', 'Tocca il tasto Condividi (↑)', 'Scegli “Aggiungi a schermata Home”', 'Conferma con “Aggiungi”'],
      android: ['Apri Klibra in Chrome', 'Tocca il menu (⋮) in alto a destra', 'Scegli “Aggiungi a schermata Home”', 'Conferma con “Aggiungi”'],
    },
    waitlist: {
      label: 'Accesso su invito',
      title: 'Il prossimo segno\nè il tuo.',
      sub: 'Klibra è ancora in accesso limitato. Lascia la tua email: ti scriviamo appena si liberano i prossimi posti.',
      placeholder: 'la-tua@email.it',
      cta: 'Entra nella lista',
      loading: 'Un momento…',
      success: '✓ Sei in lista! Ti scriveremo presto.',
      duplicate: '✓ Sei già in lista!',
      error: 'Qualcosa è andato storto, riprova.',
      note: 'Solo un’email quando si apre un posto. Niente newsletter.',
      login: 'Hai già un invito? Accedi',
    },
    footer: {
      tagline: 'Ogni libro lascia un segno.',
      made: 'Fatto con cura da',
      author: 'Cristiano Sticca',
      loginLabel: 'Accedi',
    },
    mock: {
      reading: 'In lettura', forecast: 'Previsione di fine', finish: 'Finirai intorno a', finishDate: 'sabato 19 dicembre',
      left: 'tra 15 giorni · mancano 216 pagine', perSession: 'pag. per sessione', sessionsLeft: 'sessioni ancora', timeLeft: 'tempo ancora',
      streak: 'giorni di fila', today: 'Oggi', yesterday: 'Ieri', pages: 'pagine', min: 'min', reached: 'Arrivato a pagina',
      add: 'Salva sessione', search: 'Cerca titolo, autore, ISBN', scan: 'Inquadra il codice a barre', charts: 'Classifica Narrativa',
      quote: 'Citazione', readBox: 'Leggi il riquadro', ocrDone: 'Letto sul telefono', shelves: 'I miei scaffali',
      finished: 'Ho finito', pagesLbl: 'pagine', daysLbl: 'giorni', readingDays: 'giorni di lettura',
      quoteText: 'Non sono uno solo; sono molti. Non so bene chi sono: Jinny, Susan, Neville, Rhoda o Louis.', quoteShort: 'Non sono uno solo; sono molti.', bookTitle: 'Le onde',
    },
  },
  en: {
    nav: { why: 'Why', features: 'Features', privacy: 'Privacy', cta: 'Sign in' },
    hero: {
      label: 'Your personal reading journal',
      titleA: 'Every book',
      titleB: 'leaves a',
      titleMark: 'mark.',
      sub: 'Klibra keeps pace with you: note where you stopped, and it tells you when you’ll finish. It keeps the lines that stopped you and turns a year of pages into something worth looking at.',
      cta: 'Join the waitlist',
      login: 'I have an account',
      note: 'Free · Installs from the browser · No ads',
    },
    why: {
      label: 'Why it exists',
      quote: 'We read a lot.\nWe remember little.\nAnd we never quite know\nhow far the end is.',
      body: [
        'Klibra was born from a reader who wanted a place of their own for books. Not a social network to show them off, not a shop trying to sell more: a notebook, only smarter.',
        'Every time you close the book you write down the page you reached. Everything else grows from that small gesture: your pace, your finish date, the days you read, the memory of what you read.',
      ],
      principles: [
        { icon: 'lock', title: 'Yours, not an algorithm’s', desc: 'No feed, no followers, no ads. Just your books and the way you read them.' },
        { icon: 'spa', title: 'Consistency, not pressure', desc: 'Numbers that keep you company without judging: pace, forecasts, reading days. No race against anyone.' },
        { icon: 'bolt', title: 'Light as a bookmark', desc: 'Opens in the browser and installs on your phone in three taps. No store, always up to date.' },
      ],
    },
    journey: {
      label: 'What it does',
      title: 'The life of a book,\nfrom first to last page.',
      sub: 'Six chapters, from the moment you find it to the moment you close it for good.',
      chapters: [
        {
          num: '01', kicker: 'Find', title: 'Any book, in a moment.',
          desc: 'Search by title, author or ISBN, or point the camera at the barcode. Not sure what to read? Browse La Feltrinelli’s Italian bestseller charts in 15 categories.',
          bullets: ['Barcode scanning', 'Up-to-date Italian charts', 'Manual entry for hard-to-find books'],
        },
        {
          num: '02', kicker: 'Read', title: 'One gesture, at the end of each read.',
          desc: 'When you close the book, note the page you reached and, if you like, how many minutes you read. Klibra works out pages read, your speed and your streak.',
          bullets: ['Sessions logged by hand, no timer', 'Speed in pages per hour', 'Streak of reading days'],
        },
        {
          num: '03', kicker: 'Forecast', title: 'You already know when you’ll finish.',
          desc: 'From your recent sessions Klibra learns your real pace and tells you the day you’ll reach the last page, how many sessions are left and how much time you still need.',
          bullets: ['Based on your last three weeks', 'Sessions and time remaining', 'Updates with every session'],
        },
        {
          num: '04', kicker: 'Keep', title: 'The lines that stopped you.',
          desc: 'Photograph the page, draw a box around the passage and Klibra transcribes it. Fix it, save it, find it again whenever you want. Text recognition runs on your phone: the photo is not uploaded.',
          bullets: ['On-device text recognition', 'Box to read only the passage', 'Or type the quote by hand'],
        },
        {
          num: '05', kicker: 'Shelve', title: 'Shelves that make sense to you.',
          desc: 'Beyond “to read”, “reading” and “read”, make your own shelves: summer books, books to give, books to reread. A book can sit on more than one shelf.',
          bullets: ['Unlimited personal shelves', 'One book, many shelves', 'Quick filters in your library'],
        },
        {
          num: '06', kicker: 'Celebrate', title: 'A card for every finished book.',
          desc: 'When you reach the last page Klibra creates a card with the cover, pages, reading days and your favourite quote. Three styles, ready to share.',
          bullets: ['Three styles: Forest, Paper, Sunset', 'With your favourite quote', 'Story-ready'],
        },
      ],
    },
    heatmap: {
      label: 'Your year',
      title: 'A year of reading,\nat a glance.',
      sub: 'Each square is a day. The darker it is, the more you read. Tap a day to see what you were reading.',
      stats: [
        { value: '186', label: 'reading days' },
        { value: '7,420', label: 'pages' },
        { value: '23', label: 'day streak, best' },
      ],
      less: 'less', more: 'more',
    },
    more: {
      title: 'And everything else.',
      items: [
        { icon: 'leaderboard', title: 'Statistics', desc: 'Yearly goal, months, genres, most-read authors.' },
        { icon: 'auto_awesome', title: 'Your year in books', desc: 'A shareable recap at the end of the year.' },
        { icon: 'ink_highlighter', title: 'Photo notes', desc: 'Page photos with highlighter and notes.' },
        { icon: 'star', title: 'Ratings & notes', desc: 'Stars, dates and thoughts on every book.' },
        { icon: 'dark_mode', title: 'Dark theme', desc: 'For checking your numbers in bed.' },
        { icon: 'install_mobile', title: 'Feels like an app', desc: 'On your Home screen, full screen.' },
      ],
    },
    privacy: {
      label: 'Privacy',
      title: 'Your pages\nstay yours.',
      sub: 'A reading journal says a lot about whoever keeps it. That’s why Klibra is built to be private.',
      items: [
        { icon: 'smartphone', title: 'Text is read on your phone', desc: 'Quote recognition runs on the device. The photo you take to extract a line is not uploaded: you only save the text.' },
        { icon: 'visibility_off', title: 'No public profile', desc: 'There is no feed and nobody sees what you read. You share only what you choose, when you choose.' },
        { icon: 'block', title: 'No ads', desc: 'No banners, no sponsored books. What you read never becomes a shop window.' },
      ],
    },
    install: {
      title: 'Always with you,\non any phone.',
      sub: 'Klibra is a Progressive Web App: it installs straight from the browser on iPhone and Android, no app store needed.',
      iosLabel: 'iPhone',
      androidLabel: 'Android',
      ios: ['Open Klibra in Safari', 'Tap the Share button (↑)', 'Choose “Add to Home Screen”', 'Confirm with “Add”'],
      android: ['Open Klibra in Chrome', 'Tap the menu (⋮) top right', 'Choose “Add to Home screen”', 'Confirm with “Add”'],
    },
    waitlist: {
      label: 'Invite only',
      title: 'The next mark\nis yours.',
      sub: 'Klibra is still in limited access. Leave your email and we’ll write as soon as new spots open up.',
      placeholder: 'your@email.com',
      cta: 'Join the waitlist',
      loading: 'One moment…',
      success: '✓ You’re on the list! We’ll be in touch soon.',
      duplicate: '✓ You’re already on the list!',
      error: 'Something went wrong, please try again.',
      note: 'One email when a spot opens. No newsletter.',
      login: 'Already invited? Sign in',
    },
    footer: {
      tagline: 'Every book leaves a mark.',
      made: 'Made with care by',
      author: 'Cristiano Sticca',
      loginLabel: 'Sign in',
    },
    mock: {
      reading: 'Reading', forecast: 'Finish forecast', finish: 'You’ll finish around', finishDate: 'Saturday, 19 December',
      left: 'in 15 days · 216 pages to go', perSession: 'pages per session', sessionsLeft: 'sessions left', timeLeft: 'time left',
      streak: 'day streak', today: 'Today', yesterday: 'Yesterday', pages: 'pages', min: 'min', reached: 'Reached page',
      add: 'Save session', search: 'Search title, author, ISBN', scan: 'Point at the barcode', charts: 'Fiction chart',
      quote: 'Quote', readBox: 'Read the box', ocrDone: 'Read on your phone', shelves: 'My shelves',
      finished: 'I finished', pagesLbl: 'pages', daysLbl: 'days', readingDays: 'reading days',
      quoteText: 'I am not one person; I am many people; I do not altogether know who I am: Jinny, Susan, Neville, Rhoda, or Louis.', quoteShort: 'I am not one person; I am many people.', bookTitle: 'The Waves',
    },
  },
};

type Copy = (typeof T)['it'];
type MockCopy = Copy['mock'];

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */
function useReveal<E extends HTMLElement = HTMLDivElement>(threshold = 0.15) {
  const ref = useRef<E>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, visible } = useReveal();
  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Generatore pseudo-casuale deterministico: la heatmap di esempio è uguale su server e client. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Icon({ name, size = 20, fill = false, className = '', style }: { name: string; size?: number; fill?: boolean; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      aria-hidden
      className={`material-symbols-outlined ${className}`}
      style={{ fontSize: size, fontVariationSettings: fill ? "'FILL' 1" : "'FILL' 0", ...style }}
    >
      {name}
    </span>
  );
}

const HEAT = ['#ebe8e3', '#d0e9d4', '#97b59d', '#4e7a58', '#162b1d'];
const HEAT_DARK = ['#22392a', '#2e4d37', '#4a6b51', '#7fa287', '#d0e9d4'];

function Heatmap({ weeks = 53, cell = 12, gap = 3, dark = false, seed = 7 }: { weeks?: number; cell?: number; gap?: number; dark?: boolean; seed?: number }) {
  const grid = useMemo(() => {
    const rnd = mulberry32(seed);
    return Array.from({ length: weeks }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const season = 0.55 + 0.35 * Math.sin((w / weeks) * Math.PI * 2 - 1.2);
        const weekend = d >= 5 ? 0.2 : 0;
        const r = rnd();
        const v = r * (season + weekend);
        return v < 0.28 ? 0 : v < 0.5 ? 1 : v < 0.7 ? 2 : v < 0.88 ? 3 : 4;
      }),
    );
  }, [weeks, seed]);
  const palette = dark ? HEAT_DARK : HEAT;
  return (
    <div className="flex" style={{ gap }} aria-hidden>
      {grid.map((col, wi) => (
        <div key={wi} className="flex flex-col" style={{ gap }}>
          {col.map((lvl, di) => (
            <span
              key={di}
              className="heat-cell block"
              style={{ width: cell, height: cell, borderRadius: Math.max(2, cell / 4), background: palette[lvl], animationDelay: `${wi * 14}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   MOCK UI (riprendono i componenti reali dell'app)
───────────────────────────────────────────── */
function Cover({ w = 44, bg = C.ink, title }: { w?: number; bg?: string; title?: string }) {
  return (
    <div className="relative flex-shrink-0 rounded-md overflow-hidden shadow-md" style={{ width: w, aspectRatio: '2/3', background: bg }}>
      <div className="absolute inset-y-0 left-0 w-[3px] bg-black/20" />
      {title && (
        <span className="absolute inset-x-1 bottom-1.5 font-[family-name:var(--font-headline)] italic text-white/85 leading-tight" style={{ fontSize: Math.max(7, w / 6.5) }}>
          {title}
        </span>
      )}
    </div>
  );
}

function ForecastCard({ m, compact = false }: { m: MockCopy; compact?: boolean }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: C.paper }}>
      <p className="text-[9px] uppercase tracking-[0.18em] mb-2" style={{ color: C.slate }}>{m.forecast}</p>
      <div className="flex items-center gap-3">
        <Icon name="event_available" size={compact ? 22 : 28} style={{ color: C.ink }} />
        <div>
          <p className={`font-[family-name:var(--font-headline)] leading-tight ${compact ? 'text-[15px]' : 'text-[19px]'}`} style={{ color: C.ink }}>
            {m.finish} <span className="font-semibold">{m.finishDate}</span>
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: C.grey }}>{m.left}</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1.5 mt-3">
        {[['27', m.perSession], ['8', m.sessionsLeft], ['4h 20m', m.timeLeft]].map(([v, l]) => (
          <div key={l} className="rounded-xl px-1.5 py-1.5 text-center" style={{ background: '#ebe8e3' }}>
            <p className="font-semibold text-[11px]" style={{ color: C.ink }}>{v}</p>
            <p className="text-[8px] leading-tight" style={{ color: C.grey }}>{l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeroPhone({ m }: { m: MockCopy }) {
  return (
    <div className="relative mx-auto" style={{ width: 268 }}>
      <div className="relative rounded-[40px] overflow-hidden border-[7px] phone-shadow" style={{ borderColor: C.ink, height: 540, background: C.cream }}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-5 rounded-b-2xl z-10" style={{ background: C.ink }} />
        <div className="px-4 pt-8">
          <div className="flex items-center justify-between mb-4">
            <Icon name="arrow_back" size={16} style={{ color: C.ink }} />
            <KlibraLogo size={17} className="text-[#162b1d]" />
            <Icon name="more_horiz" size={16} style={{ color: C.ink }} />
          </div>
          <div className="flex gap-3 mb-4">
            <Cover w={62} bg={C.bark} title={m.bookTitle} />
            <div className="min-w-0 pt-1">
              <span className="inline-block text-[8px] font-semibold px-2 py-0.5 rounded-full mb-1.5" style={{ background: C.mint, color: C.ink }}>{m.reading}</span>
              <p className="font-[family-name:var(--font-headline)] text-[17px] leading-tight" style={{ color: C.ink }}>{m.bookTitle}</p>
              <p className="text-[10px]" style={{ color: C.slate }}>Virginia Woolf</p>
              <div className="h-1.5 w-32 rounded-full mt-2.5" style={{ background: C.mint }}>
                <div className="h-full rounded-full progress-fill" style={{ background: C.ink, width: '58%' }} />
              </div>
              <p className="text-[8px] mt-1" style={{ color: C.slate }}>58% · 300 / 516</p>
            </div>
          </div>
          <ForecastCard m={m} compact />
          <div className="rounded-2xl p-3 mt-3" style={{ background: C.paper }}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[9px] uppercase tracking-[0.18em]" style={{ color: C.slate }}>2026</p>
              <span className="text-[8px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-0.5" style={{ background: C.bark, color: C.peach }}>
                <Icon name="local_fire_department" size={10} fill /> 12
              </span>
            </div>
            <Heatmap weeks={16} cell={9} gap={2} seed={3} />
          </div>
        </div>
      </div>
    </div>
  );
}

function FindMock({ m }: { m: MockCopy }) {
  const rows = [
    { t: 'L’amica geniale', a: 'Elena Ferrante', bg: C.forest, badge: '1' },
    { t: 'Il deserto dei Tartari', a: 'Dino Buzzati', bg: C.bark, badge: '2' },
    { t: 'Se una notte d’inverno', a: 'Italo Calvino', bg: '#364c3c', badge: '3' },
  ];
  return (
    <div className="rounded-3xl p-5 mock-card" style={{ background: C.cream }}>
      <div className="flex items-center gap-2 rounded-2xl px-3 py-2.5 mb-4" style={{ background: C.sand }}>
        <Icon name="search" size={16} style={{ color: C.slate }} />
        <span className="text-[12px] flex-1" style={{ color: C.grey }}>{m.search}</span>
        <span className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: C.ink }}>
          <Icon name="qr_code_scanner" size={14} style={{ color: '#fff' }} />
        </span>
      </div>
      <div className="relative rounded-2xl h-24 mb-4 overflow-hidden flex items-center justify-center" style={{ background: C.ink }}>
        <div className="flex gap-[3px] items-end h-12 opacity-90">
          {[2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1].map((w, i) => (
            <span key={i} style={{ width: w, height: '100%', background: C.cream }} />
          ))}
        </div>
        <span className="scan-line absolute left-6 right-6 h-[2px]" style={{ background: '#ff8a65', boxShadow: '0 0 12px #ff8a65' }} />
        <span className="absolute bottom-2 text-[10px]" style={{ color: C.sageLight }}>{m.scan}</span>
      </div>
      <p className="text-[9px] uppercase tracking-[0.18em] mb-2" style={{ color: C.slate }}>{m.charts}</p>
      <div className="space-y-2">
        {rows.map(r => (
          <div key={r.t} className="flex items-center gap-3 rounded-xl p-2" style={{ background: C.paper }}>
            <span className="w-5 text-center font-[family-name:var(--font-headline)] text-[15px]" style={{ color: C.ink }}>{r.badge}</span>
            <Cover w={24} bg={r.bg} />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold truncate" style={{ color: C.ink }}>{r.t}</p>
              <p className="text-[10px]" style={{ color: C.slate }}>{r.a}</p>
            </div>
            <Icon name="add_circle" size={18} style={{ color: C.forest }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ReadMock({ m }: { m: MockCopy }) {
  return (
    <div className="rounded-3xl p-5 mock-card" style={{ background: C.cream }}>
      <div className="rounded-2xl p-4 mb-4" style={{ background: C.ink }}>
        <p className="text-[10px] uppercase tracking-[0.18em] mb-3" style={{ color: C.sage }}>{m.reached}</p>
        <div className="flex items-end gap-3 mb-3">
          <span className="font-[family-name:var(--font-headline)] text-5xl leading-none" style={{ color: C.cream }}>300</span>
          <span className="text-[12px] pb-1" style={{ color: C.sageLight }}>/ 516</span>
        </div>
        <div className="flex gap-1.5 mb-3">
          {['+10', '+25', '+50'].map(s => (
            <span key={s} className="text-[11px] font-semibold px-3 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.1)', color: C.cream }}>{s}</span>
          ))}
          <span className="text-[11px] font-semibold px-3 py-1 rounded-full inline-flex items-center gap-1" style={{ background: 'rgba(255,255,255,0.1)', color: C.cream }}>
            <Icon name="schedule" size={12} /> 35 {m.min}
          </span>
        </div>
        <div className="rounded-full text-center py-2 text-[12px] font-bold" style={{ background: C.cream, color: C.ink }}>{m.add}</div>
      </div>
      <div className="space-y-2">
        {[
          { d: m.today, p: 28, r: '272 → 300', min: 35 },
          { d: m.yesterday, p: 24, r: '248 → 272', min: 30 },
          { d: '2 dic', p: 31, r: '217 → 248', min: 40 },
        ].map(s => (
          <div key={s.d} className="flex items-center justify-between rounded-xl px-3 py-2.5" style={{ background: C.paper }}>
            <div>
              <p className="text-[12px] font-semibold" style={{ color: C.ink }}>{s.d}</p>
              <p className="text-[10px]" style={{ color: C.grey }}>pag. {s.r}</p>
            </div>
            <div className="text-right">
              <p className="text-[12px] font-semibold" style={{ color: C.ink }}>{s.p} {m.pages}</p>
              <p className="text-[10px]" style={{ color: C.grey }}>{s.min} {m.min}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ForecastMock({ m }: { m: MockCopy }) {
  // piccola curva: pagine cumulative reali + proiezione
  const pts = [0, 30, 52, 80, 112, 140, 165, 190, 217, 248, 272, 300];
  const total = 516;
  const W = 280, H = 110;
  const days = 26;
  const x = (i: number) => (i / days) * W;
  const y = (p: number) => H - (p / total) * H;
  const real = pts.map((p, i) => `${x(i)},${y(p)}`).join(' ');
  return (
    <div className="rounded-3xl p-5 mock-card" style={{ background: C.cream }}>
      <ForecastCard m={m} />
      <div className="rounded-2xl p-4 mt-3" style={{ background: C.paper }}>
        <svg viewBox={`-10 -14 ${W + 24} ${H + 40}`} className="w-full h-auto" aria-hidden>
          <line x1={0} x2={W} y1={y(total)} y2={y(total)} stroke={C.line} strokeDasharray="3 4" />
          <polyline points={real} fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" className="draw-line" />
          <line x1={x(11)} y1={y(300)} x2={x(days)} y2={y(total)} stroke={C.sage} strokeWidth={2.5} strokeDasharray="5 5" strokeLinecap="round" />
          <circle cx={x(11)} cy={y(300)} r={4.5} fill={C.ink} />
          <circle cx={x(days)} cy={y(total)} r={6} fill={C.cream} stroke={C.ink} strokeWidth={2.5} />
          <text x={x(days) - 8} y={y(total) + 22} textAnchor="end" fontSize="10" fill={C.slate}>19/12</text>
        </svg>
      </div>
    </div>
  );
}

function QuoteMock({ m }: { m: MockCopy }) {
  const lines = [92, 88, 95, 70, 90, 94, 86, 91, 60, 93, 89, 84, 90, 55];
  return (
    <div className="rounded-3xl p-5 mock-card" style={{ background: C.cream }}>
      <div className="relative rounded-2xl overflow-hidden px-5 py-5 mb-4" style={{ background: '#efe7d8' }}>
        <div className="space-y-[7px]">
          {lines.map((w, i) => (
            <span key={i} className="block h-[5px] rounded-full" style={{ width: `${w}%`, background: i >= 5 && i <= 8 ? '#5b4a3a' : '#a89a86' }} />
          ))}
        </div>
        <div className="ocr-box absolute rounded-md" style={{ left: 12, right: 12, top: 'calc(1.25rem + 5 * 12px - 5px)', height: 4 * 12 + 4, border: `2px solid ${C.ink}`, background: 'rgba(208,233,212,0.35)' }}>
          <span className="absolute -top-2 -left-2 w-3 h-3 rounded-full" style={{ background: C.ink }} />
          <span className="absolute -bottom-2 -right-2 w-3 h-3 rounded-full" style={{ background: C.ink }} />
        </div>
        <span className="absolute bottom-2 right-3 text-[10px] font-semibold px-2.5 py-1 rounded-full inline-flex items-center gap-1" style={{ background: C.ink, color: C.cream }}>
          <Icon name="document_scanner" size={12} /> {m.readBox}
        </span>
      </div>
      <p className="text-[9px] uppercase tracking-[0.18em] mb-2" style={{ color: C.slate }}>{m.quote}</p>
      <blockquote className="rounded-2xl p-4 font-[family-name:var(--font-headline)] italic text-[16px] leading-snug" style={{ background: C.paper, color: C.ink }}>
        &ldquo;{m.quoteText}&rdquo;
        <span className="block not-italic font-[family-name:var(--font-body)] text-[10px] mt-2" style={{ color: C.slate }}>{m.bookTitle} · pag. 287</span>
      </blockquote>
      <p className="mt-3 text-[10px] inline-flex items-center gap-1.5 font-semibold" style={{ color: C.forest }}>
        <Icon name="smartphone" size={13} /> {m.ocrDone}
      </p>
    </div>
  );
}

function ShelvesMock({ m, lang }: { m: MockCopy; lang: Lang }) {
  const shelves = lang === 'it'
    ? [
        { n: 'Da rileggere', c: 6, colors: [C.ink, C.bark, '#364c3c', C.forest] },
        { n: 'Estate al mare', c: 9, colors: ['#c98b5e', C.forest, '#7a9e86', C.bark] },
        { n: 'Da regalare', c: 4, colors: [C.rose, C.ink, '#52362b', '#364c3c'] },
      ]
    : [
        { n: 'To reread', c: 6, colors: [C.ink, C.bark, '#364c3c', C.forest] },
        { n: 'Summer by the sea', c: 9, colors: ['#c98b5e', C.forest, '#7a9e86', C.bark] },
        { n: 'To give away', c: 4, colors: [C.rose, C.ink, '#52362b', '#364c3c'] },
      ];
  return (
    <div className="rounded-3xl p-5 mock-card" style={{ background: C.cream }}>
      <p className="text-[9px] uppercase tracking-[0.18em] mb-3" style={{ color: C.slate }}>{m.shelves}</p>
      <div className="space-y-3">
        {shelves.map(s => (
          <div key={s.n} className="rounded-2xl p-3" style={{ background: C.paper }}>
            <div className="flex items-center justify-between mb-2.5">
              <p className="font-[family-name:var(--font-headline)] text-[16px]" style={{ color: C.ink }}>{s.n}</p>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: C.mint, color: C.ink }}>{s.c}</span>
            </div>
            <div className="flex items-end gap-1.5 pb-1.5 border-b-[3px]" style={{ borderColor: '#d9cfbf' }}>
              {s.colors.map((bg, i) => (
                <div key={i} className="rounded-t-sm" style={{ width: 16 + (i % 2) * 4, height: 46 + ((i * 7) % 14), background: bg }} />
              ))}
              <div className="rounded-t-sm rotate-[14deg] origin-bottom-left ml-1" style={{ width: 16, height: 44, background: s.colors[0], opacity: 0.55 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FinishedCard({ theme, m, className = '', style }: { theme: 0 | 1 | 2; m: MockCopy; className?: string; style?: React.CSSProperties }) {
  const th = [
    { bg: C.ink, blob: C.forest, fg: C.cream, muted: C.sageLight, chip: 'rgba(255,255,255,0.08)', cover: C.bark },
    { bg: C.cream, blob: C.mint, fg: C.ink, muted: C.slate, chip: 'rgba(22,43,29,0.06)', cover: C.forest },
    { bg: '#fdf0e8', blob: C.peach, fg: C.bark, muted: '#8a5a44', chip: 'rgba(57,33,23,0.06)', cover: C.rose },
  ][theme];
  return (
    <div className={`overflow-hidden rounded-2xl p-4 shadow-xl ${className}`} style={{ width: 168, background: th.bg, ...style }}>
      <div className="absolute -top-10 -right-12 w-36 h-28 rounded-full rotate-12" style={{ background: th.blob }} />
      <p className="relative text-[7px] uppercase tracking-[0.25em] mb-3" style={{ color: th.muted }}>{m.finished}</p>
      <div className="relative flex justify-center mb-3"><Cover w={52} bg={th.cover} /></div>
      <p className="relative font-[family-name:var(--font-headline)] text-[15px] leading-tight text-center" style={{ color: th.fg }}>{m.bookTitle}</p>
      <p className="relative text-[8px] text-center mb-2" style={{ color: th.muted }}>Virginia Woolf</p>
      <div className="relative grid grid-cols-3 gap-1">
        {[['516', m.pagesLbl], ['19', m.daysLbl], ['11 h', 'min']].map(([v, l], i) => (
          <div key={i} className="rounded-md py-1 text-center" style={{ background: th.chip }}>
            <p className="text-[9px] font-bold" style={{ color: th.fg }}>{v}</p>
            <p className="text-[6px]" style={{ color: th.muted }}>{i === 2 ? '' : l}</p>
          </div>
        ))}
      </div>
      <p className="relative font-[family-name:var(--font-headline)] italic text-[8px] leading-snug mt-2 text-center" style={{ color: th.fg }}>
        &ldquo;{m.quoteShort}&rdquo;
      </p>
    </div>
  );
}

function CelebrateMock({ m }: { m: MockCopy }) {
  return (
    <div className="relative h-[320px]">
      <FinishedCard theme={1} m={m} className="absolute left-1/2 top-1/2" style={{ transform: 'translate(-50%, -50%) translateX(-84px) rotate(-10deg)' }} />
      <FinishedCard theme={2} m={m} className="absolute left-1/2 top-1/2" style={{ transform: 'translate(-50%, -50%) translateX(84px) rotate(10deg)' }} />
      <FinishedCard theme={0} m={m} className="absolute left-1/2 top-1/2 z-10" style={{ transform: 'translate(-50%, -52%)' }} />
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
export default function WelcomePage() {
  const [lang, setLang] = useState<Lang>('it');
  const [installTab, setInstallTab] = useState<'ios' | 'android'>('ios');
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'loading' | 'success' | 'duplicate' | 'error'>('idle');
  const [scrolled, setScrolled] = useState(false);
  const t = T[lang];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  async function handleWaitlist(e: React.FormEvent) {
    e.preventDefault();
    if (!waitlistEmail) return;
    setWaitlistStatus('loading');
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: waitlistEmail }),
      });
      const data = await res.json();
      if (res.status === 201) setWaitlistStatus('success');
      else if (res.status === 200 && data.message === 'Sei già in lista!') setWaitlistStatus('duplicate');
      else if (res.status === 200) setWaitlistStatus('success');
      else setWaitlistStatus('error');
    } catch {
      setWaitlistStatus('error');
    }
  }

  const mocks = [
    <FindMock key="find" m={t.mock} />,
    <ReadMock key="read" m={t.mock} />,
    <ForecastMock key="forecast" m={t.mock} />,
    <QuoteMock key="quote" m={t.mock} />,
    <ShelvesMock key="shelves" m={t.mock} lang={lang} />,
    <CelebrateMock key="celebrate" m={t.mock} />,
  ];
  const mockBg = [C.sand, C.mint, C.paper, C.peach + '99', C.sand, C.mint];

  return (
    <div className="welcome bg-[#fcf9f4] text-[#162b1d] min-h-screen font-[family-name:var(--font-body)] overflow-x-hidden">

      {/* ── NAV ── */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#fcf9f4]/85 backdrop-blur-md border-b border-[#e5e2dd]/70' : 'bg-transparent border-b border-transparent'}`}>
        <div className="max-w-6xl mx-auto flex items-center justify-between px-5 sm:px-8 py-4">
          <a href="#top" aria-label="Klibra"><KlibraLogo size={30} className="text-[#162b1d]" /></a>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#4e6073]">
            <a href="#perche" className="hover:text-[#162b1d] transition-colors">{t.nav.why}</a>
            <a href="#funzioni" className="hover:text-[#162b1d] transition-colors">{t.nav.features}</a>
            <a href="#privacy" className="hover:text-[#162b1d] transition-colors">{t.nav.privacy}</a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setLang(l => (l === 'it' ? 'en' : 'it'))}
              aria-label={lang === 'it' ? 'Switch to English' : 'Passa all’italiano'}
              className="flex items-center gap-1 text-[11px] font-semibold tracking-widest uppercase px-3 py-1.5 rounded-full border border-[#d0e9d4] hover:bg-[#f0ede8] transition-colors"
            >
              <span style={{ opacity: lang === 'it' ? 1 : 0.4 }}>IT</span>
              <span className="text-[#4e6073]">/</span>
              <span style={{ opacity: lang === 'en' ? 1 : 0.4 }}>EN</span>
            </button>
            <Link href="/login" className="text-sm font-semibold px-4 py-2 rounded-full bg-[#162b1d] text-white hover:bg-[#2c4132] transition-colors">
              {t.nav.cta}
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section id="top" className="relative pt-28 sm:pt-32 pb-20 sm:pb-28 px-5 sm:px-8">
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, #d0e9d4 0%, transparent 70%)' }} />
          <div className="absolute top-1/2 -left-48 w-[420px] h-[420px] rounded-full blur-3xl opacity-50" style={{ background: 'radial-gradient(circle, #ffdbce 0%, transparent 70%)' }} />
        </div>
        <div className="relative max-w-6xl mx-auto grid lg:grid-cols-[1.15fr_1fr] gap-14 lg:gap-10 items-center">
          <div className="text-center lg:text-left hero-in">
            <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.25em] text-[#4e6073] font-semibold mb-6">
              <span className="w-6 h-px bg-[#4e6073]" /> {t.hero.label}
            </p>
            <h1 className="font-[family-name:var(--font-headline)] font-light text-[3.4rem] leading-[0.98] sm:text-7xl lg:text-[5.6rem] tracking-tight mb-7">
              {t.hero.titleA}<br />
              {t.hero.titleB}{' '}
              <span className="relative inline-block italic">
                <span className="marker absolute left-[-4%] right-[-4%] bottom-[8%] h-[38%] rounded-sm" aria-hidden />
                <span className="relative">{t.hero.titleMark}</span>
              </span>
            </h1>
            <p className="text-[#4e6073] text-lg leading-relaxed max-w-xl mx-auto lg:mx-0 mb-9">{t.hero.sub}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <a href="#lista" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#162b1d] text-white rounded-full font-bold text-base hover:bg-[#2c4132] transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-[#162b1d]/20">
                <Icon name="bookmark_add" size={20} fill /> {t.hero.cta}
              </a>
              <Link href="/login" className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full font-semibold text-base text-[#162b1d] border-2 border-[#162b1d]/15 hover:border-[#162b1d]/40 hover:bg-white/60 transition-all">
                {t.hero.login}
              </Link>
            </div>
            <p className="text-xs text-[#74777d] mt-6 tracking-wide">{t.hero.note}</p>
          </div>

          <div className="relative hero-in-late">
            <HeroPhone m={t.mock} />
            {/* chip fluttuanti */}
            <div className="float-a hidden sm:flex absolute top-16 -left-2 lg:-left-10 items-center gap-2 bg-white rounded-2xl px-3.5 py-2.5 shadow-xl">
              <span className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: C.bark }}>
                <Icon name="local_fire_department" size={16} fill style={{ color: C.peach }} />
              </span>
              <div>
                <p className="text-[13px] font-bold leading-none">12</p>
                <p className="text-[10px] text-[#74777d]">{t.mock.streak}</p>
              </div>
            </div>
            <div className="float-b hidden sm:block absolute bottom-24 -right-2 lg:-right-8 max-w-[200px] bg-white rounded-2xl px-4 py-3 shadow-xl">
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#4e6073] mb-1 inline-flex items-center gap-1"><Icon name="format_quote" size={12} /> {t.mock.quote}</p>
              <p className="font-[family-name:var(--font-headline)] italic text-[13px] leading-snug">&ldquo;{t.mock.quoteShort}&rdquo;</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY ── */}
      <section id="perche" className="relative px-5 sm:px-8 py-24 sm:py-32 bg-[#162b1d] text-white overflow-hidden scroll-mt-16">
        <div className="absolute -right-24 -bottom-24 opacity-[0.07] pointer-events-none" aria-hidden>
          <Icon name="auto_stories" size={420} />
        </div>
        <div className="relative max-w-6xl mx-auto">
          <Reveal>
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#95ad9a] font-semibold mb-8">{t.why.label}</p>
          </Reveal>
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-12 lg:gap-20 items-end mb-20">
            <Reveal>
              <h2 className="font-[family-name:var(--font-headline)] font-light text-4xl sm:text-5xl lg:text-6xl leading-[1.08] whitespace-pre-line">{t.why.quote}</h2>
            </Reveal>
            <Reveal delay={150}>
              <div className="space-y-5 text-[#b4cdb8] text-base sm:text-lg leading-relaxed">
                {t.why.body.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            </Reveal>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {t.why.principles.map((p, i) => (
              <Reveal key={p.title} delay={i * 120}>
                <div className="h-full rounded-3xl p-7 border border-white/10 bg-white/[0.04] hover:bg-white/[0.07] transition-colors">
                  <span className="w-11 h-11 rounded-2xl flex items-center justify-center mb-5" style={{ background: C.mint }}>
                    <Icon name={p.icon} size={20} fill style={{ color: C.ink }} />
                  </span>
                  <h3 className="font-[family-name:var(--font-headline)] text-2xl mb-2">{p.title}</h3>
                  <p className="text-[#95ad9a] text-sm leading-relaxed">{p.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── JOURNEY / FEATURES ── */}
      <section id="funzioni" className="px-5 sm:px-8 py-24 sm:py-32 scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-20 sm:mb-28">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#4e6073] font-semibold mb-5">{t.journey.label}</p>
            <h2 className="font-[family-name:var(--font-headline)] font-light text-4xl sm:text-5xl lg:text-6xl leading-[1.08] whitespace-pre-line mb-5">{t.journey.title}</h2>
            <p className="text-[#4e6073] text-lg">{t.journey.sub}</p>
          </Reveal>

          <div className="space-y-24 sm:space-y-32">
            {t.journey.chapters.map((ch, i) => {
              const flip = i % 2 === 1;
              return (
                <div key={ch.num} className="grid lg:grid-cols-2 gap-10 lg:gap-20 items-center">
                  <Reveal className={flip ? 'lg:order-2' : ''}>
                    <div className="flex items-baseline gap-4 mb-5">
                      <span className="font-[family-name:var(--font-headline)] italic text-6xl sm:text-7xl text-[#a9c4ae] leading-none">{ch.num}</span>
                      <span className="text-[11px] uppercase tracking-[0.25em] text-[#4e6073] font-semibold">{ch.kicker}</span>
                    </div>
                    <h3 className="font-[family-name:var(--font-headline)] text-3xl sm:text-4xl leading-tight mb-5">{ch.title}</h3>
                    <p className="text-[#4e6073] text-base sm:text-lg leading-relaxed mb-6">{ch.desc}</p>
                    <ul className="space-y-2.5">
                      {ch.bullets.map(b => (
                        <li key={b} className="flex items-center gap-3 text-[15px] font-medium">
                          <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: C.mint }}>
                            <Icon name="check" size={13} style={{ color: C.ink }} />
                          </span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                  <Reveal delay={120} className={flip ? 'lg:order-1' : ''}>
                    <div className="rounded-[2rem] p-6 sm:p-10" style={{ background: mockBg[i] }} aria-hidden>
                      <div className="max-w-[360px] mx-auto">{mocks[i]}</div>
                    </div>
                  </Reveal>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── HEATMAP ── */}
      <section className="px-5 sm:px-8 py-24 sm:py-32 bg-[#0b2013] text-white overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <Reveal className="max-w-2xl mb-12">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#95ad9a] font-semibold mb-5">{t.heatmap.label}</p>
            <h2 className="font-[family-name:var(--font-headline)] font-light text-4xl sm:text-5xl lg:text-6xl leading-[1.08] whitespace-pre-line mb-5">{t.heatmap.title}</h2>
            <p className="text-[#b4cdb8] text-lg">{t.heatmap.sub}</p>
          </Reveal>
          <Reveal delay={100}>
            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-8">
              <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
                <div className="w-max mx-auto">
                  <Heatmap dark cell={13} gap={3} seed={11} />
                </div>
              </div>
              <div className="flex items-center justify-end gap-1.5 mt-4 text-[11px] text-[#95ad9a]">
                {t.heatmap.less}
                {HEAT_DARK.map(c => <span key={c} className="w-3 h-3 rounded-[3px]" style={{ background: c }} />)}
                {t.heatmap.more}
              </div>
            </div>
          </Reveal>
          <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-6">
            {t.heatmap.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 100}>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-5 sm:px-6 sm:py-7 text-center sm:text-left">
                  <p className="font-[family-name:var(--font-headline)] text-3xl sm:text-5xl text-[#d0e9d4] leading-none mb-2">{s.value}</p>
                  <p className="text-[11px] sm:text-sm text-[#95ad9a]">{s.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── MORE ── */}
      <section className="px-5 sm:px-8 py-24 sm:py-28 bg-[#f6f3ee]">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <h2 className="font-[family-name:var(--font-headline)] font-light text-4xl sm:text-5xl text-center mb-14">{t.more.title}</h2>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {t.more.items.map((it, i) => (
              <Reveal key={it.title} delay={i * 60}>
                <div className="h-full bg-white rounded-3xl p-5 sm:p-7 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: C.ink }}>
                    <Icon name={it.icon} size={19} fill style={{ color: '#fff' }} />
                  </span>
                  <h3 className="font-semibold text-[15px] mb-1">{it.title}</h3>
                  <p className="text-[#4e6073] text-sm leading-relaxed">{it.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRIVACY ── */}
      <section id="privacy" className="px-5 sm:px-8 py-24 sm:py-32 scroll-mt-16">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1fr_1.4fr] gap-12 lg:gap-20 items-start">
          <Reveal className="lg:sticky lg:top-28">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#4e6073] font-semibold mb-5">{t.privacy.label}</p>
            <h2 className="font-[family-name:var(--font-headline)] font-light text-4xl sm:text-5xl lg:text-6xl leading-[1.08] whitespace-pre-line mb-5">{t.privacy.title}</h2>
            <p className="text-[#4e6073] text-lg leading-relaxed">{t.privacy.sub}</p>
          </Reveal>
          <div className="space-y-4">
            {t.privacy.items.map((it, i) => (
              <Reveal key={it.title} delay={i * 120}>
                <div className="flex gap-5 rounded-3xl p-6 sm:p-8 border border-[#e5e2dd] bg-white/60">
                  <span className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: C.mint }}>
                    <Icon name={it.icon} size={22} style={{ color: C.ink }} />
                  </span>
                  <div>
                    <h3 className="font-[family-name:var(--font-headline)] text-2xl mb-1.5">{it.title}</h3>
                    <p className="text-[#4e6073] leading-relaxed">{it.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── INSTALL ── */}
      <section className="px-5 sm:px-8 pb-24 sm:pb-32">
        <Reveal>
          <div className="max-w-6xl mx-auto rounded-[2.5rem] bg-[#2c4132] text-white px-6 py-14 sm:px-14 sm:py-16 grid lg:grid-cols-2 gap-10 items-center relative overflow-hidden">
            <div className="absolute -left-20 -top-20 w-72 h-72 rounded-full bg-[#162b1d]/60 blur-2xl" aria-hidden />
            <div className="relative">
              <h2 className="font-[family-name:var(--font-headline)] font-light text-4xl sm:text-5xl leading-[1.08] whitespace-pre-line mb-5">{t.install.title}</h2>
              <p className="text-[#b4cdb8] text-lg leading-relaxed">{t.install.sub}</p>
            </div>
            <div className="relative">
              <div className="inline-flex rounded-full bg-[#162b1d]/60 p-1 mb-5" role="tablist">
                {(['ios', 'android'] as const).map(p => (
                  <button
                    key={p}
                    role="tab"
                    aria-selected={installTab === p}
                    onClick={() => setInstallTab(p)}
                    className="px-5 py-2 rounded-full text-sm font-semibold transition-all"
                    style={{ background: installTab === p ? C.cream : 'transparent', color: installTab === p ? C.ink : C.sage }}
                  >
                    {p === 'ios' ? t.install.iosLabel : t.install.androidLabel}
                  </button>
                ))}
              </div>
              <ol className="space-y-3 bg-[#162b1d]/40 rounded-3xl p-6">
                {(installTab === 'ios' ? t.install.ios : t.install.android).map((step, i) => (
                  <li key={step} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#fcf9f4]/15 text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    <span className="text-[#d0e9d4] text-[15px]">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── WAITLIST ── */}
      <section id="lista" className="relative px-5 sm:px-8 py-24 sm:py-32 bg-[#f6f3ee] overflow-hidden scroll-mt-16">
        <div className="absolute inset-x-0 top-10 flex justify-center opacity-[0.35] pointer-events-none" aria-hidden>
          <Heatmap weeks={40} cell={14} gap={4} seed={21} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#f6f3ee]/40 via-[#f6f3ee]/90 to-[#f6f3ee] pointer-events-none" aria-hidden />
        <Reveal className="relative max-w-xl mx-auto text-center mt-24">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#4e6073] font-semibold mb-5">{t.waitlist.label}</p>
          <h2 className="font-[family-name:var(--font-headline)] font-light text-5xl sm:text-6xl leading-[1.05] whitespace-pre-line mb-5">{t.waitlist.title}</h2>
          <p className="text-[#4e6073] text-lg leading-relaxed mb-9">{t.waitlist.sub}</p>

          {waitlistStatus === 'success' || waitlistStatus === 'duplicate' ? (
            <p className="text-[#2c4132] font-semibold text-base bg-[#d0e9d4]/70 rounded-2xl px-6 py-4" role="status">
              {waitlistStatus === 'duplicate' ? t.waitlist.duplicate : t.waitlist.success}
            </p>
          ) : (
            <form onSubmit={handleWaitlist} action="/api/waitlist" method="POST" className="flex flex-col sm:flex-row gap-3 bg-white sm:rounded-full rounded-3xl p-2 shadow-xl shadow-[#162b1d]/10">
              <label htmlFor="waitlist-email" className="sr-only">Email</label>
              <input
                id="waitlist-email"
                type="email"
                required
                value={waitlistEmail}
                onChange={e => setWaitlistEmail(e.target.value)}
                placeholder={t.waitlist.placeholder}
                className="flex-1 px-5 py-3.5 rounded-full bg-transparent text-[#162b1d] placeholder-[#4e6073]/60 focus:outline-none text-base"
              />
              <button
                type="submit"
                disabled={waitlistStatus === 'loading'}
                className="px-7 py-3.5 bg-[#162b1d] text-white rounded-full font-semibold text-sm hover:bg-[#2c4132] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {waitlistStatus === 'loading' ? t.waitlist.loading : t.waitlist.cta}
              </button>
            </form>
          )}
          {waitlistStatus === 'error' && <p className="text-red-700 text-sm mt-3" role="alert">{t.waitlist.error}</p>}
          <p className="text-xs text-[#74777d] mt-4">{t.waitlist.note}</p>
          <Link href="/login" className="inline-block mt-8 text-sm font-semibold text-[#2c4132] underline underline-offset-4 decoration-[#95ad9a] hover:decoration-[#162b1d]">
            {t.waitlist.login}
          </Link>
        </Reveal>
      </section>

      {/* ── FOOTER ── */}
      <footer className="px-5 sm:px-8 py-12 bg-[#162b1d]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <KlibraLogo size={34} className="text-[#fcf9f4] mb-2" />
            <p className="text-[#95ad9a] text-sm">{t.footer.tagline}</p>
          </div>
          <div className="flex flex-col items-center sm:items-end gap-3">
            <Link href="/login" className="text-[#b4cdb8] text-sm font-semibold hover:text-white transition-colors">{t.footer.loginLabel} →</Link>
            <p className="text-[#95ad9a]/70 text-xs">
              {t.footer.made} <span className="text-[#b4cdb8]">{t.footer.author}</span> · © {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </footer>

      <style>{`
        .welcome ::selection { background: #d0e9d4; color: #162b1d; }
        .reveal { opacity: 0; transform: translateY(28px); transition: opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1); }
        .reveal.is-visible { opacity: 1; transform: none; }
        .marker { background: linear-gradient(100deg, rgba(250,204,21,0) 0%, rgba(250,204,21,.55) 6%, rgba(250,204,21,.45) 94%, rgba(250,204,21,0) 100%); transform-origin: left; animation: markerIn 1s .7s cubic-bezier(.2,.7,.2,1) both; }
        @keyframes markerIn { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .hero-in { animation: riseIn .9s cubic-bezier(.2,.7,.2,1) both; }
        .hero-in-late { animation: riseIn 1s .2s cubic-bezier(.2,.7,.2,1) both; }
        @keyframes riseIn { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        .phone-shadow { box-shadow: 0 40px 80px -20px rgba(22,43,29,.45), 0 0 0 1px rgba(22,43,29,.08); }
        .mock-card { box-shadow: 0 24px 48px -16px rgba(22,43,29,.22); }
        .float-a { animation: floatY 6s ease-in-out infinite; }
        .float-b { animation: floatY 7s 1s ease-in-out infinite; }
        @keyframes floatY { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .progress-fill { animation: grow 1.4s .6s cubic-bezier(.2,.7,.2,1) both; transform-origin: left; }
        @keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .scan-line { animation: scan 2.4s ease-in-out infinite; }
        @keyframes scan { 0%,100% { top: 18%; } 50% { top: 70%; } }
        .ocr-box { animation: pulseBox 2.8s ease-in-out infinite; }
        @keyframes pulseBox { 0%,100% { box-shadow: 0 0 0 0 rgba(22,43,29,.25); } 50% { box-shadow: 0 0 0 6px rgba(22,43,29,0); } }
                .heat-cell { animation: cellIn .5s cubic-bezier(.2,.7,.2,1) both; }
        @keyframes cellIn { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: none; } }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        html { scroll-behavior: smooth; }
        @media (prefers-reduced-motion: reduce) {
          .reveal, .hero-in, .hero-in-late, .marker, .progress-fill, .heat-cell { animation: none !important; opacity: 1 !important; transform: none !important; transition: none !important; }
          .float-a, .float-b, .scan-line, .ocr-box { animation: none !important; }
          html { scroll-behavior: auto; }
        }
      `}</style>
    </div>
  );
}
