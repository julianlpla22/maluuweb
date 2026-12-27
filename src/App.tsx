import { useMemo, useState } from 'react';

type Categoria = 'Todos' | 'Bebés' | 'Niños' | 'Damas' | 'Adultos';

interface Producto {
  id: string;
  nombre: string;
  categoria: Exclude<Categoria, 'Todos'>;
  descripcion: string;
  precio?: string;
  badge?: string;
  imagen?: string;
}

const LOGO_SRC = '/logo-malu.png';
const WHATSAPP_NUMERO = '5492216547982';
const INSTAGRAM_URL = 'https://www.instagram.com/malu.comics/';
const FACEBOOK_URL = 'https://www.facebook.com/search/top?q=MA%20LU';
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Calle+8+774+La+Plata+Buenos+Aires+Argentina';

const PRODUCTOS: Producto[] = [
  {
    id: 'bebe-body',
    nombre: 'Body personalizado',
    categoria: 'Bebés',
    descripcion: 'Algodón suave con estampa a elección (nombre, personaje o fecha especial).',
    badge: 'Más pedido',
  },
  {
    id: 'bebe-ajuar',
    nombre: 'Conjunto / Ajuar personalizado',
    categoria: 'Bebés',
    descripcion: 'Ideal para nacimientos, primer año o regalos únicos.',
  },
  {
    id: 'nino-remera',
    nombre: 'Remera infantil personalizada',
    categoria: 'Niños',
    descripcion: 'Cómics, series, fútbol, juegos o la idea que quieras.',
    badge: 'Personalizable',
  },
  {
    id: 'nino-buzo',
    nombre: 'Buzo infantil con estampa',
    categoria: 'Niños',
    descripcion: 'Abrigo cómodo con estampado duradero en alta definición.',
  },
  {
    id: 'dama-remera',
    nombre: 'Remera de dama personalizada',
    categoria: 'Damas',
    descripcion: 'Corte cómodo, múltiples talles y estampas exclusivas a pedido.',
  },
  {
    id: 'dama-buzo',
    nombre: 'Buzo / Hoodie de dama',
    categoria: 'Damas',
    descripcion: 'Diseños urbanos, frases, bandas o ilustraciones personalizadas.',
  },
  {
    id: 'adulto-remera',
    nombre: 'Remera adulto personalizada',
    categoria: 'Adultos',
    descripcion: 'Estampas en DTF / alta definición sobre algodón de excelente calidad.',
    badge: 'A medida',
  },
  {
    id: 'adulto-buzo',
    nombre: 'Buzo adulto personalizado',
    categoria: 'Adultos',
    descripcion: 'Ideal para uso diario, regalos, grupos, equipos o eventos.',
  },
];

const CATEGORIAS: Categoria[] = ['Todos', 'Bebés', 'Niños', 'Damas', 'Adultos'];

