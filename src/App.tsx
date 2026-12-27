import { useMemo, useState } from 'react';

type Categoria = 'Todos' | 'Bebés' | 'Niños' | 'Damas' | 'Adultos';

interface ItemBase {
  id: string;
  titulo: string;
  categoria: Exclude<Categoria, 'Todos'>;
  detalle: string;
}

const WA = '5492216547982';
const IG = 'https://www.instagram.com/malu.comics/';
const FB = 'https://www.facebook.com/search/top?q=MA%20LU';
const MAPS =
  'https://www.google.com/maps/search/?api=1&query=Calle+8+774+La+Plata+Buenos+Aires+Argentina';

const ITEMS: ItemBase[] = [
  { id: 'b1', titulo: 'Bodies y ajuares', categoria: 'Bebés', detalle: 'Estampas suaves a pedido' },
  { id: 'n1', titulo: 'Remeras y buzos', categoria: 'Niños', detalle: 'Cómics, nombres y regalos' },
  { id: 'd1', titulo: 'Remeras y buzos', categoria: 'Damas', detalle: 'Diseños y frases a medida' },
  { id: 'a1', titulo: 'Remeras y buzos', categoria: 'Adultos', detalle: 'Uso diario, grupos y eventos' },
];

const CATEGORIAS: Categoria[] = ['Todos', 'Bebés', 'Niños', 'Damas', 'Adultos'];

const waLink = (msg: string) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

export default function App() {
  const [cat, setCat] = useState<Categoria>('Todos');

  const visibles = useMemo(
    () => (cat === 'Todos' ? ITEMS : ITEMS.filter((i) => i.categoria === cat)),
    [cat]
  );

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: '#0b1020', color: '#f8fafc', minHeight: '100vh' }}>
      <header style={{ borderBottom: '1px solid #1e293b', padding: '12px 16px', background: '#0f172a' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="/logo-malu.jpg"
              alt="Logo MA LU"
              style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '1px solid #334155' }}
            />
            <div>
              <div style={{ fontWeight: 900, fontSize: 17 }}>MA LU</div>
              <div style={{ fontSize: 12, color: '#94a3b8' }}>Galería Panamericana · Calle 8 N° 774 (e/ 47 y 48)</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <a href={IG} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', borderRadius: 8, background: '#1e293b', color: '#fff', textDecoration: 'none', fontSize: 13 }}>
              @malu.comics
            </a>
            <a href={FB} target="_blank" rel="noreferrer" style={{ padding: '8px 12px', borderRadius: 8, background: '#1e293b', color: '#fff', textDecoration: 'none', fontSize: 13 }}>
              FB: MA LU
            </a>
            <a href={waLink('Hola MA LU! Quiero consultar por prendas personalizadas.')} target="_blank" rel="noreferrer" style={{ padding: '8px 14px', borderRadius: 8, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 800, fontSize: 13 }}>
              WhatsApp
            </a>
          </div>
        </div>
      </header>

      <section style={{ maxWidth: 1080, margin: '0 auto', padding: '36px 16px 20px', textAlign: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 38, fontWeight: 900 }}>
          Indumentaria personalizada <span style={{ color: '#facc15' }}>MA LU</span>
        </h1>
        <p style={{ color: '#cbd5e1', margin: '10px 0 22px' }}>
          Bebés, niños, damas y adultos · La Plata
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {CATEGORIAS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              style={{
                padding: '8px 16px',
                borderRadius: 999,
                border: '1px solid #334155',
                background: cat === c ? '#facc15' : '#111827',
                color: cat === c ? '#0f172a' : '#f8fafc',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      <main style={{ maxWidth: 1080, margin: '0 auto', padding: '12px 16px 40px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        {visibles.map((item) => (
          <article key={item.id} style={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 12, padding: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#facc15' }}>{item.categoria.toUpperCase()}</span>
            <h2 style={{ margin: 0, fontSize: 18 }}>{item.titulo}</h2>
            <p style={{ margin: 0, color: '#cbd5e1', fontSize: 13, flex: 1 }}>{item.detalle}</p>
            <a
              href={waLink(`Hola MA LU! Consulto por ${item.categoria}: ${item.titulo}.`)}
              target="_blank"
              rel="noreferrer"
              style={{ textAlign: 'center', padding: 10, borderRadius: 8, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 800, fontSize: 13 }}
            >
              Pedir por WhatsApp
            </a>
          </article>
        ))}
      </main>

      <footer style={{ borderTop: '1px solid #1e293b', padding: '20px 16px', textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>
        Galería Panamericana · Calle 8 N° 774 (e/ 47 y 48), La Plata · +54 9 221-6547982 ·{' '}
        <a href={MAPS} target="_blank" rel="noreferrer" style={{ color: '#38bdf8' }}>Google Maps</a>
      </footer>
    </div>
  );
}