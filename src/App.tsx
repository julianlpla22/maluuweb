import { useEffect, useMemo, useRef, useState } from 'react';

type Categoria = 'Todos' | 'Bebés' | 'Niños' | 'Damas' | 'Adultos';
type SeccionPrincipal = 'Tienda' | 'Estampas';
type GrupoEstampa = 'Semitono' | 'Entera';
type SiluetaBase = 'clasico' | 'oversize' | 'mujer' | 'baby' | 'nino';
type AlineacionPortada = 'left' | 'center' | 'right';
type FormaLogo = 'circulo' | 'redondeado' | 'cuadrado' | 'original';
type LayoutRedes = 'columna' | 'fila' | 'libre';
type VistaRemera = 'frente' | 'espalda' | 'manga-izq' | 'manga-der';

interface CapaEstampa {
  id: string;
  titulo: string;
  imagenUrl: string;
  anchoCm: number;
  altoCm: number;
  posX: number;
  posY: number;
  bloquearProporcion: boolean;
  ratioImg: number;
}

interface Producto {
  id: string;
  nombre: string;
  categoria: Exclude<Categoria, 'Todos'>;
  descripcion: string;
  precio?: string;
  badge?: string;
  badge_descuento?: string;
  imagen_url?: string;
  created_at?: string;
}

interface SubseccionEstampa {
  id: string;
  grupo: GrupoEstampa;
  nombre: string;
}

interface Estampa {
  id: string;
  titulo: string;
  tipo: GrupoEstampa;
  subseccion: string;
  imagen_url: string;
  precio_base?: number;
}

interface VarianteRemera {
  id: string;
  estilo: string;
  talle: string;
  silueta: SiluetaBase;
  ancho_cm: number;
  largo_cm: number;
  precio_remera: number;
}

interface ColorRemera {
  id: string;
  nombre: string;
  hex: string;
}

interface PedidoGuardado {
  id: string;
  estampa_titulo: string;
  grupo: string;
  subseccion: string;
  color_remera: string;
  talle: string;
  medida_label: string;
  precio_total: number;
  cliente_contacto?: string;
  nota?: string;
  created_at?: string;
}

interface ResenaCliente {
  id: string;
  autor: string;
  estrellas: number;
  comentario: string;
  created_at?: string;
}

interface RedPortada {
  id: 'wa' | 'ig' | 'fb';
  label: string;
  url: string;
  icono: string;
  colorHex: string;
  x?: number;
  y?: number;
  size?: number;
}

interface PasoDino {
  speaker: 'grande' | 'chico';
  texto: string;
  voz: 'hombre' | 'chica';
  audioSrc?: string;
}

interface ConfigPortada {
  titulo: string;
  subtitulo: string;
  alineacion: AlineacionPortada;
  logoSrc?: string;
  logoForma?: FormaLogo;
  logoX: number;
  logoY: number;
  colorPortadaInicio?: string;
  colorPortadaFin?: string;
  colorFondoPagina?: string;
  colorTextoPagina?: string;
  colorAcento?: string;
  redesLayout?: LayoutRedes;
  redesGap?: number;
  redesX: number;
  redesY: number;
  redes: RedPortada[];
  etiquetasGrupos?: Record<GrupoEstampa, string>;
  dinoGrandeSrc?: string;
  dinoChicoSrc?: string;
  dialogosDino?: PasoDino[];
}

const SUPABASE_URL = 'https://ntyzwxqycacpadvhtacl.supabase.co';
const SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im50eXp3eHF5Y2FjcGFkdmh0YWNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgzODc2MDksImV4cCI6MjExMzk2MzYwOX0.EUjeB2kf4zDhIfEaSgWAtq649Qx13IMvDCFrvIdyn1Y';
const STORAGE_BUCKET = 'fotos-malu';
const ADMIN_PASS = 'malu2026';

const LOGO_SRC = '/logo-malu.png';
const DINO_GRANDE_DEFAULT = '';
const DINO_CHICO_DEFAULT = '';
const WHATSAPP_NUMERO = '5492216547982';
const INSTAGRAM_URL = 'https://www.instagram.com/malu.comics/';
const FACEBOOK_URL = 'https://www.facebook.com/search/top?q=MA%20LU';
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Calle+8+774+La+Plata+Buenos+Aires+Argentina';

const VISTAS_REMERA: { id: VistaRemera; label: string }[] = [
  { id: 'frente', label: 'Frente' },
  { id: 'espalda', label: 'Espalda' },
  { id: 'manga-izq', label: 'Manga izq.' },
  { id: 'manga-der', label: 'Manga der.' },
];

const ETIQUETAS_GRUPOS_DEFAULT: Record<GrupoEstampa, string> = {
  Semitono: 'Semitono',
  Entera: 'Entera',
};

const PASOS_DINO_DEFAULT: PasoDino[] = [
  { speaker: 'grande', texto: '¿Viste cómo funciona Malu?', voz: 'hombre', audioSrc: '' },
  { speaker: 'chico', texto: 'No, ¿cómo?', voz: 'chica', audioSrc: '' },
  { speaker: 'grande', texto: 'Subís tu foto, le sacás el fondo y ves cómo queda en una remera estampada con el color, el talle y la medida que elijas.', voz: 'hombre', audioSrc: '' },
  { speaker: 'chico', texto: '¡Ah, está buenísimo, genial! Vamos a probarlo.', voz: 'chica', audioSrc: '' },
];

const PORTADA_DEFAULT: ConfigPortada = {
  titulo: 'Indumentaria personalizada',
  subtitulo: 'Bebés · Niños · Damas · Adultos — Galería Panamericana, Calle 8 N° 774',
  alineacion: 'center',
  logoSrc: LOGO_SRC,
  logoForma: 'circulo',
  logoX: 0,
  logoY: 0,
  colorPortadaInicio: '#002b8e',
  colorPortadaFin: '#001f6b',
  colorFondoPagina: '#f1f5f9',
  colorTextoPagina: '#0f172a',
  colorAcento: '#002b8e',
  redesLayout: 'columna',
  redesGap: 10,
  redesX: 0,
  redesY: 0,
  redes: [
    { id: 'wa', label: '221-6547982', url: `https://wa.me/${WHATSAPP_NUMERO}`, icono: '💬', colorHex: '#22c55e', x: 0, y: 0, size: 42 },
    { id: 'ig', label: 'MALU.COMICS', url: INSTAGRAM_URL, icono: '📸', colorHex: '#d6249f', x: 0, y: 0, size: 42 },
    { id: 'fb', label: 'MA LU', url: FACEBOOK_URL, icono: '📘', colorHex: '#1877f2', x: 0, y: 0, size: 42 },
  ],
  etiquetasGrupos: ETIQUETAS_GRUPOS_DEFAULT,
  dinoGrandeSrc: DINO_GRANDE_DEFAULT,
  dinoChicoSrc: DINO_CHICO_DEFAULT,
  dialogosDino: PASOS_DINO_DEFAULT,
};

const normalizarDialogosDino = (raw: unknown): PasoDino[] => {
  if (!Array.isArray(raw) || raw.length === 0) return PASOS_DINO_DEFAULT;
  return PASOS_DINO_DEFAULT.map((def, idx) => {
    const item = raw[idx] || {};
    return {
      speaker: item.speaker === 'chico' ? 'chico' : item.speaker === 'grande' ? 'grande' : def.speaker,
      texto: typeof item.texto === 'string' && item.texto.trim() ? item.texto : def.texto,
      voz: item.voz === 'chica' ? 'chica' : item.voz === 'hombre' ? 'hombre' : def.voz,
      audioSrc: typeof item.audioSrc === 'string' ? item.audioSrc : '',
    };
  });
};

const normalizarRedes = (raw: unknown): RedPortada[] => {
  const base = PORTADA_DEFAULT.redes;
  if (!Array.isArray(raw) || raw.length === 0) return base;
  return raw.map((item, idx) => {
    const fallback = base[idx] || base[0];
    return {
      id: item?.id === 'ig' || item?.id === 'fb' || item?.id === 'wa' ? item.id : fallback.id,
      label: typeof item?.label === 'string' ? item.label : fallback.label,
      url: typeof item?.url === 'string' ? item.url : fallback.url,
      icono: typeof item?.icono === 'string' ? item.icono : fallback.icono,
      colorHex: typeof item?.colorHex === 'string' ? item.colorHex : fallback.colorHex,
      x: typeof item?.x === 'number' ? item.x : 0,
      y: typeof item?.y === 'number' ? item.y : 0,
      size: typeof item?.size === 'number' ? Math.max(28, Math.min(72, item.size)) : 42,
    };
  });
};

const normalizarPortada = (raw: any): ConfigPortada => ({
  ...PORTADA_DEFAULT,
  ...(raw || {}),
  logoSrc: typeof raw?.logoSrc === 'string' && raw.logoSrc.trim() ? raw.logoSrc : LOGO_SRC,
  logoForma:
    raw?.logoForma === 'redondeado' || raw?.logoForma === 'cuadrado' || raw?.logoForma === 'original' || raw?.logoForma === 'circulo'
      ? raw.logoForma
      : 'circulo',
  colorPortadaInicio: raw?.colorPortadaInicio || PORTADA_DEFAULT.colorPortadaInicio,
  colorPortadaFin: raw?.colorPortadaFin || PORTADA_DEFAULT.colorPortadaFin,
  colorFondoPagina: raw?.colorFondoPagina || PORTADA_DEFAULT.colorFondoPagina,
  colorTextoPagina: raw?.colorTextoPagina || PORTADA_DEFAULT.colorTextoPagina,
  colorAcento: raw?.colorAcento || PORTADA_DEFAULT.colorAcento,
  redesLayout:
    raw?.redesLayout === 'fila' || raw?.redesLayout === 'libre' || raw?.redesLayout === 'columna'
      ? raw.redesLayout
      : 'columna',
  redesGap: typeof raw?.redesGap === 'number' ? raw.redesGap : 10,
  redes: normalizarRedes(raw?.redes),
  etiquetasGrupos: { ...ETIQUETAS_GRUPOS_DEFAULT, ...(raw?.etiquetasGrupos || {}) },
  dialogosDino: normalizarDialogosDino(raw?.dialogosDino),
});

const logoFormaStyle = (forma: FormaLogo | undefined, sizeCss: string): React.CSSProperties => {
  switch (forma) {
    case 'redondeado':
      return { width: sizeCss, height: sizeCss, borderRadius: 24, objectFit: 'cover', background: '#fdf6dc' };
    case 'cuadrado':
      return { width: sizeCss, height: sizeCss, borderRadius: 0, objectFit: 'cover', background: '#fdf6dc' };
    case 'original':
      return { width: 'auto', maxWidth: sizeCss, maxHeight: sizeCss, height: 'auto', borderRadius: 0, objectFit: 'contain', background: 'transparent' };
    case 'circulo':
    default:
      return { width: sizeCss, height: sizeCss, borderRadius: '50%', objectFit: 'cover', background: '#fdf6dc' };
  }
};

const CATEGORIAS: Categoria[] = ['Todos', 'Bebés', 'Niños', 'Damas', 'Adultos'];
const CATEGORIAS_PROD: Exclude<Categoria, 'Todos'>[] = ['Bebés', 'Niños', 'Damas', 'Adultos'];

const COLORES_DEFAULT: ColorRemera[] = [
  { id: 'negro', nombre: 'Negro', hex: '#111827' },
  { id: 'rojo', nombre: 'Rojo', hex: '#dc2626' },
  { id: 'azul', nombre: 'Azul', hex: '#1d4ed8' },
  { id: 'blanco', nombre: 'Blanco', hex: '#f8fafc' },
  { id: 'gris', nombre: 'Gris', hex: '#9ca3af' },
  { id: 'verde', nombre: 'Verde', hex: '#16a34a' },
];

const VARIANTES_DEFAULT: VarianteRemera[] = [
  { id: 'clas-s', estilo: 'Clásica', talle: 'S', silueta: 'clasico', ancho_cm: 50, largo_cm: 70, precio_remera: 14000 },
  { id: 'clas-m', estilo: 'Clásica', talle: 'M', silueta: 'clasico', ancho_cm: 53, largo_cm: 72, precio_remera: 14000 },
  { id: 'clas-l', estilo: 'Clásica', talle: 'L', silueta: 'clasico', ancho_cm: 56, largo_cm: 74, precio_remera: 14500 },
  { id: 'clas-xl', estilo: 'Clásica', talle: 'XL', silueta: 'clasico', ancho_cm: 59, largo_cm: 76, precio_remera: 15500 },
  { id: 'clas-xxl', estilo: 'Clásica', talle: 'XXL', silueta: 'clasico', ancho_cm: 62, largo_cm: 78, precio_remera: 16500 },
  { id: 'esp-3xl', estilo: 'Talles especiales', talle: '3XL', silueta: 'clasico', ancho_cm: 66, largo_cm: 81, precio_remera: 18500 },
  { id: 'over-s', estilo: 'Oversize', talle: 'S', silueta: 'oversize', ancho_cm: 55, largo_cm: 65, precio_remera: 16000 },
  { id: 'over-m', estilo: 'Oversize', talle: 'M', silueta: 'oversize', ancho_cm: 57, largo_cm: 67, precio_remera: 16500 },
  { id: 'over-l', estilo: 'Oversize', talle: 'L', silueta: 'oversize', ancho_cm: 59, largo_cm: 69, precio_remera: 17000 },
  { id: 'over-xl', estilo: 'Oversize', talle: 'XL', silueta: 'oversize', ancho_cm: 62, largo_cm: 73, precio_remera: 18000 },
  { id: 'over-xxl', estilo: 'Oversize', talle: 'XXL', silueta: 'oversize', ancho_cm: 63, largo_cm: 74, precio_remera: 19500 },
  { id: 'baby-u', estilo: 'Baby tee', talle: 'Único', silueta: 'baby', ancho_cm: 42, largo_cm: 50, precio_remera: 13500 },
  { id: 'nino-8', estilo: 'Niño', talle: '8', silueta: 'nino', ancho_cm: 40, largo_cm: 54, precio_remera: 12000 },
  { id: 'j30-l', estilo: '30/1', talle: 'L', silueta: 'mujer', ancho_cm: 48, largo_cm: 65, precio_remera: 14500 },
];

