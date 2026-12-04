import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://librolog.cristianosticca.com'),
  title: 'Klibra · Il diario di lettura che tiene il passo con te',
  description:
    'Registra dove sei arrivato, scopri quando finirai, conserva le frasi che ti hanno colpito e guarda il tuo anno di lettura prendere forma. Un diario di lettura personale, senza feed e senza pubblicità.',
  openGraph: {
    title: 'Klibra · Ogni libro lascia un segno',
    description:
      'Il diario di lettura personale: sessioni, previsione di fine, citazioni dalla pagina, scaffali e un anno di lettura a colpo d’occhio.',
    images: [{ url: '/og-klibra.png', width: 1200, height: 630, alt: 'Klibra · Ogni libro lascia un segno' }],
    locale: 'it_IT',
    type: 'website',
  },
};

export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