const waLink = (texto: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

export default function App() {
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria>('Todos');

  const productosFiltrados = useMemo(() => {
    if (categoriaActiva === 'Todos') return PRODUCTOS;
    return PRODUCTOS.filter((p) => p.categoria === categoriaActiva);
  }, [categoriaActiva]);

  return (
    <div
      style={{
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        background: '#f1f5f9',
        color: '#0f172a',
        minHeight: '100vh',
      }}
    >
      {/* PORTADA IGUAL A TU DISEÑO */}
      <header
        style={{
          background: 'linear-gradient(135deg, #002b8e 0%, #001f6b 100%)',
          color: '#ffffff',
          padding: '28px 16px 32px',
          boxShadow: '0 6px 24px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div
          style={{
            maxWidth: 1080,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '28px 48px',
          }}
        >
          {/* COLUMNA IZQUIERDA: LOGO + INDUMENTARIA PERSONALIZADA */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <img
              src={LOGO_SRC}
              alt="Malu personalizados"
              style={{
                width: 'clamp(170px, 24vw, 240px)',
                height: 'clamp(170px, 24vw, 240px)',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '4px solid rgba(255, 255, 255, 0.25)',
                boxShadow: '0 10px 28px rgba(0, 0, 0, 0.35)',
                background: '#fdf6dc',
              }}
            />
            <h1
              style={{
                margin: '14px 0 4px',
                fontSize: 'clamp(22px, 3vw, 30px)',
                fontWeight: 900,
                letterSpacing: 0.3,
              }}
            >
              Indumentaria personalizada
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: '#dbeafe', fontWeight: 600 }}>
              Bebés · Niños · Damas · Adultos — Galería Panamericana, Calle 8 N° 774
            </p>
          </div>

          {/* COLUMNA DERECHA: WHATSAPP, INSTAGRAM, FACEBOOK */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <a
              href={waLink('Hola MA LU! Quiero consultar por indumentaria personalizada.')}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                textDecoration: 'none',
                color: '#ffffff',
                fontSize: 'clamp(22px, 3vw, 32px)',
                fontWeight: 900,
                letterSpacing: 0.5,
              }}
            >
              <span
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: '#22c55e',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.28)',
                }}
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.79 14.08c-.24.68-1.4 1.3-1.93 1.38-.5.07-1.13.1-1.82-.12-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.2-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .38 0 .55.01.18.01.42-.07.65.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.35 1.46.29.14.46.12.63-.07.17-.2.72-.84.91-1.13.2-.29.39-.24.65-.14.27.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.69-.17 1.37z" />
                </svg>
              </span>
              <span>221-6547982</span>
            </a>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                textDecoration: 'none',
                color: '#ffffff',
                fontSize: 'clamp(22px, 3vw, 32px)',
                fontWeight: 900,
                letterSpacing: 0.5,
              }}
            >
              <span
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.28)',
                }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="#ffffff" stroke="none" />
                </svg>
              </span>
              <span>MALU.COMICS</span>
            </a>

            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                textDecoration: 'none',
                color: '#ffffff',
                fontSize: 'clamp(22px, 3vw, 32px)',
                fontWeight: 900,
                letterSpacing: 0.5,
              }}
            >
              <span
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: '#1877f2',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.28)',
                }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </span>
              <span>MA LU</span>
            </a>
          </div>
        </div>
      </header>

      {/* TIENDA */}
      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '28px 16px 48px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
            justifyContent: 'center',
            marginBottom: 26,
          }}
        >
          {CATEGORIAS.map((cat) => {
            const activa = categoriaActiva === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoriaActiva(cat)}
                style={{
                  padding: '10px 20px',
                  borderRadius: 999,
                  border: activa ? '2px solid #002b8e' : '2px solid #cbd5e1',
                  background: activa ? '#002b8e' : '#ffffff',
                  color: activa ? '#ffffff' : '#0f172a',
                  fontWeight: 800,
                  fontSize: 14,
                  cursor: 'pointer',
                  boxShadow: activa ? '0 4px 12px rgba(0,43,142,0.28)' : 'none',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: 18,
          }}
        >
          {productosFiltrados.map((prod) => (
            <article
              key={prod.id}
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 16,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 4px 14px rgba(15, 23, 42, 0.06)',
              }}
            >
              <div
                style={{
                  height: 180,
                  background: prod.imagen
                    ? '#f8fafc'
                    : 'linear-gradient(135deg, #e0e7ff 0%, #f1f5f9 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  padding: 12,
                  textAlign: 'center',
                }}
              >
                {prod.imagen ? (
                  <img
                    src={prod.imagen}
                    alt={prod.nombre}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, letterSpacing: 1 }}>
                      PRÓXIMAMENTE FOTO
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 900, color: '#002b8e', marginTop: 4 }}>
                      {prod.categoria}
                    </div>
                  </div>
                )}

                {prod.badge && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 10,
                      left: 10,
                      background: '#f97316',
                      color: '#ffffff',
                      fontSize: 11,
                      fontWeight: 900,
                      padding: '4px 10px',
                      borderRadius: 999,
                    }}
                  >
                    {prod.badge}
                  </span>
                )}
              </div>

              <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                <span style={{ fontSize: 11, color: '#002b8e', fontWeight: 800, marginBottom: 4 }}>
                  {prod.categoria.toUpperCase()}
                </span>
                <h2 style={{ margin: '0 0 6px', fontSize: 18, color: '#0f172a' }}>{prod.nombre}</h2>
                <p style={{ margin: '0 0 14px', fontSize: 13, color: '#475569', lineHeight: 1.45, flex: 1 }}>
                  {prod.descripcion}
                </p>

                {prod.precio && (
                  <div style={{ fontSize: 20, fontWeight: 900, color: '#002b8e', marginBottom: 10 }}>
                    {prod.precio}
                  </div>
                )}

                <a
                  href={waLink(
                    `Hola MA LU! Me interesa consultar por: ${prod.nombre} (${prod.categoria}).`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    padding: '11px 14px',
                    borderRadius: 10,
                    background: '#22c55e',
                    color: '#052e16',
                    textDecoration: 'none',
                    fontWeight: 900,
                    fontSize: 13,
                  }}
                >
                  Consultar por WhatsApp
                </a>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* PIE DE PÁGINA / UBICACIÓN */}
      <footer
        style={{
          background: '#001f6b',
          color: '#e2e8f0',
          padding: '28px 16px',
          textAlign: 'center',
          fontSize: 14,
        }}
      >
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ fontWeight: 900, fontSize: 16, color: '#ffffff', marginBottom: 6 }}>
            MA LU · Indumentaria personalizada
          </div>
          <div style={{ marginBottom: 12 }}>
            Galería Panamericana · Calle 8 N° 774 (entre 47 y 48) · La Plata
          </div>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-block',
              padding: '8px 16px',
              borderRadius: 8,
              background: '#ffffff',
              color: '#002b8e',
              textDecoration: 'none',
              fontWeight: 800,
              fontSize: 13,
            }}
          >
            Ver en Google Maps
          </a>
          <div style={{ marginTop: 16, fontSize: 12, color: '#93c5fd' }}>
            © {new Date().getFullYear()} maluu.com.ar
          </div>
        </div>
      </footer>

      {/* BOTÓN FLOTANTE DE WHATSAPP */}
      <a
        href={waLink('Hola MA LU! Quiero hacer un pedido personalizado.')}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp MA LU"
        style={{
          position: 'fixed',
          right: 18,
          bottom: 18,
          background: '#22c55e',
          color: '#052e16',
          fontWeight: 900,
          textDecoration: 'none',
          padding: '12px 18px',
          borderRadius: 999,
          boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          fontSize: 14,
          zIndex: 30,
        }}
      >
        WhatsApp
      </a>
    </div>
  );
}