const SUBSECCIONES_DEFAULT: SubseccionEstampa[] = [
  { id: 'd1', grupo: 'Semitono', nombre: 'Remera negra' },
  { id: 'd2', grupo: 'Semitono', nombre: 'Remera blanca' },
  { id: 'd3', grupo: 'Semitono', nombre: 'Color' },
  { id: 'd4', grupo: 'Semitono', nombre: 'Futbolistas' },
  { id: 'd5', grupo: 'Semitono', nombre: 'Cantantes' },
  { id: 'd6', grupo: 'Entera', nombre: 'Fútbol' },
  { id: 'd7', grupo: 'Entera', nombre: 'Automovilismo' },
  { id: 'd8', grupo: 'Entera', nombre: 'Variado' },
];

const PRODUCTOS_DEMO: Producto[] = [
  { id: 'demo-1', nombre: 'Body personalizado', categoria: 'Bebés', descripcion: 'Algodón suave con estampa a elección.', badge: 'Más pedido', badge_descuento: '-10% OFF' },
  { id: 'demo-2', nombre: 'Remera infantil personalizada', categoria: 'Niños', descripcion: 'Cómics, series, fútbol o la idea que quieras.', badge: 'Personalizable' },
  { id: 'demo-3', nombre: 'Remera de dama personalizada', categoria: 'Damas', descripcion: 'Corte cómodo y estampas exclusivas a pedido.' },
  { id: 'demo-4', nombre: 'Remera adulto personalizada', categoria: 'Adultos', descripcion: 'Estampas en DTF sobre algodón de calidad.', badge: 'A medida', badge_descuento: '2x1' },
];

const RESENAS_LOCAL_KEY = 'malu_resenas_v1';
const PORTADA_LOCAL_KEY = 'malu_portada_v1';

const waLink = (texto: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

const restHeaders = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

const formatoARS = (n: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);

const limpiarClave = (txt: string) =>
  txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').toLowerCase();

const resumirErrorHttp = (status: number, raw: string) => {
  const limpio = raw.trim();
  if (limpio.startsWith('<!DOCTYPE') || limpio.startsWith('<html')) {
    return `HTTP ${status} de Supabase (fallo temporal del servidor, reintentá en unos minutos).`;
  }
  return limpio.slice(0, 220);
};

const esUrlImagen = (v: string) => /^https?:\/\//i.test(v) || v.startsWith('/') || v.startsWith('data:image') || v.startsWith('blob:');

const parsearBadges = (prod: Producto): { principal: string; descuento: string } => {
  if (prod.badge_descuento?.trim()) {
    return { principal: (prod.badge || '').trim(), descuento: prod.badge_descuento.trim() };
  }
  const raw = (prod.badge || '').trim();
  if (!raw) return { principal: '', descuento: '' };
  const partes = raw.split(/\s*\|\s*|\s*·\s*/).filter(Boolean);
  if (partes.length >= 2) {
    return { principal: partes[0], descuento: partes.slice(1).join(' · ') };
  }
  return { principal: raw, descuento: '' };
};

const quitarFondoImagen = async (src: string, tolerancia: number): Promise<string> =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(src);
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const corners = [0, (canvas.width - 1) * 4, (canvas.height - 1) * canvas.width * 4, ((canvas.height - 1) * canvas.width + (canvas.width - 1)) * 4];
      let rBg = 0, gBg = 0, bBg = 0, count = 0;
      for (const idx of corners) {
        if (data[idx + 3] > 20) { rBg += data[idx]; gBg += data[idx + 1]; bBg += data[idx + 2]; count++; }
      }
      if (!count) return resolve(src);
      rBg /= count; gBg /= count; bBg /= count;
      const limite = tolerancia * 2.2;
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (!a) continue;
        const dist = Math.hypot(data[i] - rBg, data[i + 1] - gBg, data[i + 2] - bBg);
        if (dist <= limite) data[i + 3] = 0;
        else if (dist <= limite * 1.35) data[i + 3] = Math.round(a * ((dist - limite) / (limite * 0.35)));
      }
      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

const cargarImagenCanvas = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

function SiluetaRemera({
  vista,
  silueta,
  colorHex,
  anchoCm,
  largoCm,
}: {
  vista: VistaRemera;
  silueta: SiluetaBase;
  colorHex: string;
  anchoCm: number;
  largoCm: number;
}) {
  const isLight = colorHex.toLowerCase() === '#f8fafc' || colorHex.toLowerCase() === '#ffffff';
  const stroke = isLight ? '#64748b' : 'rgba(15,23,42,0.48)';

  if (vista === 'manga-izq' || vista === 'manga-der') {
    const flip = vista === 'manga-der';
    return (
      <svg viewBox="0 0 260 220" style={{ width: '100%', height: '100%', display: 'block', transform: flip ? 'scaleX(-1)' : undefined }} aria-hidden="true">
        <path
          d="M 48 48 L 210 32 L 222 178 L 36 164 Z"
          fill={colorHex}
          stroke={stroke}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <rect x="64" y="64" width="126" height="90" rx="10" fill="none" stroke="rgba(255,255,255,0.35)" strokeDasharray="6 6" strokeWidth="2" />
      </svg>
    );
  }

  const vbW = 360;
  const ratio = Math.max(0.85, Math.min(1.45, (largoCm || 74) / Math.max(40, anchoCm || 54)));
  const vbH = Math.round(285 * ratio);
  const torsoLeft = 90, torsoRight = 270;
  const mangaExt = silueta === 'oversize' ? 20 : silueta === 'baby' ? 54 : 36;
  const mangaYTop = Math.round(vbH * 0.16), mangaYBot = Math.round(vbH * 0.33), axilaY = Math.round(vbH * 0.35);
  const ruedoY = silueta === 'baby' ? Math.round(vbH * 0.72) : vbH - 14;
  const cintura = silueta === 'mujer' ? -10 : 0;
  const pathD = `M 142 22 Q 180 ${silueta === 'mujer' ? 54 : 45} 218 22 L ${vbW - mangaExt} ${mangaYTop} L ${vbW - (mangaExt - 22)} ${mangaYBot} L ${torsoRight} ${axilaY} L ${torsoRight + cintura} ${ruedoY} Q 180 ${ruedoY + 10} ${torsoLeft - cintura} ${ruedoY} L ${torsoLeft} ${axilaY} L ${mangaExt - 22} ${mangaYBot} L ${mangaExt} ${mangaYTop} Z`;
  const cuelloD = vista === 'espalda' ? 'M 142 22 Q 180 38 218 22' : 'M 140 22 Q 180 56 220 22';

  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', height: '100%', display: 'block' }} aria-hidden="true">
      <path d={pathD} fill={colorHex} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      <path d={cuelloD} fill="none" stroke={isLight ? '#475569' : 'rgba(255,255,255,0.24)'} strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

function Estrellas({ valor, onChange }: { valor: number; onChange?: (n: number) => void }) {
  return (
    <div style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} style={{ background: 'transparent', border: 'none', padding: 0, fontSize: onChange ? 22 : 15, color: n <= valor ? '#facc15' : '#94a3b8', cursor: onChange ? 'pointer' : 'default' }}>★</button>
      ))}
    </div>
  );
}

function DinoPersonaje({
  src,
  size = 84,
  flip = false,
  color = '#4ade80',
  belly = '#fef08a',
  accent = '#15803d',
  alt,
}: {
  src?: string;
  size?: number;
  flip?: boolean;
  color?: string;
  belly?: string;
  accent?: string;
  alt: string;
}) {
  if (src && esUrlImagen(src)) {
    return (
      <img
        src={src}
        alt={alt}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          display: 'block',
          transform: flip ? 'scaleX(-1)' : undefined,
          filter: 'drop-shadow(0 8px 14px rgba(2,6,23,0.35))',
        }}
      />
    );
  }

  return (
    <svg viewBox="0 0 120 110" width={size} height={size} style={{ display: 'block', transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 8px 14px rgba(2,6,23,0.35))' }} aria-hidden="true">
      <path d="M 10 78 Q 22 64 38 72 L 44 92 L 24 94 Z" fill={color} stroke={accent} strokeWidth="3" strokeLinejoin="round" />
      <polygon points="48,46 54,32 60,46" fill="#fde047" stroke={accent} strokeWidth="2" />
      <polygon points="60,40 67,25 73,40" fill="#fde047" stroke={accent} strokeWidth="2" />
      <polygon points="73,40 79,28 84,42" fill="#fde047" stroke={accent} strokeWidth="2" />
      <path d="M 36 68 Q 38 42 66 40 L 82 20 Q 98 14 108 24 Q 114 34 102 44 L 88 48 Q 92 74 82 90 L 66 90 L 64 76 L 54 76 L 52 92 L 36 92 Z" fill={color} stroke={accent} strokeWidth="3" strokeLinejoin="round" />
      <path d="M 55 58 Q 68 58 74 82 L 56 83 Q 50 70 55 58 Z" fill={belly} />
      <path d="M 88 52 L 99 58 L 93 64" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="96" cy="28" r="5.5" fill="#fff" />
      <circle cx="98" cy="28" r="2.8" fill="#0f172a" />
      <path d="M 94 37 Q 102 40 107 36" fill="none" stroke="#0f172a" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function DinoDialogoBanner({
  pasos,
  onIrEstampas,
  audioActivo,
  modoVoz,
  onChangeModoVoz,
  onToggleAudio,
  dinoGrandeSrc,
  dinoChicoSrc,
}: {
  pasos: PasoDino[];
  onIrEstampas: () => void;
  audioActivo: boolean;
  modoVoz: 'auto' | 'solo-musica';
  onChangeModoVoz: (m: 'auto' | 'solo-musica') => void;
  onToggleAudio: () => void;
  dinoGrandeSrc?: string;
  dinoChicoSrc?: string;
}) {
  const [pasoIdx, setPasoIdx] = useState(0);
  const [hablando, setHablando] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const avanceTimerRef = useRef<number | null>(null);
  const sessionRef = useRef(0);

  const limpiarTimers = () => {
    if (avanceTimerRef.current) { window.clearTimeout(avanceTimerRef.current); avanceTimerRef.current = null; }
    if (audioElRef.current) { audioElRef.current.pause(); audioElRef.current = null; }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  };

  const reproducirPaso = (idx: number, sessionId: number) => {
    limpiarTimers();
    const lista = pasos.length > 0 ? pasos : PASOS_DINO_DEFAULT;
    const paso = lista[idx % lista.length];
    const programarSiguiente = (ms: number) => {
      avanceTimerRef.current = window.setTimeout(() => {
        if (sessionRef.current !== sessionId) return;
        setPasoIdx((prev) => (prev + 1) % lista.length);
      }, ms);
    };
    if (!audioActivo || modoVoz === 'solo-musica') { setHablando(false); programarSiguiente(3800); return; }
    if (paso.audioSrc?.trim()) {
      const el = new Audio(paso.audioSrc.trim());
      audioElRef.current = el;
      setHablando(true);
      el.onended = () => { if (sessionRef.current === sessionId) { setHablando(false); programarSiguiente(700); } };
      el.onerror = () => { if (sessionRef.current === sessionId) { setHablando(false); programarSiguiente(3800); } };
      el.play().catch(() => { if (sessionRef.current === sessionId) { setHablando(false); programarSiguiente(3800); } });
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices();
      const esVoices = voices.filter((v) => /es(-|_|$)/i.test(v.lang));
      const pool = esVoices.length > 0 ? esVoices : voices;
      const vozHombre = pool.find((v) => /jorge|diego|carlos|mateo|raul|enrique|male|man|masculine/i.test(v.name)) || pool[0];
      const vozChica = pool.find((v) => /lucia|sofia|camila|valentina|paulina|helena|sabina|mia|female|woman|girl/i.test(v.name)) || pool[Math.min(1, Math.max(0, pool.length - 1))];
      const utter = new SpeechSynthesisUtterance(paso.texto);
      utter.lang = 'es-AR';
      if (paso.voz === 'hombre') { if (vozHombre) utter.voice = vozHombre; utter.pitch = 0.92; utter.rate = 0.95; }
      else { if (vozChica) utter.voice = vozChica; utter.pitch = 1.18; utter.rate = 1.0; }
      utter.volume = 0.92;
      let terminado = false;
      const finalizar = (esperaExtra: number) => {
        if (terminado || sessionRef.current !== sessionId) return;
        terminado = true;
        if (avanceTimerRef.current) window.clearTimeout(avanceTimerRef.current);
        setHablando(false);
        programarSiguiente(esperaExtra);
      };
      utter.onstart = () => { if (sessionRef.current === sessionId) setHablando(true); };
      utter.onend = () => finalizar(750);
      utter.onerror = () => finalizar(2400);
      avanceTimerRef.current = window.setTimeout(() => finalizar(400), Math.max(4500, paso.texto.length * 85 + 2200));
      window.speechSynthesis.speak(utter);
      return;
    }
    programarSiguiente(3800);
  };

  useEffect(() => {
    sessionRef.current += 1;
    const sid = sessionRef.current;
    reproducirPaso(pasoIdx, sid);
    return () => { sessionRef.current += 1; limpiarTimers(); };
  }, [pasoIdx, audioActivo, modoVoz, pasos]);

  const lista = pasos.length > 0 ? pasos : PASOS_DINO_DEFAULT;
  const actual = lista[pasoIdx % lista.length];

  return (
    <div style={{ marginTop: 22, background: 'rgba(15, 23, 42, 0.36)', border: '1px solid rgba(255, 255, 255, 0.22)', borderRadius: 20, padding: '16px 18px', backdropFilter: 'blur(6px)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#cbd5e1' }}>
          {audioActivo ? (modoVoz === 'solo-musica' ? '🎵 Solo música suave' : hablando ? '🔊 Hablando...' : '🎵 Música suave activa') : '🔇 Sonido desactivado'}
        </span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {audioActivo && (
            <button type="button" onClick={() => onChangeModoVoz(modoVoz === 'auto' ? 'solo-musica' : 'auto')} style={{ padding: '5px 11px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.14)', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
              {modoVoz === 'auto' ? '🎵 Solo música' : '🗣️ Activar voz'}
            </button>
          )}
          <button type="button" onClick={onToggleAudio} style={{ padding: '5px 12px', borderRadius: 999, border: 'none', background: audioActivo ? '#22c55e' : 'rgba(255,255,255,0.18)', color: audioActivo ? '#052e16' : '#fff', fontSize: 11, fontWeight: 900, cursor: 'pointer' }}>
            {audioActivo ? '🔊 Silenciar' : '🔇 Activar sonido y música'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(86px, 118px) 1fr minmax(68px, 92px)', alignItems: 'center', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', animation: 'dinoFloat 2.8s ease-in-out infinite' }}>
          <DinoPersonaje src={dinoGrandeSrc} alt="Dino grande" size={102} color="#4ade80" belly="#fef08a" accent="#14532d" />
          <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: 0.6, color: '#bbf7d0', marginTop: -4 }}>DINO GRANDE</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ position: 'relative', background: '#ffffff', color: '#0f172a', borderRadius: 18, padding: '13px 18px', maxWidth: 560, width: '100%', boxShadow: '0 12px 26px rgba(2, 6, 23, 0.28)', border: actual.speaker === 'grande' ? '3px solid #4ade80' : '3px solid #38bdf8', animation: 'bubblePop 0.35s ease' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 900, color: actual.speaker === 'grande' ? '#15803d' : '#0369a1' }}>
                {actual.speaker === 'grande' ? '🦕 Dino grande' : '🦖 Dino chiquito'}
              </span>
              <div style={{ display: 'flex', gap: 5 }}>
                {lista.map((_, i) => (
                  <button key={i} type="button" aria-label={`Diálogo ${i + 1}`} onClick={() => setPasoIdx(i)} style={{ width: 8, height: 8, borderRadius: '50%', border: 'none', padding: 0, cursor: 'pointer', background: i === pasoIdx ? '#002b8e' : '#cbd5e1' }} />
                ))}
              </div>
            </div>
            <div style={{ fontSize: 'clamp(14px, 1.8vw, 17px)', fontWeight: 800, lineHeight: 1.35 }}>{actual.texto}</div>
          </div>

          <button type="button" onClick={onIrEstampas} style={{ padding: '9px 18px', borderRadius: 999, border: '2px solid #fde047', background: '#fde047', color: '#001f6b', fontWeight: 900, fontSize: 13, cursor: 'pointer', boxShadow: '0 6px 18px rgba(0, 0, 0, 0.25)' }}>
            Probar Armá tu remera →
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', animation: 'dinoFloatAlt 2.4s ease-in-out infinite' }}>
          <DinoPersonaje src={dinoChicoSrc} alt="Dino chiquito" size={66} flip color="#38bdf8" belly="#e0f2fe" accent="#0369a1" />
          <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: 0.4, color: '#bae6fd', marginTop: -2 }}>MINI DINO</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [seccion, setSeccion] = useState<SeccionPrincipal>('Tienda');
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria>('Todos');

  const [audioActivo, setAudioActivo] = useState(false);
  const [modoVoz, setModoVoz] = useState<'auto' | 'solo-musica'>('solo-musica');
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicTimerRef = useRef<number | null>(null);

  const [productos, setProductos] = useState<Producto[]>([]);
  const [estampas, setEstampas] = useState<Estampa[]>([]);
  const [subsecciones, setSubsecciones] = useState<SubseccionEstampa[]>(SUBSECCIONES_DEFAULT);
  const [variantes, setVariantes] = useState<VarianteRemera[]>(VARIANTES_DEFAULT);
  const [colores, setColores] = useState<ColorRemera[]>(COLORES_DEFAULT);
  const [fotosEstilos, setFotosEstilos] = useState<Record<string, string>>({});
  const [portada, setPortada] = useState<ConfigPortada>(() => {
    try {
      const saved = localStorage.getItem(PORTADA_LOCAL_KEY);
      if (!saved) return PORTADA_DEFAULT;
      return normalizarPortada(JSON.parse(saved));
    } catch { return PORTADA_DEFAULT; }
  });
  const [videoPortadaUrl, setVideoPortadaUrl] = useState('');
  const [guiaTallesUrl, setGuiaTallesUrl] = useState('');
  const [mailWebhookUrl, setMailWebhookUrl] = useState('');
  const [precioPorCm2, setPrecioPorCm2] = useState(6);
  const [pedidos, setPedidos] = useState<PedidoGuardado[]>([]);
  const [resenas, setResenas] = useState<ResenaCliente[]>([]);
  const [cargando, setCargando] = useState(true);

  const [productoModal, setProductoModal] = useState<Producto | null>(null);
  const [zoomProducto, setZoomProducto] = useState(1);
  const [, setPanProducto] = useState({ x: 0, y: 0 });
  const panDragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [descExpandidaIds, setDescExpandidaIds] = useState<Record<string, boolean>>({});

  const [grupoFiltro, setGrupoFiltro] = useState<GrupoEstampa>('Semitono');
  const [subseccionFiltro, setSubseccionFiltro] = useState<string>('Todas');

  const [resenaAutor, setResenaAutor] = useState('');
  const [resenaEstrellas, setResenaEstrellas] = useState(5);
  const [resenaTexto, setResenaTexto] = useState('');
  const [estadoResena, setEstadoResena] = useState('');

  // --- Estado multivista + multicapa del visor (conserva quitafondo y controles) ---
  const [vistaActiva, setVistaActiva] = useState<VistaRemera>('frente');
  const [capasPorVista, setCapasPorVista] = useState<Record<VistaRemera, CapaEstampa[]>>({
    frente: [],
    espalda: [],
    'manga-izq': [],
    'manga-der': [],
  });
  const [capaActivaPorVista, setCapaActivaPorVista] = useState<Record<VistaRemera, string>>({
    frente: '',
    espalda: '',
    'manga-izq': '',
    'manga-der': '',
  });
  const [toleranciaFondo, setToleranciaFondo] = useState(38);
  const [procesandoFondo, setProcesandoFondo] = useState(false);
  const [exportandoRemera, setExportandoRemera] = useState(false);
  const [estiloActivo, setEstiloActivo] = useState('Clásica');
  const [varianteId, setVarianteId] = useState(VARIANTES_DEFAULT[2].id);
  const [colorNombre, setColorNombre] = useState(COLORES_DEFAULT[0].nombre);
  const [clienteContacto, setClienteContacto] = useState('');
  const [notaPedido, setNotaPedido] = useState('');
  const [estadoPedido, setEstadoPedido] = useState('');
  const [verGuiaTalles, setVerGuiaTalles] = useState(false);

  const [zoomVisor, setZoomVisor] = useState(1);
  const [lupaActiva, setLupaActiva] = useState(false);
  const [lupaZoom, setLupaZoom] = useState(2.6);
  const [lupaPan, setLupaPan] = useState({ x: 0, y: 0 });
  const [lupaPos, setLupaPos] = useState({ x: 50, y: 50, visible: false });
  const lupaDragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const visorRef = useRef<HTMLDivElement | null>(null);
  const [visorBox, setVisorBox] = useState({ width: 440, height: 420 });

  const [arrastrarPortada, setArrastrarPortada] = useState(false);
  const dragRef = useRef<
    | { target: 'logo' | 'redes'; startX: number; startY: number; origX: number; origY: number }
    | { target: 'red-item'; redIdx: number; startX: number; startY: number; origX: number; origY: number }
    | null
  >(null);

  const [mostrarAdmin, setMostrarAdmin] = useState(() => typeof window !== 'undefined' && window.location.hash === '#admin');
  const [adminTab, setAdminTab] = useState<'estampas' | 'productos' | 'estilos' | 'portada' | 'pedidos'>('estampas');
  const [autenticado, setAutenticado] = useState(false);
  const [claveInput, setClaveInput] = useState('');
  const [errorClave, setErrorClave] = useState('');

  const [editProdId, setEditProdId] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<Exclude<Categoria, 'Todos'>>('Bebés');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [badge, setBadge] = useState('');
  const [badgeDescuento, setBadgeDescuento] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  const [estTitulo, setEstTitulo] = useState('');
  const [estGrupo, setEstGrupo] = useState<GrupoEstampa>('Semitono');
  const [estSubseccion, setEstSubseccion] = useState('Remera negra');
  const [estImagenUrl, setEstImagenUrl] = useState('');
  const [carpetaGrupoActiva, setCarpetaGrupoActiva] = useState<GrupoEstampa>('Semitono');
  const [grupoEditando, setGrupoEditando] = useState<GrupoEstampa | null>(null);
  const [grupoEditandoTexto, setGrupoEditandoTexto] = useState('');
  const [carpetaNombre, setCarpetaNombre] = useState('');
  const [carpetaRenombrarId, setCarpetaRenombrarId] = useState<string | null>(null);
  const [carpetaRenombrarTexto, setCarpetaRenombrarTexto] = useState('');
  const [seleccionEstampas, setSeleccionEstampas] = useState<string[]>([]);
  const [destinoLoteGrupo, setDestinoLoteGrupo] = useState<GrupoEstampa>('Semitono');
  const [destinoLoteCarpeta, setDestinoLoteCarpeta] = useState('Futbolistas');

  const [editVarId, setEditVarId] = useState<string | null>(null);
  const [varEstilo, setVarEstilo] = useState('Oversize');
  const [varTalle, setVarTalle] = useState('XL');
  const [varSilueta, setVarSilueta] = useState<SiluetaBase>('oversize');
  const [varAncho, setVarAncho] = useState('62');
  const [varLargo, setVarLargo] = useState('73');
  const [varPrecio, setVarPrecio] = useState('18000');

  const [colorNuevoNombre, setColorNuevoNombre] = useState('');
  const [colorNuevoHex, setColorNuevoHex] = useState('#f59e0b');
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeAdmin, setMensajeAdmin] = useState('');

  useEffect(() => {
    if (!audioActivo || mostrarAdmin) {
      if (musicTimerRef.current) { window.clearInterval(musicTimerRef.current); musicTimerRef.current = null; }
      if (audioCtxRef.current) { audioCtxRef.current.close().catch(() => {}); audioCtxRef.current = null; }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const acordes = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 349.23], [196.0, 246.94, 392.0]];
    let step = 0;
    const tocarAcorde = () => {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const freqs = acordes[step % acordes.length];
      step++;
      const now = ctx.currentTime;
      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.014, now + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 3.7);
      });
    };
    tocarAcorde();
    musicTimerRef.current = window.setInterval(tocarAcorde, 3800);
    return () => {
      if (musicTimerRef.current) { window.clearInterval(musicTimerRef.current); musicTimerRef.current = null; }
      ctx.close().catch(() => {});
      audioCtxRef.current = null;
    };
  }, [audioActivo, mostrarAdmin]);

  const etiquetasGrupos: Record<GrupoEstampa, string> = useMemo(
    () => ({ ...ETIQUETAS_GRUPOS_DEFAULT, ...(portada.etiquetasGrupos || {}) }),
    [portada.etiquetasGrupos]
  );
  const dialogosDino = useMemo(() => normalizarDialogosDino(portada.dialogosDino), [portada.dialogosDino]);

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const [rProd, rEst, rSub, rCfg, rPed, rRes] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/productos?select=*&order=created_at.desc`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/estampas?select=*&order=created_at.desc`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/subsecciones_estampas?select=*&order=created_at.asc`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default&select=*`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/pedidos?select=*&order=created_at.desc`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/resenas_malu?select=*&order=created_at.desc`, { headers: restHeaders }),
      ]);
      if (rProd.ok) setProductos(await rProd.json());
      if (rEst.ok) setEstampas(await rEst.json());
      if (rSub.ok) {
        const subs: SubseccionEstampa[] = await rSub.json();
        if (subs.length > 0) setSubsecciones(subs);
      }
      if (rCfg.ok) {
        const cfgs = await rCfg.json();
        if (cfgs?.[0]) {
          if (Array.isArray(cfgs[0].variantes_json) && cfgs[0].variantes_json.length > 0) {
            setVariantes(cfgs[0].variantes_json);
            setVarianteId(cfgs[0].variantes_json[0].id);
            setEstiloActivo(cfgs[0].variantes_json[0].estilo);
          }
          if (Array.isArray(cfgs[0].colores_json) && cfgs[0].colores_json.length > 0) {
            setColores(cfgs[0].colores_json);
            setColorNombre(cfgs[0].colores_json[0].nombre);
          }
          if (cfgs[0].fotos_estilos_json && typeof cfgs[0].fotos_estilos_json === 'object') setFotosEstilos(cfgs[0].fotos_estilos_json);
          if (cfgs[0].portada_json && typeof cfgs[0].portada_json === 'object') {
            const merged = normalizarPortada(cfgs[0].portada_json);
            setPortada(merged);
            localStorage.setItem(PORTADA_LOCAL_KEY, JSON.stringify(merged));
          }
          setVideoPortadaUrl(cfgs[0].video_portada_url || '');
          setGuiaTallesUrl(cfgs[0].guia_talles_url || '');
          setMailWebhookUrl(cfgs[0].mail_webhook_url || '');
        }
      }
      if (rPed.ok) setPedidos(await rPed.json());
      if (rRes.ok) setResenas(await rRes.json());
      else {
        const local = localStorage.getItem(RESENAS_LOCAL_KEY);
        if (local) setResenas(JSON.parse(local));
      }
    } finally { setCargando(false); }
  };

  useEffect(() => { cargarTodo(); }, []);

  useEffect(() => {
    const el = visorRef.current;
    if (!el) return;
    const update = () => setVisorBox({ width: el.clientWidth || 440, height: el.clientHeight || 420 });
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [seccion]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (lupaDragRef.current) {
        setLupaPan({
          x: Math.max(-140, Math.min(140, Math.round(lupaDragRef.current.origX + (e.clientX - lupaDragRef.current.startX)))),
          y: Math.max(-140, Math.min(140, Math.round(lupaDragRef.current.origY + (e.clientY - lupaDragRef.current.startY)))),
        });
        return;
      }
      if (panDragRef.current) {
        setPanProducto({
          x: Math.round(panDragRef.current.origX + (e.clientX - panDragRef.current.startX)),
          y: Math.round(panDragRef.current.origY + (e.clientY - panDragRef.current.startY)),
        });
        return;
      }
      if (!dragRef.current) return;
      const cur = dragRef.current;
      if (cur.target === 'red-item') {
        const dx = Math.max(-220, Math.min(220, cur.origX + (e.clientX - cur.startX)));
        const dy = Math.max(-140, Math.min(140, cur.origY + (e.clientY - cur.startY)));
        setPortada((prev) => ({ ...prev, redes: prev.redes.map((r, i) => (i === cur.redIdx ? { ...r, x: Math.round(dx), y: Math.round(dy) } : r)) }));
        return;
      }
      const dx = Math.max(-240, Math.min(240, cur.origX + (e.clientX - cur.startX)));
      const dy = Math.max(-90, Math.min(90, cur.origY + (e.clientY - cur.startY)));
      setPortada((prev) => (cur.target === 'logo' ? { ...prev, logoX: Math.round(dx), logoY: Math.round(dy) } : { ...prev, redesX: Math.round(dx), redesY: Math.round(dy) }));
    };
    const onUp = () => { dragRef.current = null; panDragRef.current = null; lupaDragRef.current = null; };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
  }, []);

  const estilosDisponibles = useMemo(() => Array.from(new Set(variantes.map((v) => v.estilo))), [variantes]);
  const variantesDelEstilo = useMemo(() => variantes.filter((v) => v.estilo === estiloActivo), [variantes, estiloActivo]);
  const varianteActual = useMemo(() => variantes.find((v) => v.id === varianteId) || variantesDelEstilo[0] || variantes[0] || VARIANTES_DEFAULT[0], [variantes, variantesDelEstilo, varianteId]);
  const colorActual = useMemo(() => colores.find((c) => c.nombre === colorNombre) || colores[0] || COLORES_DEFAULT[0], [colores, colorNombre]);
  const subseccionesDelGrupo = useMemo(() => subsecciones.filter((s) => s.grupo === grupoFiltro), [subsecciones, grupoFiltro]);
  const estampasFiltradas = useMemo(() => estampas.filter((e) => e.tipo === grupoFiltro && (subseccionFiltro === 'Todas' || e.subseccion === subseccionFiltro)), [estampas, grupoFiltro, subseccionFiltro]);

  const capasVistaActual = capasPorVista[vistaActiva] || [];
  const capaActiva = useMemo(
    () => capasVistaActual.find((c) => c.id === capaActivaPorVista[vistaActiva]) || capasVistaActual[capasVistaActual.length - 1] || null,
    [capasVistaActual, capaActivaPorVista, vistaActiva]
  );

  const promedioEstrellas = useMemo(() => {
    if (!resenas.length) return '5.0';
    return (resenas.reduce((a, r) => a + (Number(r.estrellas) || 5), 0) / resenas.length).toFixed(1);
  }, [resenas]);

  const torsoAnchoCm = Math.max(25, varianteActual.ancho_cm);
  const torsoLargoCm = Math.max(30, varianteActual.largo_cm);
  const esManga = vistaActiva === 'manga-izq' || vistaActiva === 'manga-der';
  const maxAnchoEstampaCm = esManga ? 16 : Math.max(14, torsoAnchoCm - 2);
  const maxAltoEstampaCm = esManga ? 16 : Math.max(16, torsoLargoCm - 6);

  const agregarCapaEnVista = async (vista: VistaRemera, titulo: string, imagenUrlSrc: string) => {
    if (!imagenUrlSrc) return;
    let ratio = 1;
    const img = await cargarImagenCanvas(imagenUrlSrc);
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      ratio = img.naturalHeight / img.naturalWidth;
    }
    const anchoInit = Math.min(maxAnchoEstampaCm, esManga ? 11 : 28);
    const altoInit = Math.min(maxAltoEstampaCm, Math.max(6, Number((anchoInit * ratio).toFixed(1))));
    const nueva: CapaEstampa = {
      id: `capa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      titulo,
      imagenUrl: imagenUrlSrc,
      anchoCm: anchoInit,
      altoCm: altoInit,
      posX: 0,
      posY: esManga ? 0 : -4,
      bloquearProporcion: true,
      ratioImg: ratio,
    };
    setCapasPorVista((prev) => ({
      ...prev,
      [vista]: [...(prev[vista] || []), nueva],
    }));
    setCapaActivaPorVista((prev) => ({ ...prev, [vista]: nueva.id }));
  };

  const actualizarCapaActiva = (patch: Partial<CapaEstampa>) => {
    if (!capaActiva) return;
    setCapasPorVista((prev) => ({
      ...prev,
      [vistaActiva]: (prev[vistaActiva] || []).map((c) => (c.id === capaActiva.id ? { ...c, ...patch } : c)),
    }));
  };

  const moverCapaOrden = (capaId: string, dir: -1 | 1) => {
    setCapasPorVista((prev) => {
      const lista = [...(prev[vistaActiva] || [])];
      const idx = lista.findIndex((c) => c.id === capaId);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= lista.length) return prev;
      const [item] = lista.splice(idx, 1);
      lista.splice(nextIdx, 0, item);
      return { ...prev, [vistaActiva]: lista };
    });
  };

  const eliminarCapa = (capaId: string) => {
    setCapasPorVista((prev) => {
      const rest = (prev[vistaActiva] || []).filter((c) => c.id !== capaId);
      setCapaActivaPorVista((cur) => ({ ...cur, [vistaActiva]: rest[rest.length - 1]?.id || '' }));
      return { ...prev, [vistaActiva]: rest };
    });
  };

  const aplicarQuitafondoCapaActiva = async () => {
    if (!capaActiva?.imagenUrl) return;
    setProcesandoFondo(true);
    try {
      const limpia = await quitarFondoImagen(capaActiva.imagenUrl, toleranciaFondo);
      actualizarCapaActiva({ imagenUrl: limpia });
    } finally {
      setProcesandoFondo(false);
    }
  };

  const factorMangaTotal = varianteActual.silueta === 'oversize' ? 1.66 : 1.54;
  const pxPorCm = Math.max(1.5, Math.min(Math.max(240, visorBox.width - 32) / (torsoAnchoCm * factorMangaTotal), Math.max(300, visorBox.height - 68) / torsoLargoCm));
  const torsoAnchoPx = Math.round(torsoAnchoCm * pxPorCm);
  const remeraAnchoPx = esManga ? Math.min(300, Math.max(210, visorBox.width - 80)) : Math.round(torsoAnchoPx * factorMangaTotal);
  const remeraLargoPx = esManga ? 250 : Math.round(torsoLargoCm * pxPorCm);

  const totalCapas = useMemo(
    () => Object.values(capasPorVista).reduce((acc, arr) => acc + arr.length, 0),
    [capasPorVista]
  );

  const areaTotalCm2 = useMemo(() => {
    let sum = 0;
    for (const vista of Object.keys(capasPorVista) as VistaRemera[]) {
      for (const c of capasPorVista[vista] || []) {
        sum += Math.max(1, c.anchoCm) * Math.max(1, c.altoCm);
      }
    }
    return sum;
  }, [capasPorVista]);

  const precioTotal = (Number(varianteActual.precio_remera) || 0) + Math.round((areaTotalCm2 * precioPorCm2) / 500) * 500;
  const medidaResumen = capaActiva
    ? `${capaActiva.anchoCm.toFixed(1)} × ${capaActiva.altoCm.toFixed(1)} cm`
    : `${totalCapas} capas`;
  const fotoEstiloActual = vistaActiva === 'frente' ? fotosEstilos[varianteActual.estilo] || '' : '';

  const renderizarVistaEnCanvas = async (vista: VistaRemera, anchoCanvas = 640, altoCanvas = 640): Promise<string> => {
    const canvas = document.createElement('canvas');
    canvas.width = anchoCanvas;
    canvas.height = altoCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, anchoCanvas, altoCanvas);

    // Silueta base
    const esMangaCanvas = vista === 'manga-izq' || vista === 'manga-der';
    const isLight = colorActual.hex.toLowerCase() === '#f8fafc' || colorActual.hex.toLowerCase() === '#ffffff';
    ctx.fillStyle = colorActual.hex;
    ctx.strokeStyle = isLight ? '#64748b' : '#0f172a';
    ctx.lineWidth = 6;

    if (esMangaCanvas) {
      ctx.beginPath();
      ctx.roundRect(90, 90, anchoCanvas - 180, altoCanvas - 180, 28);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(130, 55, anchoCanvas - 260, altoCanvas - 90, 36);
      ctx.fill();
      ctx.stroke();
    }

    const capas = capasPorVista[vista] || [];
    for (const capa of capas) {
      const img = await cargarImagenCanvas(capa.imagenUrl);
      if (!img) continue;
      const escala = esMangaCanvas ? 14 : 11;
      const w = Math.min(anchoCanvas * 0.72, Math.max(60, capa.anchoCm * escala));
      const h = Math.min(altoCanvas * 0.72, Math.max(60, capa.altoCm * escala));
      const dx = (capa.posX / 25) * (anchoCanvas * 0.16);
      const dy = (capa.posY / 25) * (altoCanvas * 0.14);
      const x = anchoCanvas / 2 - w / 2 + dx;
      const y = altoCanvas / 2 - h / 2 + dy;
      ctx.drawImage(img, x, y, w, h);
    }

    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.fillRect(16, altoCanvas - 46, 260, 30);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${vista.toUpperCase()} · ${capas.length} capa(s)`, 28, altoCanvas - 25);

    return canvas.toDataURL('image/png');
  };

  const descargarRemeraCompleta = async () => {
    setExportandoRemera(true);
    try {
      const vistasData: { vista: VistaRemera; label: string; dataUrl: string }[] = [];
      for (const v of VISTAS_REMERA) {
        const dataUrl = await renderizarVistaEnCanvas(v.id, 640, 640);
        vistasData.push({ vista: v.id, label: v.label, dataUrl });
      }

      // Collage 2x2 completo
      const collage = document.createElement('canvas');
      collage.width = 1320;
      collage.height = 1360;
      const ctx = collage.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, collage.width, collage.height);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 28px system-ui, sans-serif';
        ctx.fillText(`MA LU · ${varianteActual.estilo} ${varianteActual.talle} · ${colorActual.nombre} · ${formatoARS(precioTotal)}`, 28, 46);

        const coords = [
          [20, 70],
          [670, 70],
          [20, 715],
          [670, 715],
        ];
        for (let i = 0; i < vistasData.length; i++) {
          const img = await cargarImagenCanvas(vistasData[i].dataUrl);
          if (img) ctx.drawImage(img, coords[i][0], coords[i][1], 630, 630);
        }

        const link = document.createElement('a');
        link.download = `malu-remera-completa-${limpiarClave(varianteActual.estilo)}-${limpiarClave(varianteActual.talle)}.png`;
        link.href = collage.toDataURL('image/png');
        link.click();
      }
      setEstadoPedido('Remera completa descargada en PNG (4 vistas).');
    } finally {
      setExportandoRemera(false);
    }
  };

  const productosVisibles = productos.length > 0 ? productos : PRODUCTOS_DEMO;
  const productosFiltrados = useMemo(() => (categoriaActiva === 'Todos' ? productosVisibles : productosVisibles.filter((p) => p.categoria === categoriaActiva)), [categoriaActiva, productosVisibles]);

  const colorPortadaInicio = portada.colorPortadaInicio || '#002b8e';
  const colorPortadaFin = portada.colorPortadaFin || '#001f6b';
  const colorFondoPagina = portada.colorFondoPagina || '#f1f5f9';
  const colorTextoPagina = portada.colorTextoPagina || '#0f172a';
  const colorAcento = portada.colorAcento || '#002b8e';
  const logoActualSrc = portada.logoSrc || LOGO_SRC;
  const logoFormaActual: FormaLogo = portada.logoForma || 'circulo';
  const redesLayout: LayoutRedes = portada.redesLayout || 'columna';
  const redesGap = portada.redesGap ?? 10;

  const abrirModalProducto = (prod: Producto) => { setProductoModal(prod); setZoomProducto(1); setPanProducto({ x: 0, y: 0 }); };

  const subirArchivoBucket = async (file: File, prefijo: string): Promise<string | null> => {
    setSubiendoFoto(true); setMensajeAdmin('Subiendo archivo...');
    try {
      const ext = file.name.split('.').pop() || 'png';
      const fileName = `${limpiarClave(prefijo) || 'archivo'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${limpiarClave(ext) || 'png'}`;
      const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${fileName}`, {
        method: 'POST',
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': file.type || 'application/octet-stream', 'x-upsert': 'true' },
        body: file,
      });
      if (!res.ok) throw new Error(resumirErrorHttp(res.status, await res.text()));
      setMensajeAdmin('Archivo subido.');
      return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`;
    } catch (e: any) {
      setMensajeAdmin(`Error al subir: ${e?.message || 'revisá el bucket'}`);
      return null;
    } finally { setSubiendoFoto(false); }
  };

  const guardarPortadaCompleta = async (e?: React.FormEvent, portadaOverride?: ConfigPortada) => {
    e?.preventDefault();
    const portadaGuardar = normalizarPortada(portadaOverride || portada);
    setGuardando(true);
    try {
      localStorage.setItem(PORTADA_LOCAL_KEY, JSON.stringify(portadaGuardar));
      const payload = { id: 'default', portada_json: portadaGuardar, video_portada_url: videoPortadaUrl.trim(), guia_talles_url: guiaTallesUrl.trim(), mail_webhook_url: mailWebhookUrl.trim() };
      const res = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, { method: 'PATCH', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify(payload) });
      const raw = await res.text();
      let updatedRows: unknown[] = [];
      try { updatedRows = raw ? JSON.parse(raw) : []; } catch { updatedRows = []; }
      if (!res.ok) { setMensajeAdmin(`Error DB (${res.status}): ${resumirErrorHttp(res.status, raw)}`); return; }
      if (!Array.isArray(updatedRows) || updatedRows.length === 0) {
        const ins = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas`, { method: 'POST', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify(payload) });
        if (!ins.ok) { setMensajeAdmin(`No se actualizó fila default (RLS/POST ${ins.status}): ${resumirErrorHttp(ins.status, await ins.text())}`); return; }
      }
      setMensajeAdmin('Configuración guardada en Supabase.');
      await cargarTodo();
    } finally { setGuardando(false); }
  };

  const guardarEtiquetaGrupoPrincipal = async (grupo: GrupoEstampa, nuevoNombre: string) => {
    const limpio = nuevoNombre.trim();
    if (!limpio) return;
    const nextPortada: ConfigPortada = { ...portada, etiquetasGrupos: { ...ETIQUETAS_GRUPOS_DEFAULT, ...(portada.etiquetasGrupos || {}), [grupo]: limpio } };
    setPortada(nextPortada);
    setGrupoEditando(null);
    await guardarPortadaCompleta(undefined, nextPortada);
  };

  const moverRedOrden = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= portada.redes.length) return;
    const copy = [...portada.redes];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    setPortada({ ...portada, redes: copy });
  };

  const guardarVariantes = async (lista: VarianteRemera[]) => { setVariantes(lista); await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, { method: 'PATCH', headers: restHeaders, body: JSON.stringify({ variantes_json: lista }) }); setMensajeAdmin('Estilos y talles guardados.'); };
  const guardarColores = async (lista: ColorRemera[]) => { setColores(lista); await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, { method: 'PATCH', headers: restHeaders, body: JSON.stringify({ colores_json: lista }) }); setMensajeAdmin('Colores guardados.'); };
  const guardarFotosEstilos = async (mapa: Record<string, string>) => { setFotosEstilos(mapa); await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, { method: 'PATCH', headers: restHeaders, body: JSON.stringify({ fotos_estilos_json: mapa }) }); setMensajeAdmin('Foto de remera guardada.'); };

  const guardarOAgregarVariante = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevoEstilo = varEstilo.trim(), nuevoTalle = varTalle.trim();
    if (!nuevoEstilo || !nuevoTalle) return;
    if (editVarId) {
      const previa = variantes.find((v) => v.id === editVarId);
      await guardarVariantes(variantes.map((v) => (v.id === editVarId ? { ...v, estilo: nuevoEstilo, talle: nuevoTalle, silueta: varSilueta, ancho_cm: Number(varAncho) || 54, largo_cm: Number(varLargo) || 72, precio_remera: Number(varPrecio) || 0 } : v)));
      if (previa && previa.estilo !== nuevoEstilo && fotosEstilos[previa.estilo] && !fotosEstilos[nuevoEstilo]) {
        const next = { ...fotosEstilos, [nuevoEstilo]: fotosEstilos[previa.estilo] };
        delete next[previa.estilo];
        await guardarFotosEstilos(next);
      }
      setEditVarId(null); setVarTalle(''); return;
    }
    setVarTalle('');
    await guardarVariantes([...variantes, { id: `var-${Date.now()}`, estilo: nuevoEstilo, talle: nuevoTalle, silueta: varSilueta, ancho_cm: Number(varAncho) || 54, largo_cm: Number(varLargo) || 72, precio_remera: Number(varPrecio) || 0 }]);
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setGuardando(true);
    const badgeCombinado = badgeDescuento.trim() ? `${badge.trim() || 'Promo'} | ${badgeDescuento.trim()}` : badge.trim();
    const payload = { nombre: nombre.trim(), categoria, descripcion: descripcion.trim(), precio: precio.trim(), badge: badgeCombinado, imagen_url: imagenUrl.trim() };
    const res = await fetch(editProdId ? `${SUPABASE_URL}/rest/v1/productos?id=eq.${encodeURIComponent(editProdId)}` : `${SUPABASE_URL}/rest/v1/productos`, {
      method: editProdId ? 'PATCH' : 'POST',
      headers: { ...restHeaders, Prefer: 'return=representation' },
      body: JSON.stringify(payload),
    });
    setGuardando(false);
    if (res.ok) { setEditProdId(null); setNombre(''); setDescripcion(''); setPrecio(''); setBadge(''); setBadgeDescuento(''); setImagenUrl(''); setMensajeAdmin('Producto guardado.'); await cargarTodo(); }
  };

  const guardarEstampa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estTitulo.trim()) return;
    setGuardando(true);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/estampas`, { method: 'POST', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify({ titulo: estTitulo.trim(), tipo: estGrupo, subseccion: estSubseccion, precio_base: 0, imagen_url: estImagenUrl.trim() }) });
    setGuardando(false);
    if (res.ok) { setEstTitulo(''); setEstImagenUrl(''); setMensajeAdmin('Estampa guardada.'); await cargarTodo(); }
  };

  const crearCarpeta = async (e: React.FormEvent) => {
    e.preventDefault();
    const limpio = carpetaNombre.trim();
    if (!limpio) return;
    setGuardando(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/subsecciones_estampas`, { method: 'POST', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify({ grupo: carpetaGrupoActiva, nombre: limpio }) });
      if (!res.ok) { setMensajeAdmin(`Error al crear subcarpeta (${res.status}): ${resumirErrorHttp(res.status, await res.text())}`); return; }
      setCarpetaNombre(''); setEstGrupo(carpetaGrupoActiva); setEstSubseccion(limpio);
      setMensajeAdmin(`Subcarpeta "${limpio}" creada en ${etiquetasGrupos[carpetaGrupoActiva]}.`);
      await cargarTodo();
    } finally { setGuardando(false); }
  };

  const renombrarCarpeta = async (sub: SubseccionEstampa, nuevoNombre: string) => {
    const limpio = nuevoNombre.trim();
    if (!limpio || limpio === sub.nombre) return;
    setGuardando(true);
    try {
      const rSub = await fetch(`${SUPABASE_URL}/rest/v1/subsecciones_estampas?id=eq.${encodeURIComponent(sub.id)}`, { method: 'PATCH', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify({ nombre: limpio }) });
      if (!rSub.ok) { setMensajeAdmin(`Error al renombrar subcarpeta (${rSub.status}): ${resumirErrorHttp(rSub.status, await rSub.text())}`); return; }
      await fetch(`${SUPABASE_URL}/rest/v1/estampas?tipo=eq.${encodeURIComponent(sub.grupo)}&subseccion=eq.${encodeURIComponent(sub.nombre)}`, { method: 'PATCH', headers: restHeaders, body: JSON.stringify({ subseccion: limpio }) });
      setCarpetaRenombrarId(null); setMensajeAdmin('Subcarpeta renombrada.'); await cargarTodo();
    } finally { setGuardando(false); }
  };

  const moverEstampaRequest = async (id: string, tipo: GrupoEstampa, subseccion: string): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/estampas?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify({ tipo, subseccion }) });
    const raw = await res.text();
    if (!res.ok) return { ok: false, error: resumirErrorHttp(res.status, raw) };
    let rows: unknown[] = [];
    try { rows = raw ? JSON.parse(raw) : []; } catch { rows = []; }
    if (!Array.isArray(rows) || rows.length === 0) return { ok: false, error: 'No se actualizó ninguna fila (revisá RLS/UPDATE en public.estampas).' };
    return { ok: true };
  };

  const moverEstampa = async (id: string, tipo: GrupoEstampa, subseccion: string) => {
    setGuardando(true);
    try {
      const res = await moverEstampaRequest(id, tipo, subseccion);
      if (!res.ok) { setMensajeAdmin(`No se pudo mover: ${res.error}`); return; }
      setEstampas((prev) => prev.map((e) => (e.id === id ? { ...e, tipo, subseccion } : e)));
      setMensajeAdmin(`Movida a ${etiquetasGrupos[tipo]} / ${subseccion}.`); await cargarTodo();
    } finally { setGuardando(false); }
  };

  const copiarEstampaRequest = async (est: Estampa, tipo: GrupoEstampa, subseccion: string): Promise<{ ok: boolean; error?: string }> => {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/estampas`, { method: 'POST', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify({ titulo: est.titulo, tipo, subseccion, precio_base: est.precio_base || 0, imagen_url: est.imagen_url }) });
    if (!res.ok) return { ok: false, error: resumirErrorHttp(res.status, await res.text()) };
    return { ok: true };
  };

  const copiarEstampa = async (est: Estampa, tipo: GrupoEstampa, subseccion: string) => {
    setGuardando(true);
    try {
      const res = await copiarEstampaRequest(est, tipo, subseccion);
      if (!res.ok) { setMensajeAdmin(`No se pudo copiar: ${res.error}`); return; }
      setMensajeAdmin(`Copiada a ${etiquetasGrupos[tipo]} / ${subseccion}.`); await cargarTodo();
    } finally { setGuardando(false); }
  };

  const aplicarLote = async (modo: 'mover' | 'copiar') => {
    const elegidas = estampas.filter((e) => seleccionEstampas.includes(e.id));
    if (!elegidas.length) return;
    setGuardando(true);
    try {
      const results = await Promise.all(elegidas.map((e) => (modo === 'mover' ? moverEstampaRequest(e.id, destinoLoteGrupo, destinoLoteCarpeta) : copiarEstampaRequest(e, destinoLoteGrupo, destinoLoteCarpeta))));
      const fallos = results.filter((r) => !r.ok);
      if (fallos.length > 0) setMensajeAdmin(`Se completaron ${results.length - fallos.length}/${results.length}. Error: ${fallos[0].error}`);
      else setMensajeAdmin(`${elegidas.length} estampas ${modo === 'mover' ? 'movidas' : 'copiadas'} a ${etiquetasGrupos[destinoLoteGrupo]} / ${destinoLoteCarpeta}.`);
      setSeleccionEstampas([]); await cargarTodo();
    } finally { setGuardando(false); }
  };

  const borrarRegistro = async (tabla: string, id: string) => {
    if (!window.confirm('¿Borrar este registro?')) return;
    if (tabla === 'resenas_malu') {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/resenas_malu?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: restHeaders });
      if (!res.ok) { const next = resenas.filter((r) => r.id !== id); setResenas(next); localStorage.setItem(RESENAS_LOCAL_KEY, JSON.stringify(next)); return; }
    } else await fetch(`${SUPABASE_URL}/rest/v1/${tabla}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: restHeaders });
    setMensajeAdmin('Registro borrado.'); await cargarTodo();
  };

  const enviarResena = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resenaAutor.trim() || !resenaTexto.trim()) return;
    const nueva: ResenaCliente = { id: `rev-${Date.now()}`, autor: resenaAutor.trim(), estrellas: resenaEstrellas, comentario: resenaTexto.trim(), created_at: new Date().toISOString() };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/resenas_malu`, { method: 'POST', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify({ autor: nueva.autor, estrellas: nueva.estrellas, comentario: nueva.comentario }) });
    if (res.ok) await cargarTodo();
    else { const next = [nueva, ...resenas]; setResenas(next); localStorage.setItem(RESENAS_LOCAL_KEY, JSON.stringify(next)); }
    setResenaAutor(''); setResenaTexto(''); setResenaEstrellas(5); setEstadoResena('¡Gracias por tu calificación!');
  };

  const resumenVistasTexto = () =>
    VISTAS_REMERA.map((v) => {
      const capas = capasPorVista[v.id] || [];
      if (!capas.length) return `  - ${v.label}: sin estampa`;
      const detalle = capas.map((c) => `${c.titulo} (${c.anchoCm.toFixed(1)}×${c.altoCm.toFixed(1)}cm @ X:${c.posX}%,Y:${c.posY}%)`).join(', ');
      return `  - ${v.label}: ${detalle}`;
    }).join('\n');

  const textoResumenPedido = () =>
    [
      'Hola MA LU! Pedido confirmado (remera completa):',
      `• Estilo / Talle: ${varianteActual.estilo} ${varianteActual.talle} (torso ${varianteActual.ancho_cm}×${varianteActual.largo_cm} cm)`,
      `• Color remera: ${colorActual.nombre}`,
      `• Total capas: ${totalCapas}`,
      resumenVistasTexto(),
      `• Total final: ${formatoARS(precioTotal)}`,
      clienteContacto.trim() ? `• Contacto: ${clienteContacto.trim()}` : '',
      notaPedido.trim() ? `• Nota: ${notaPedido.trim()}` : '',
    ].filter(Boolean).join('\n');

  const confirmarEnWebYMail = async () => {
    setEstadoPedido('Guardando pedido...');
    const tituloResumen = totalCapas > 0 ? `Remera completa (${totalCapas} capas)` : 'Remera sin estampa';
    const payload = {
      estampa_titulo: tituloResumen,
      grupo: grupoFiltro,
      subseccion: subseccionFiltro,
      color_remera: colorActual.nombre,
      talle: `${varianteActual.estilo} ${varianteActual.talle} (${varianteActual.ancho_cm}×${varianteActual.largo_cm} cm)`,
      medida_label: `${areaTotalCm2.toFixed(0)} cm²`,
      encuadre_json: { capasPorVista },
      precio_total: precioTotal,
      cliente_contacto: clienteContacto.trim(),
      nota: notaPedido.trim(),
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/pedidos`, { method: 'POST', headers: restHeaders, body: JSON.stringify(payload) });
    if (!res.ok) { setEstadoPedido('No se pudo guardar el pedido.'); return; }
    if (mailWebhookUrl.trim()) {
      try { await fetch(mailWebhookUrl.trim(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, resumen: textoResumenPedido() }) }); } catch {}
    }
    setEstadoPedido('Pedido completo guardado en la web. Podés descargar el PNG o enviarlo por WhatsApp.');
    await cargarTodo();
  };

  const renderRedesPortada = (interactiveAdmin: boolean) => {
    const containerStyle: React.CSSProperties =
      redesLayout === 'fila'
        ? { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: portada.alineacion === 'left' ? 'flex-start' : portada.alineacion === 'right' ? 'flex-end' : 'center', gap: redesGap, transform: `translate(${portada.redesX}px, ${portada.redesY}px)`, cursor: interactiveAdmin && arrastrarPortada ? 'grab' : 'default', padding: interactiveAdmin && arrastrarPortada ? 6 : 0, border: interactiveAdmin && arrastrarPortada ? '2px dashed #fde047' : 'none', borderRadius: 12 }
        : { display: 'flex', flexDirection: 'column', alignItems: portada.alineacion === 'left' ? 'flex-start' : portada.alineacion === 'right' ? 'flex-end' : 'center', gap: redesGap, transform: `translate(${portada.redesX}px, ${portada.redesY}px)`, cursor: interactiveAdmin && arrastrarPortada ? 'grab' : 'default', padding: interactiveAdmin && arrastrarPortada ? 6 : 0, border: interactiveAdmin && arrastrarPortada ? '2px dashed #fde047' : 'none', borderRadius: 12 };

    return (
      <div
        style={containerStyle}
        onPointerDown={(e) => {
          if (!interactiveAdmin || !arrastrarPortada || redesLayout === 'libre') return;
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = { target: 'redes', startX: e.clientX, startY: e.clientY, origX: portada.redesX, origY: portada.redesY };
        }}
      >
        {portada.redes.map((red, idx) => {
          const sz = red.size || 42;
          const rx = red.x || 0;
          const ry = red.y || 0;
          const itemStyle: React.CSSProperties = {
            ...socialLink,
            transform: `translate(${rx}px, ${ry}px)`,
            cursor: interactiveAdmin && arrastrarPortada && redesLayout === 'libre' ? 'grab' : 'pointer',
            outline: interactiveAdmin && arrastrarPortada && redesLayout === 'libre' ? '2px dashed #fde047' : 'none',
            borderRadius: 12,
            padding: interactiveAdmin && arrastrarPortada && redesLayout === 'libre' ? '2px 6px' : 0,
          };
          const content = (
            <>
              <span style={{ ...circleIcon, width: sz, height: sz, background: red.colorHex }}>
                {esUrlImagen(red.icono) ? <img src={red.icono} alt={red.label} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : red.icono}
              </span>
              <span>{red.label}</span>
            </>
          );
          if (interactiveAdmin) {
            return (
              <span
                key={red.id}
                style={itemStyle}
                onPointerDown={(e) => {
                  if (!arrastrarPortada || redesLayout !== 'libre') return;
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  dragRef.current = { target: 'red-item', redIdx: idx, startX: e.clientX, startY: e.clientY, origX: rx, origY: ry };
                }}
              >
                {content}
              </span>
            );
          }
          return <a key={red.id} href={red.url} target="_blank" rel="noreferrer" style={itemStyle}>{content}</a>;
        })}
      </div>
    );
  };

  if (mostrarAdmin) {
    return (
      <div style={{ fontFamily: 'system-ui, sans-serif', background: '#0f172a', color: '#f8fafc', minHeight: '100vh', padding: 20 }}>
        <div style={{ maxWidth: 1040, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h1 style={{ margin: 0, fontSize: 22 }}>Panel Admin · MA LU</h1>
            <button type="button" onClick={() => setMostrarAdmin(false)} style={btnSecundario}>Volver a la web</button>
          </div>

          {!autenticado ? (
            <form onSubmit={(e) => { e.preventDefault(); if (claveInput === ADMIN_PASS) { setAutenticado(true); setErrorClave(''); } else setErrorClave('Clave incorrecta'); }} style={{ maxWidth: 360, margin: '40px auto', background: '#1e293b', padding: 22, borderRadius: 14 }}>
              <input type="password" value={claveInput} onChange={(e) => setClaveInput(e.target.value)} placeholder="Clave admin" style={{ ...inputDark, marginBottom: 10 }} />
              {errorClave && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 10 }}>{errorClave}</div>}
              <button type="submit" style={btnVerde}>Entrar</button>
            </form>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                {([['estampas', `Carpetas y Estampas (${estampas.length})`], ['productos', `Productos (${productos.length})`], ['estilos', 'Estilos, Talles y Colores'], ['portada', 'Portada, Redes y Reseñas'], ['pedidos', `Pedidos (${pedidos.length})`]] as const).map(([k, lbl]) => (
                  <button key={k} type="button" onClick={() => { setAdminTab(k); setMensajeAdmin(''); }} style={{ padding: '9px 14px', borderRadius: 10, border: 'none', background: adminTab === k ? '#2563eb' : '#1e293b', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{lbl}</button>
                ))}
              </div>
              {mensajeAdmin && <div style={{ marginBottom: 12, color: '#fde047', fontWeight: 700 }}>{(subiendoFoto || guardando) ? '⏳ ' : ''}{mensajeAdmin}</div>}

              {adminTab === 'portada' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, background: '#1e293b', padding: 14, borderRadius: 14 }}>
                    <strong style={{ fontSize: 14 }}>Arrastrar logo y redes directo sobre la portada ({redesLayout === 'libre' ? 'cada ícono por separado' : 'bloque'}):</strong>
                    <button type="button" onClick={() => setArrastrarPortada((v) => !v)} style={{ padding: '7px 14px', borderRadius: 9, border: 'none', background: arrastrarPortada ? '#22c55e' : '#2563eb', color: arrastrarPortada ? '#052e16' : '#fff', fontWeight: 900, cursor: 'pointer' }}>
                      {arrastrarPortada ? 'Modo arrastrar: ON' : 'Activar arrastrar'}
                    </button>
                  </div>

                  <header style={{ background: `linear-gradient(135deg, ${colorPortadaInicio} 0%, ${colorPortadaFin} 100%)`, color: '#fff', padding: '24px 16px', borderRadius: 14, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: portada.alineacion === 'left' ? 'flex-start' : portada.alineacion === 'right' ? 'flex-end' : 'center', textAlign: portada.alineacion }}>
                      <img src={logoActualSrc} alt="Logo" onPointerDown={(e) => { if (!arrastrarPortada) return; e.currentTarget.setPointerCapture(e.pointerId); dragRef.current = { target: 'logo', startX: e.clientX, startY: e.clientY, origX: portada.logoX, origY: portada.logoY }; }} style={{ ...logoFormaStyle(logoFormaActual, '120px'), transform: `translate(${portada.logoX}px, ${portada.logoY}px)`, cursor: arrastrarPortada ? 'grab' : 'default', border: arrastrarPortada ? '2px dashed #fde047' : 'none' }} />
                      <div style={{ fontWeight: 900, fontSize: 20, marginTop: 8 }}>{portada.titulo}</div>
                      <div style={{ marginTop: 10 }}>{renderRedesPortada(true)}</div>
                    </div>
                  </header>

                  <form onSubmit={guardarPortadaCompleta} style={{ display: 'grid', gap: 16 }}>
                    <div style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 12 }}>
                      <h2 style={{ margin: 0, fontSize: 17 }}>Colores de portada, página y logo principal</h2>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, fontSize: 12 }}>
                        <label>Portada inicio<input type="color" value={colorPortadaInicio} onChange={(e) => setPortada({ ...portada, colorPortadaInicio: e.target.value })} style={{ width: '100%', height: 38, border: 'none', background: 'transparent' }} /></label>
                        <label>Portada fin<input type="color" value={colorPortadaFin} onChange={(e) => setPortada({ ...portada, colorPortadaFin: e.target.value })} style={{ width: '100%', height: 38, border: 'none', background: 'transparent' }} /></label>
                        <label>Fondo página<input type="color" value={colorFondoPagina} onChange={(e) => setPortada({ ...portada, colorFondoPagina: e.target.value })} style={{ width: '100%', height: 38, border: 'none', background: 'transparent' }} /></label>
                        <label>Texto página<input type="color" value={colorTextoPagina} onChange={(e) => setPortada({ ...portada, colorTextoPagina: e.target.value })} style={{ width: '100%', height: 38, border: 'none', background: 'transparent' }} /></label>
                        <label>Color acento<input type="color" value={colorAcento} onChange={(e) => setPortada({ ...portada, colorAcento: e.target.value })} style={{ width: '100%', height: 38, border: 'none', background: 'transparent' }} /></label>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: 12, fontWeight: 700 }}>Forma del logo principal:</span>
                        {([['circulo', 'Círculo'], ['redondeado', 'Redondeado'], ['cuadrado', 'Cuadrado'], ['original', 'Original']] as const).map(([f, lbl]) => (
                          <button key={f} type="button" onClick={() => setPortada({ ...portada, logoForma: f })} style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: logoFormaActual === f ? '#2563eb' : '#0f172a', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{lbl}</button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <input value={portada.logoSrc || ''} onChange={(e) => setPortada({ ...portada, logoSrc: e.target.value })} placeholder="/logo-malu.png o URL del logo" style={{ ...inputDark, flex: 1, minWidth: 220 }} />
                        <label style={{ padding: '8px 12px', borderRadius: 8, background: '#2563eb', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
                          Cambiar logo
                          <input type="file" accept="image/*" style={{ display: 'none' }} disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'logo-malu'); if (url) setPortada({ ...portada, logoSrc: url }); } }} />
                        </label>
                      </div>
                    </div>

                    <div style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                      <h2 style={{ margin: 0, fontSize: 17 }}>Textos y posición de la portada</h2>
                      <input value={portada.titulo} onChange={(e) => setPortada({ ...portada, titulo: e.target.value })} placeholder="Título principal" style={inputDark} />
                      <input value={portada.subtitulo} onChange={(e) => setPortada({ ...portada, subtitulo: e.target.value })} placeholder="Subtítulo / dirección" style={inputDark} />
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, fontSize: 12 }}>
                        <label>Logo X ({portada.logoX}px)<input type="range" min={-240} max={240} value={portada.logoX} onChange={(e) => setPortada({ ...portada, logoX: Number(e.target.value) })} style={{ width: '100%' }} /></label>
                        <label>Logo Y ({portada.logoY}px)<input type="range" min={-90} max={90} value={portada.logoY} onChange={(e) => setPortada({ ...portada, logoY: Number(e.target.value) })} style={{ width: '100%' }} /></label>
                        <label>Redes X ({portada.redesX}px)<input type="range" min={-240} max={240} value={portada.redesX} onChange={(e) => setPortada({ ...portada, redesX: Number(e.target.value) })} style={{ width: '100%' }} /></label>
                        <label>Redes Y ({portada.redesY}px)<input type="range" min={-90} max={90} value={portada.redesY} onChange={(e) => setPortada({ ...portada, redesY: Number(e.target.value) })} style={{ width: '100%' }} /></label>
                      </div>
                    </div>

                    <div style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                      <h2 style={{ margin: 0, fontSize: 17 }}>Video de portada, precios y mail</h2>
                      <input type="file" accept="video/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'portada-video'); if (url) setVideoPortadaUrl(url); } }} />
                      <input value={videoPortadaUrl} onChange={(e) => setVideoPortadaUrl(e.target.value)} placeholder="URL video MP4 (opcional)" style={inputDark} />
                      <label style={{ fontSize: 12 }}>Valor por cm² estampa ($)<input type="number" value={precioPorCm2} onChange={(e) => setPrecioPorCm2(Number(e.target.value) || 0)} style={inputDark} /></label>
                      <input value={mailWebhookUrl} onChange={(e) => setMailWebhookUrl(e.target.value)} placeholder="Webhook opcional para mail" style={inputDark} />
                      <button type="submit" disabled={subiendoFoto || guardando} style={btnVerde}>Guardar portada</button>
                    </div>
                  </form>
                </div>
              )}

              {adminTab === 'productos' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <form onSubmit={guardarProducto} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>{editProdId ? 'Editar producto' : 'Nuevo producto'}</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                      <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre *" required style={inputDark} />
                      <select value={categoria} onChange={(e) => setCategoria(e.target.value as Exclude<Categoria, 'Todos'>)} style={inputDark}>{CATEGORIAS_PROD.map((c) => <option key={c} value={c}>{c}</option>)}</select>
                      <input value={precio} onChange={(e) => setPrecio(e.target.value)} placeholder="Precio" style={inputDark} />
                      <input value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="Etiqueta 1" style={inputDark} />
                      <input value={badgeDescuento} onChange={(e) => setBadgeDescuento(e.target.value)} placeholder="Etiqueta 2 / Descuento" style={inputDark} />
                    </div>
                    <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} placeholder="Descripción" style={inputDark} />
                    <input type="file" accept="image/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'producto'); if (url) setImagenUrl(url); } }} />
                    <button type="submit" disabled={guardando || subiendoFoto} style={btnVerde}>{editProdId ? 'Guardar cambios' : 'Guardar producto'}</button>
                  </form>
                  {productos.map((p) => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1e293b', padding: 10, borderRadius: 10 }}>
                      <div style={{ flex: 1 }}><strong>{p.nombre}</strong> · {p.categoria} · {p.precio || 'Sin precio'}</div>
                      <button type="button" onClick={() => { setEditProdId(p.id); setNombre(p.nombre); setCategoria(p.categoria); setDescripcion(p.descripcion); setPrecio(p.precio || ''); setImagenUrl(p.imagen_url || ''); }} style={btnAzul}>Editar</button>
                      <button type="button" onClick={() => borrarRegistro('productos', p.id)} style={btnRojo}>Borrar</button>
                    </div>
                  ))}
                </div>
              )}

              {adminTab === 'estampas' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <form onSubmit={guardarEstampa} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Subir estampa</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                      <input value={estTitulo} onChange={(e) => setEstTitulo(e.target.value)} placeholder="Título *" required style={inputDark} />
                      <select value={estGrupo} onChange={(e) => { const g = e.target.value as GrupoEstampa; setEstGrupo(g); setEstSubseccion(subsecciones.find((s) => s.grupo === g)?.nombre || 'Variado'); }} style={inputDark}>
                        <option value="Semitono">{etiquetasGrupos.Semitono}</option>
                        <option value="Entera">{etiquetasGrupos.Entera}</option>
                      </select>
                      <select value={estSubseccion} onChange={(e) => setEstSubseccion(e.target.value)} style={inputDark}>{subsecciones.filter((s) => s.grupo === estGrupo).map((s) => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}</select>
                    </div>
                    <input type="file" accept="image/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'estampa'); if (url) setEstImagenUrl(url); } }} />
                    <button type="submit" disabled={guardando || subiendoFoto} style={btnVerde}>Guardar estampa</button>
                  </form>
                </div>
              )}

              {adminTab === 'estilos' && (
                <form onSubmit={guardarOAgregarVariante} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                  <h2 style={{ margin: 0, fontSize: 17 }}>Estilos y talles</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
                    <input value={varEstilo} onChange={(e) => setVarEstilo(e.target.value)} placeholder="Estilo" style={inputDark} />
                    <input value={varTalle} onChange={(e) => setVarTalle(e.target.value)} placeholder="Talle" style={inputDark} />
                    <select value={varSilueta} onChange={(e) => setVarSilueta(e.target.value as SiluetaBase)} style={inputDark}><option value="clasico">Clásica</option><option value="oversize">Oversize</option><option value="mujer">Mujer</option><option value="baby">Baby tee</option><option value="nino">Niño</option></select>
                    <input type="number" value={varAncho} onChange={(e) => setVarAncho(e.target.value)} placeholder="Torso cm" style={inputDark} />
                    <input type="number" value={varLargo} onChange={(e) => setVarLargo(e.target.value)} placeholder="Largo cm" style={inputDark} />
                    <input type="number" value={varPrecio} onChange={(e) => setVarPrecio(e.target.value)} placeholder="Precio $" style={inputDark} />
                  </div>
                  <button type="submit" style={btnVerde}>{editVarId ? 'Guardar cambios' : 'Agregar estilo / talle'}</button>
                </form>
              )}

              {adminTab === 'pedidos' && (
                <div style={{ display: 'grid', gap: 10 }}>
                  {pedidos.map((p) => (
                    <div key={p.id} style={{ background: '#1e293b', padding: 14, borderRadius: 12, fontSize: 13 }}><strong>{p.estampa_titulo}</strong> — {p.talle} · {p.color_remera} · {p.medida_label} · <strong>{formatoARS(p.precio_total)}</strong></div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: colorFondoPagina, color: colorTextoPagina, minHeight: '100vh' }}>
      <style>{`
        @keyframes dinoFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-7px); } }
        @keyframes dinoFloatAlt { 0%, 100% { transform: translateY(0px) rotate(-2deg); } 50% { transform: translateY(-5px) rotate(2deg); } }
        @keyframes bubblePop { 0% { opacity: 0.4; transform: scale(0.97); } 100% { opacity: 1; transform: scale(1); } }
      `}</style>

      <header style={{ background: `linear-gradient(135deg, ${colorPortadaInicio} 0%, ${colorPortadaFin} 100%)`, color: '#fff', padding: '28px 16px 34px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: videoPortadaUrl ? 'repeat(auto-fit, minmax(280px, 1fr))' : '1fr', alignItems: 'center', gap: 28 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: portada.alineacion === 'left' ? 'flex-start' : portada.alineacion === 'right' ? 'flex-end' : 'center', textAlign: portada.alineacion }}>
              <img src={logoActualSrc} alt="Malu personalizados" style={{ ...logoFormaStyle(logoFormaActual, 'clamp(160px, 22vw, 220px)'), transform: `translate(${portada.logoX}px, ${portada.logoY}px)` }} />
              <h1 style={{ margin: '12px 0 4px', fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 900 }}>{portada.titulo}</h1>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: '#dbeafe', fontWeight: 600 }}>{portada.subtitulo}</p>
              {renderRedesPortada(false)}
            </div>
            {videoPortadaUrl && (
              <div style={{ background: 'rgba(15,23,42,0.45)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, padding: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#fde047', marginBottom: 8 }}>Trabajos realizados</div>
                <video src={videoPortadaUrl} controls playsInline style={{ width: '100%', maxHeight: 280, borderRadius: 12, background: '#000', display: 'block' }} />
              </div>
            )}
          </div>

          <DinoDialogoBanner
            pasos={dialogosDino}
            audioActivo={audioActivo}
            modoVoz={modoVoz}
            onChangeModoVoz={setModoVoz}
            onToggleAudio={() => setAudioActivo((v) => !v)}
            dinoGrandeSrc={portada.dinoGrandeSrc}
            dinoChicoSrc={portada.dinoChicoSrc}
            onIrEstampas={() => { setSeccion('Estampas'); window.scrollTo({ top: 380, behavior: 'smooth' }); }}
          />
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 16px 48px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          {(['Tienda', 'Estampas'] as const).map((tab) => (
            <button key={tab} type="button" onClick={() => setSeccion(tab)} style={{ padding: '12px 26px', borderRadius: 999, border: `2px solid ${colorAcento}`, background: seccion === tab ? colorAcento : '#fff', color: seccion === tab ? '#fff' : colorAcento, fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>{tab === 'Tienda' ? 'Catálogo / Tienda' : 'Estampas (Armá tu remera)'}</button>
          ))}
        </div>

        {seccion === 'Tienda' ? (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 24 }}>
              {CATEGORIAS.map((cat) => <button key={cat} type="button" onClick={() => setCategoriaActiva(cat)} style={{ padding: '10px 20px', borderRadius: 999, border: categoriaActiva === cat ? `2px solid ${colorAcento}` : '2px solid #cbd5e1', background: categoriaActiva === cat ? colorAcento : '#fff', color: categoriaActiva === cat ? '#fff' : '#0f172a', fontWeight: 800, cursor: 'pointer' }}>{cat}</button>)}
            </div>
            {cargando ? <div style={{ textAlign: 'center', padding: 32 }}>Cargando...</div> : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 18 }}>
                {productosFiltrados.map((prod) => {
                  const badges = parsearBadges(prod);
                  const expandida = !!descExpandidaIds[prod.id];
                  const esLarga = (prod.descripcion || '').length > 130;
                  return (
                    <article key={prod.id} style={{ background: '#fff', color: '#0f172a', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                      <button type="button" onClick={() => abrirModalProducto(prod)} style={{ height: 210, width: '100%', padding: 0, border: 'none', background: '#f8fafc', display: 'grid', placeItems: 'center', position: 'relative', cursor: 'zoom-in' }}>
                        {prod.imagen_url ? <img src={prod.imagen_url} alt={prod.nombre} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>{prod.categoria}</span>}
                        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {badges.principal && <span style={{ background: '#f97316', color: '#fff', fontSize: 11, fontWeight: 900, padding: '4px 10px', borderRadius: 999 }}>{badges.principal}</span>}
                          {badges.descuento && <span style={{ background: '#dc2626', color: '#fff', fontSize: 11, fontWeight: 900, padding: '4px 10px', borderRadius: 999 }}>{badges.descuento}</span>}
                        </div>
                      </button>
                      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>{prod.nombre}</h2>
                        <p style={{ margin: '0 0 8px', fontSize: 13, color: '#475569', flex: 1, whiteSpace: 'pre-line', display: expandida ? 'block' : '-webkit-box', WebkitLineClamp: expandida ? undefined : 4, WebkitBoxOrient: 'vertical', overflow: expandida ? 'visible' : 'hidden' }}>{prod.descripcion}</p>
                        {esLarga && <button type="button" onClick={() => setDescExpandidaIds((prev) => ({ ...prev, [prod.id]: !prev[prod.id] }))} style={{ alignSelf: 'flex-start', background: 'transparent', border: 'none', padding: '0 0 10px', color: colorAcento, fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{expandida ? 'Ver menos' : 'Ver descripción completa'}</button>}
                        {prod.precio && <div style={{ fontSize: 19, fontWeight: 900, color: colorAcento, marginBottom: 10 }}>{prod.precio}</div>}
                        <a href={waLink(`Hola MA LU! Consulto por ${prod.nombre}.`)} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: 10, borderRadius: 10, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 900, fontSize: 13 }}>Consultar por WhatsApp</a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: 22, alignItems: 'start' }}>
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                {(['Semitono', 'Entera'] as const).map((g) => <button key={g} type="button" onClick={() => { setGrupoFiltro(g); setSubseccionFiltro('Todas'); }} style={{ padding: '9px 18px', borderRadius: 999, border: `2px solid ${colorAcento}`, background: grupoFiltro === g ? colorAcento : '#fff', color: grupoFiltro === g ? '#fff' : colorAcento, fontWeight: 900, cursor: 'pointer' }}>{etiquetasGrupos[g]}</button>)}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {['Todas', ...subseccionesDelGrupo.map((s) => s.nombre)].map((sub) => <button key={sub} type="button" onClick={() => setSubseccionFiltro(sub)} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: subseccionFiltro === sub ? '#0f172a' : '#fff', color: subseccionFiltro === sub ? '#fff' : '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{sub}</button>)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
                {estampasFiltradas.map((est) => (
                  <button key={est.id} type="button" onClick={() => agregarCapaEnVista(vistaActiva, est.titulo, est.imagen_url)} title="Agregar a la vista activa" style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 14, padding: 8, cursor: 'pointer', height: 148, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
                    {est.imagen_url ? <img src={est.imagen_url} alt={est.titulo} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>{est.titulo}</span>}
                  </button>
                ))}
              </div>
            </div>

            <aside style={{ background: '#fff', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: 18, padding: 20, boxShadow: '0 8px 24px rgba(15,23,42,0.08)', display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 19, color: colorAcento }}>Visor de remera completa</h2>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <label style={{ padding: '6px 10px', borderRadius: 8, background: colorAcento, color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                    + Subir imagen/foto
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) agregarCapaEnVista(vistaActiva, f.name.replace(/\.[^.]+$/, ''), URL.createObjectURL(f));
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                  {capaActiva && (
                    <button type="button" disabled={procesandoFondo} onClick={aplicarQuitafondoCapaActiva} style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                      {procesandoFondo ? 'Borrando...' : 'Borrar fondo'}
                    </button>
                  )}
                  {guiaTallesUrl && <button type="button" onClick={() => setVerGuiaTalles((v) => !v)} style={{ padding: '6px 10px', borderRadius: 8, border: `1px solid ${colorAcento}`, background: '#eff6ff', color: colorAcento, fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{verGuiaTalles ? 'Ocultar guía' : 'Guía talles'}</button>}
                </div>
              </div>

              {/* Pestañas de vista: Frente / Espalda / Manga izq. / Manga der. */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {VISTAS_REMERA.map((v) => {
                  const cant = (capasPorVista[v.id] || []).length;
                  const activa = vistaActiva === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVistaActiva(v.id)}
                      style={{ padding: '7px 11px', borderRadius: 9, border: `1px solid ${colorAcento}`, background: activa ? colorAcento : '#f8fafc', color: activa ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}
                    >
                      {v.label}{cant > 0 ? ` (${cant})` : ''}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', background: '#f8fafc', padding: '8px 10px', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button type="button" onClick={() => setZoomVisor((z) => Math.max(1, Number((z - 0.25).toFixed(2))))} style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 900, cursor: 'pointer' }}>-</button>
                  <span style={{ fontSize: 12, fontWeight: 800, minWidth: 68, textAlign: 'center' }}>Zoom {Math.round(zoomVisor * 100)}%</span>
                  <button type="button" onClick={() => setZoomVisor((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))} style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 900, cursor: 'pointer' }}>+</button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button type="button" onClick={() => { setLupaActiva((v) => !v); setLupaPan({ x: 0, y: 0 }); }} style={{ padding: '5px 11px', borderRadius: 8, border: `1px solid ${colorAcento}`, background: lupaActiva ? colorAcento : '#fff', color: lupaActiva ? '#fff' : colorAcento, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
                    🔍 {lupaActiva ? 'Lupa ON' : 'Lupa'}
                  </button>
                </div>
              </div>

              {capaActiva && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11, fontWeight: 700, color: '#475569' }}>
                  <span>Tolerancia quitafondo: {toleranciaFondo}</span>
                  <input type="range" min={10} max={90} value={toleranciaFondo} onChange={(e) => setToleranciaFondo(Number(e.target.value))} style={{ flex: 1 }} />
                </div>
              )}
              {verGuiaTalles && guiaTallesUrl && <img src={guiaTallesUrl} alt="Guía de talles" style={{ width: '100%', maxHeight: 220, objectFit: 'contain', borderRadius: 10, border: '1px solid #e2e8f0' }} />}

              <div
                ref={visorRef}
                onMouseMove={(e) => {
                  if (!lupaActiva || !visorRef.current) return;
                  const rect = visorRef.current.getBoundingClientRect();
                  setLupaPos({ x: Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)), y: Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)), visible: true });
                }}
                onMouseLeave={() => { if (!lupaDragRef.current) setLupaPos((prev) => ({ ...prev, visible: false })); }}
                style={{ minHeight: 380, borderRadius: 14, background: 'radial-gradient(circle at 50% 35%, #f8fafc 0%, #cbd5e1 100%)', position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center', padding: '16px 14px 48px' }}
              >
                <div style={{ width: `${remeraAnchoPx}px`, height: `${remeraLargoPx}px`, position: 'relative', transform: `scale(${zoomVisor})`, transformOrigin: 'center center', transition: 'width 0.12s ease, height 0.12s ease, transform 0.14s ease' }}>
                  {fotoEstiloActual ? (
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                      <img src={fotoEstiloActual} alt={varianteActual.estilo} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                      <div style={{ position: 'absolute', inset: 0, backgroundColor: colorActual.hex, mixBlendMode: colorActual.hex.toLowerCase() === '#f8fafc' ? 'normal' : 'multiply', opacity: colorActual.hex.toLowerCase() === '#f8fafc' ? 0 : 0.88, pointerEvents: 'none', WebkitMaskImage: `url(${fotoEstiloActual})`, WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskImage: `url(${fotoEstiloActual})`, maskSize: 'contain', maskRepeat: 'no-repeat', maskPosition: 'center' }} />
                    </div>
                  ) : (
                    <SiluetaRemera vista={vistaActiva} silueta={varianteActual.silueta} colorHex={colorActual.hex} anchoCm={varianteActual.ancho_cm} largoCm={varianteActual.largo_cm} />
                  )}

                  <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', transform: 'translateX(-50%)', width: `${esManga ? remeraAnchoPx * 0.72 : torsoAnchoPx}px`, pointerEvents: 'none' }}>
                    {capasVistaActual.map((capa) => {
                      const estAnchoPx = Math.round(capa.anchoCm * pxPorCm);
                      const estAltoPx = Math.round(capa.altoCm * pxPorCm);
                      const offX = (capa.posX / 25) * Math.max(0, (torsoAnchoPx - estAnchoPx) * 0.48);
                      const offY = (capa.posY / 25) * Math.max(0, (remeraLargoPx - estAltoPx) * 0.34);
                      const esActiva = capaActiva?.id === capa.id;
                      return (
                        <img
                          key={capa.id}
                          src={capa.imagenUrl}
                          alt={capa.titulo}
                          style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            width: `${estAnchoPx}px`,
                            height: `${estAltoPx}px`,
                            objectFit: capa.bloquearProporcion ? 'contain' : 'fill',
                            transform: `translate(calc(-50% + ${offX.toFixed(1)}px), calc(-50% + ${offY.toFixed(1)}px))`,
                            outline: esActiva ? `2px dashed ${colorAcento}` : 'none',
                            filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.2))',
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {lupaActiva && lupaPos.visible && capaActiva?.imagenUrl && (
                  <div style={{ position: 'absolute', left: `calc(${lupaPos.x}% - 72px)`, top: `calc(${lupaPos.y}% - 72px)`, width: 144, height: 144, borderRadius: '50%', border: `3px solid ${colorAcento}`, boxShadow: '0 10px 25px rgba(15,23,42,0.35)', backgroundColor: '#fff', overflow: 'hidden', pointerEvents: 'none' }}>
                    <img src={capaActiva.imagenUrl} alt="Lupa ampliada" style={{ width: '100%', height: '100%', objectFit: 'contain', transform: `translate(${lupaPan.x}px, ${lupaPan.y}px) scale(${lupaZoom})`, transformOrigin: `${lupaPos.x}% ${lupaPos.y}%` }} />
                  </div>
                )}

                <div style={{ position: 'absolute', bottom: 8, right: 10, background: 'rgba(15,23,42,0.88)', color: '#fff', padding: '5px 11px', borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
                  {VISTAS_REMERA.find((v) => v.id === vistaActiva)?.label} · {varianteActual.estilo} {varianteActual.talle} · {medidaResumen}
                </div>
              </div>

              {/* Lista de capas de la vista actual */}
              {capasVistaActual.length > 0 && (
                <div style={{ display: 'grid', gap: 6, background: '#f8fafc', padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#334155' }}>Capas en esta vista ({capasVistaActual.length})</div>
                  {capasVistaActual.map((c, idx) => (
                    <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, background: capaActiva?.id === c.id ? '#eff6ff' : '#fff', padding: '5px 8px', borderRadius: 8, border: capaActiva?.id === c.id ? `1px solid ${colorAcento}` : '1px solid #e2e8f0' }}>
                      <button type="button" onClick={() => setCapaActivaPorVista((prev) => ({ ...prev, [vistaActiva]: c.id }))} style={{ flex: 1, textAlign: 'left', background: 'transparent', border: 'none', fontWeight: 800, cursor: 'pointer', color: '#0f172a' }}>
                        #{idx + 1} {c.titulo}
                      </button>
                      <button type="button" onClick={() => moverCapaOrden(c.id, -1)} style={{ padding: '2px 6px', cursor: 'pointer' }}>↑</button>
                      <button type="button" onClick={() => moverCapaOrden(c.id, 1)} style={{ padding: '2px 6px', cursor: 'pointer' }}>↓</button>
                      <button type="button" onClick={() => eliminarCapa(c.id)} style={{ padding: '2px 6px', color: '#dc2626', cursor: 'pointer' }}>✕</button>
                    </div>
                  ))}
                </div>
              )}

              {capaActiva && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#334155' }}>Medida de capa activa: {capaActiva.titulo}</span>
                    <button type="button" onClick={() => { const next = !capaActiva.bloquearProporcion; actualizarCapaActiva({ bloquearProporcion: next }); }} style={{ padding: '4px 10px', borderRadius: 8, border: `1px solid ${colorAcento}`, background: capaActiva.bloquearProporcion ? colorAcento : '#fff', color: capaActiva.bloquearProporcion ? '#fff' : colorAcento, fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
                      {capaActiva.bloquearProporcion ? 'Proporción bloqueada' : 'Largo libre'}
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 11, fontWeight: 700 }}>
                    <label>Ancho ({capaActiva.anchoCm.toFixed(1)} cm)<input type="range" min={5} max={maxAnchoEstampaCm} step={0.5} value={capaActiva.anchoCm} onChange={(e) => { const v = Number(e.target.value); actualizarCapaActiva({ anchoCm: v, altoCm: capaActiva.bloquearProporcion ? Number(Math.min(maxAltoEstampaCm, Math.max(5, v * capaActiva.ratioImg)).toFixed(1)) : capaActiva.altoCm }); }} style={{ width: '100%' }} /></label>
                    <label>Largo ({capaActiva.altoCm.toFixed(1)} cm)<input type="range" min={5} max={maxAltoEstampaCm} step={0.5} value={capaActiva.altoCm} onChange={(e) => { const v = Number(e.target.value); actualizarCapaActiva({ altoCm: v }); }} style={{ width: '100%' }} /></label>
                    <label>Mover X ({capaActiva.posX}%)<input type="range" min={-25} max={25} value={capaActiva.posX} onChange={(e) => actualizarCapaActiva({ posX: Number(e.target.value) })} style={{ width: '100%' }} /></label>
                    <label>Mover Y ({capaActiva.posY}%)<input type="range" min={-25} max={25} value={capaActiva.posY} onChange={(e) => actualizarCapaActiva({ posY: Number(e.target.value) })} style={{ width: '100%' }} /></label>
                  </div>
                </>
              )}

              <div>
                <label style={labelLight}>Estilo de remera</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {estilosDisponibles.map((est) => <button key={est} type="button" onClick={() => { setEstiloActivo(est); const first = variantes.find((v) => v.estilo === est); if (first) setVarianteId(first.id); }} style={{ padding: '7px 12px', borderRadius: 8, border: estiloActivo === est ? `2px solid ${colorAcento}` : '1px solid #cbd5e1', background: estiloActivo === est ? colorAcento : '#f8fafc', color: estiloActivo === est ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{est}</button>)}
                </div>
              </div>

              <div>
                <label style={labelLight}>Talle y medidas reales (Torso × Largo)</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {variantesDelEstilo.map((v) => <button key={v.id} type="button" onClick={() => setVarianteId(v.id)} style={{ padding: '7px 11px', borderRadius: 8, border: varianteActual.id === v.id ? `2px solid ${colorAcento}` : '1px solid #cbd5e1', background: varianteActual.id === v.id ? colorAcento : '#f8fafc', color: varianteActual.id === v.id ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{v.talle} ({v.ancho_cm}×{v.largo_cm}cm)</button>)}
                </div>
              </div>

              <div>
                <label style={labelLight}>Color de remera: <strong>{colorActual.nombre}</strong></label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{colores.map((c) => <button key={c.id} type="button" title={c.nombre} onClick={() => setColorNombre(c.nombre)} style={{ width: 32, height: 32, borderRadius: '50%', background: c.hex, border: colorActual.nombre === c.nombre ? `3px solid ${colorAcento}` : '2px solid #94a3b8', cursor: 'pointer' }} />)}</div>
              </div>

              <input value={clienteContacto} onChange={(e) => setClienteContacto(e.target.value)} placeholder="Tu nombre o mail / teléfono" style={selectLight} />
              <input value={notaPedido} onChange={(e) => setNotaPedido(e.target.value)} placeholder="Aclaraciones (opcional)" style={selectLight} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
                <span style={{ fontWeight: 700, color: '#475569' }}>Total ({varianteActual.estilo} {varianteActual.talle})</span>
                <span style={{ fontSize: 23, fontWeight: 900, color: colorAcento }}>{formatoARS(precioTotal)}</span>
              </div>
              {estadoPedido && <div style={{ fontSize: 13, fontWeight: 700, color: colorAcento }}>{estadoPedido}</div>}

              <button type="button" disabled={exportandoRemera} onClick={descargarRemeraCompleta} style={{ width: '100%', padding: 11, borderRadius: 12, border: `2px solid ${colorAcento}`, background: '#eff6ff', color: colorAcento, fontWeight: 900, cursor: 'pointer' }}>
                {exportandoRemera ? 'Generando PNG completo...' : 'Descargar remera completa (4 vistas PNG)'}
              </button>
              <button type="button" onClick={confirmarEnWebYMail} style={{ width: '100%', padding: 12, borderRadius: 12, border: 'none', background: colorAcento, color: '#fff', fontWeight: 900, cursor: 'pointer' }}>Confirmar pedido en la web (y mail)</button>
              <a href={waLink(textoResumenPedido())} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: 12, borderRadius: 12, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 900 }}>Confirmar por WhatsApp</a>
            </aside>
          </div>
        )}

        <section style={{ marginTop: 40, background: '#fff', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: 18, padding: 22, display: 'grid', gap: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, color: colorAcento }}>Opiniones de clientes</h2>
            <div style={{ fontSize: 13, color: '#475569', fontWeight: 700 }}>★ {promedioEstrellas} promedio · {resenas.length} reseñas</div>
          </div>
          <form onSubmit={enviarResena} style={{ display: 'grid', gap: 10, background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <input value={resenaAutor} onChange={(e) => setResenaAutor(e.target.value)} placeholder="Tu nombre *" required style={{ ...selectLight, flex: 1, minWidth: 180 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: 12, fontWeight: 800 }}>Tu calificación:</span><Estrellas valor={resenaEstrellas} onChange={setResenaEstrellas} /></div>
            </div>
            <textarea value={resenaTexto} onChange={(e) => setResenaTexto(e.target.value)} rows={2} placeholder="Contanos qué te pareció la remera, el talle o la estampa *" required style={selectLight} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="submit" style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: colorAcento, color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Publicar reseña</button>
              {estadoResena && <span style={{ fontSize: 13, fontWeight: 700, color: '#16a34a' }}>{estadoResena}</span>}
            </div>
          </form>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {resenas.map((r) => (
              <article key={r.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}><strong style={{ fontSize: 14 }}>{r.autor}</strong><Estrellas valor={r.estrellas} /></div>
                <p style={{ margin: 0, fontSize: 13, color: '#334155' }}>{r.comentario}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      {productoModal && (
        <div onClick={() => setProductoModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(2, 6, 23, 0.78)', zIndex: 999, display: 'grid', placeItems: 'center', padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', color: '#0f172a', borderRadius: 18, maxWidth: 780, width: '100%', maxHeight: '90vh', overflow: 'auto', padding: 20, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 20, color: colorAcento }}>{productoModal.nombre}</h2>
              <button type="button" onClick={() => setProductoModal(null)} style={{ border: 'none', background: '#0f172a', color: '#fff', borderRadius: 8, padding: '6px 12px', fontWeight: 800, cursor: 'pointer' }}>Cerrar ✕</button>
            </div>
            <div style={{ height: 390, background: '#f1f5f9', borderRadius: 14, overflow: 'auto', padding: 12 }}>
              {productoModal.imagen_url && <img src={productoModal.imagen_url} alt={productoModal.nombre} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
            </div>
            <p style={{ margin: 0, fontSize: 14, color: '#334155', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{productoModal.descripcion}</p>
          </div>
        </div>
      )}

      <footer style={{ background: colorPortadaFin, color: '#e2e8f0', padding: '26px 16px', textAlign: 'center', fontSize: 14 }}>
        <div style={{ fontWeight: 900, color: '#fff' }}>MA LU · Indumentaria personalizada</div>
        <div style={{ margin: '6px 0 12px' }}>Galería Panamericana · Calle 8 N° 774 · La Plata</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <a href={MAPS_URL} target="_blank" rel="noreferrer" style={{ padding: '8px 14px', borderRadius: 8, background: '#fff', color: colorAcento, textDecoration: 'none', fontWeight: 800, fontSize: 13 }}>Google Maps</a>
          <button type="button" onClick={() => setMostrarAdmin(true)} style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.14)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>Admin</button>
        </div>
      </footer>
    </div>
  );
}

const socialLink: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: '#fff', fontSize: 'clamp(18px, 2.4vw, 24px)', fontWeight: 900 };
const circleIcon: React.CSSProperties = { width: 42, height: 42, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 15, fontWeight: 900 };
const labelLight: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 4 };
const selectLight: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14, background: '#fff', color: '#0f172a' };
const inputDark: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #475569', background: '#0f172a', color: '#f8fafc', fontSize: 14 };
const btnVerde: React.CSSProperties = { width: '100%', padding: 11, borderRadius: 10, border: 'none', background: '#22c55e', color: '#052e16', fontWeight: 900, cursor: 'pointer' };
const btnSecundario: React.CSSProperties = { padding: '8px 14px', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #475569', cursor: 'pointer' };
const btnAzul: React.CSSProperties = { background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' };
const btnRojo: React.CSSProperties = { background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' };
