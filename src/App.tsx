import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import VisorRemera, {
  type ColorRemeraVisor,
  type FotosPorVista,
  type VarianteRemeraVisor,
  type VistaRemera,
} from './components/VisorRemera';

type Categoria = 'Todos' | 'Bebés' | 'Niños' | 'Damas' | 'Adultos';
type SeccionPrincipal = 'Tienda' | 'Estampas';
type GrupoEstampa = 'Semitono' | 'Entera';
type SiluetaBase = 'clasico' | 'oversize' | 'mujer' | 'baby' | 'nino';
type AlineacionPortada = 'left' | 'center' | 'right';
type FormaLogo = 'circulo' | 'redondeado' | 'cuadrado' | 'original';
type LayoutRedes = 'columna' | 'fila' | 'libre';
type TipoFondoPortada = 'gradiente' | 'color' | 'imagen' | 'video';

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
  fondoTipo?: TipoFondoPortada;
  fondoImagenUrl?: string;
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
  { speaker: 'grande', texto: 'Subís tu foto, le sacás el fondo y ves cómo queda en una remera personalizada.', voz: 'hombre', audioSrc: '' },
  { speaker: 'chico', texto: '¡Ah, está buenísimo! Mandás el pedido y te lo cotizan.', voz: 'chica', audioSrc: '' },
];

const PORTADA_DEFAULT: ConfigPortada = {
  titulo: 'Indumentaria personalizada',
  subtitulo: 'Bebés · Niños · Damas · Adultos — Galería Panamericana, Calle 8 N° 774',
  alineacion: 'center',
  logoSrc: LOGO_SRC,
  logoForma: 'circulo',
  logoX: 0,
  logoY: 0,
  fondoTipo: 'gradiente',
  fondoImagenUrl: '',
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
  dinoGrandeSrc: '',
  dinoChicoSrc: '',
  dialogosDino: PASOS_DINO_DEFAULT,
};

const normalizarDialogosDino = (raw: unknown): PasoDino[] => {
  if (!Array.isArray(raw) || raw.length === 0) return PASOS_DINO_DEFAULT;
  return PASOS_DINO_DEFAULT.map((def, idx) => {
    const item = (raw[idx] || {}) as Partial<PasoDino>;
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
    const r = (item || {}) as Partial<RedPortada>;
    return {
      id: r.id === 'ig' || r.id === 'fb' || r.id === 'wa' ? r.id : fallback.id,
      label: typeof r.label === 'string' ? r.label : fallback.label,
      url: typeof r.url === 'string' ? r.url : fallback.url,
      icono: typeof r.icono === 'string' ? r.icono : fallback.icono,
      colorHex: typeof r.colorHex === 'string' ? r.colorHex : fallback.colorHex,
      x: typeof r.x === 'number' ? r.x : 0,
      y: typeof r.y === 'number' ? r.y : 0,
      size: typeof r.size === 'number' ? Math.max(28, Math.min(72, r.size)) : 42,
    };
  });
};

const normalizarPortada = (raw: unknown): ConfigPortada => {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Partial<ConfigPortada>;
  return {
    ...PORTADA_DEFAULT,
    ...obj,
    logoSrc: typeof obj.logoSrc === 'string' && obj.logoSrc.trim() ? obj.logoSrc : LOGO_SRC,
    logoForma:
      obj.logoForma === 'redondeado' || obj.logoForma === 'cuadrado' || obj.logoForma === 'original' || obj.logoForma === 'circulo'
        ? obj.logoForma
        : 'circulo',
    fondoTipo:
      obj.fondoTipo === 'color' || obj.fondoTipo === 'imagen' || obj.fondoTipo === 'video' || obj.fondoTipo === 'gradiente'
        ? obj.fondoTipo
        : 'gradiente',
    fondoImagenUrl: typeof obj.fondoImagenUrl === 'string' ? obj.fondoImagenUrl : '',
    colorPortadaInicio: obj.colorPortadaInicio || PORTADA_DEFAULT.colorPortadaInicio,
    colorPortadaFin: obj.colorPortadaFin || PORTADA_DEFAULT.colorPortadaFin,
    colorFondoPagina: obj.colorFondoPagina || PORTADA_DEFAULT.colorFondoPagina,
    colorTextoPagina: obj.colorTextoPagina || PORTADA_DEFAULT.colorTextoPagina,
    colorAcento: obj.colorAcento || PORTADA_DEFAULT.colorAcento,
    redesLayout: obj.redesLayout === 'fila' || obj.redesLayout === 'libre' || obj.redesLayout === 'columna' ? obj.redesLayout : 'columna',
    redesGap: typeof obj.redesGap === 'number' ? obj.redesGap : 10,
    redes: normalizarRedes(obj.redes),
    etiquetasGrupos: { ...ETIQUETAS_GRUPOS_DEFAULT, ...(obj.etiquetasGrupos || {}) },
    dinoGrandeSrc: typeof obj.dinoGrandeSrc === 'string' ? obj.dinoGrandeSrc : '',
    dinoChicoSrc: typeof obj.dinoChicoSrc === 'string' ? obj.dinoChicoSrc : '',
    dialogosDino: normalizarDialogosDino(obj.dialogosDino),
  };
};

const normalizarFotosEstilos = (raw: unknown): Record<string, FotosPorVista> => {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, FotosPorVista> = {};
  for (const [estilo, val] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof val === 'string' && val.trim()) out[estilo] = { frente: val.trim() };
    else if (val && typeof val === 'object') {
      const obj = val as Record<string, unknown>;
      const vistas: FotosPorVista = {};
      for (const v of VISTAS_REMERA) {
        if (typeof obj[v.id] === 'string' && (obj[v.id] as string).trim()) vistas[v.id] = (obj[v.id] as string).trim();
      }
      if (Object.keys(vistas).length > 0) out[estilo] = vistas;
    }
  }
  return out;
};

const logoFormaStyle = (forma: FormaLogo | undefined, sizeCss: string): React.CSSProperties => {
  switch (forma) {
    case 'redondeado': return { width: sizeCss, height: sizeCss, borderRadius: 24, objectFit: 'cover', background: '#fdf6dc' };
    case 'cuadrado': return { width: sizeCss, height: sizeCss, borderRadius: 0, objectFit: 'cover', background: '#fdf6dc' };
    case 'original': return { width: 'auto', maxWidth: sizeCss, maxHeight: sizeCss, height: 'auto', borderRadius: 0, objectFit: 'contain', background: 'transparent' };
    default: return { width: sizeCss, height: sizeCss, borderRadius: '50%', objectFit: 'cover', background: '#fdf6dc' };
  }
};

const CATEGORIAS: Categoria[] = ['Todos', 'Bebés', 'Niños', 'Damas', 'Adultos'];
const CATEGORIAS_PROD: Exclude<Categoria, 'Todos'>[] = ['Bebés', 'Niños', 'Damas', 'Adultos'];

const COLORES_DEFAULT: ColorRemeraVisor[] = [
  { id: 'negro', nombre: 'Negro', hex: '#111827' },
  { id: 'rojo', nombre: 'Rojo', hex: '#dc2626' },
  { id: 'azul', nombre: 'Azul', hex: '#1d4ed8' },
  { id: 'blanco', nombre: 'Blanco', hex: '#f8fafc' },
  { id: 'gris', nombre: 'Gris', hex: '#9ca3af' },
  { id: 'verde', nombre: 'Verde', hex: '#16a34a' },
];

const VARIANTES_DEFAULT: VarianteRemeraVisor[] = [
  { id: 'clas-s', estilo: 'Clásica', talle: 'S', silueta: 'clasico', ancho_cm: 50, largo_cm: 70, precio_remera: 0 },
  { id: 'clas-m', estilo: 'Clásica', talle: 'M', silueta: 'clasico', ancho_cm: 53, largo_cm: 72, precio_remera: 0 },
  { id: 'clas-l', estilo: 'Clásica', talle: 'L', silueta: 'clasico', ancho_cm: 56, largo_cm: 74, precio_remera: 0 },
  { id: 'over-l', estilo: 'Oversize', talle: 'L', silueta: 'oversize', ancho_cm: 59, largo_cm: 69, precio_remera: 0 },
  { id: 'baby-u', estilo: 'Baby tee', talle: 'Único', silueta: 'baby', ancho_cm: 42, largo_cm: 50, precio_remera: 0 },
  { id: 'nino-8', estilo: 'Niño', talle: '8', silueta: 'nino', ancho_cm: 40, largo_cm: 54, precio_remera: 0 },
];

const SUBSECCIONES_DEFAULT: SubseccionEstampa[] = [
  { id: 'd1', grupo: 'Semitono', nombre: 'Remera negra' },
  { id: 'd2', grupo: 'Semitono', nombre: 'Remera blanca' },
  { id: 'd3', grupo: 'Semitono', nombre: 'Color' },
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
const waLink = (texto: string) => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
const restHeaders = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' };
const limpiarClave = (txt: string) => txt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]/g, '-').replace(/-+/g, '-').toLowerCase();
const esUrlImagen = (v: string) => /^https?:\/\//i.test(v) || v.startsWith('/') || v.startsWith('data:image') || v.startsWith('blob:');

const parsearBadges = (prod: Producto) => {
  if (prod.badge_descuento?.trim()) return { principal: (prod.badge || '').trim(), descuento: prod.badge_descuento.trim() };
  const raw = (prod.badge || '').trim();
  if (!raw) return { principal: '', descuento: '' };
  const partes = raw.split(/\s*\|\s*|\s*·\s*/).filter(Boolean);
  return partes.length >= 2 ? { principal: partes[0], descuento: partes.slice(1).join(' · ') } : { principal: raw, descuento: '' };
};

function Estrellas({ valor, onChange }: { valor: number; onChange?: (n: number) => void }) {
  return (
    <div style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)} style={{ background: 'transparent', border: 'none', padding: 0, fontSize: onChange ? 22 : 15, color: n <= valor ? '#facc15' : '#94a3b8', cursor: onChange ? 'pointer' : 'default' }}>★</button>
      ))}
    </div>
  );
}

function DinoFigura({ src, flip, alt }: { src?: string; flip?: boolean; alt: string }) {
  if (src && esUrlImagen(src)) {
    return (
      <img
        src={src}
        alt={alt}
        style={{
          width: 78,
          height: 78,
          objectFit: 'contain',
          transform: flip ? 'scaleX(-1)' : undefined,
          flexShrink: 0,
        }}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 96 96"
      width={74}
      height={74}
      aria-label={alt}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, flexShrink: 0 }}
    >
      <path
        d="M18 68 L28 52 L34 26 Q38 14 54 14 Q68 14 70 26 L56 32 L56 46 L76 48 L76 58 L62 60 L62 78 L50 78 L50 64 L38 64 L36 78 L24 78 Z"
        fill={flip ? '#f97316' : '#22c55e'}
        stroke="#0f172a"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="58" cy="22" r="3" fill="#0f172a" />
    </svg>
  );
}

function DinoDialogoBanner({
  pasos,
  dinoGrandeSrc,
  dinoChicoSrc,
  onIrEstampas,
  audioActivo,
  modoVoz,
  onChangeModoVoz,
  onToggleAudio,
}: {
  pasos: PasoDino[];
  dinoGrandeSrc?: string;
  dinoChicoSrc?: string;
  onIrEstampas: () => void;
  audioActivo: boolean;
  modoVoz: 'auto' | 'solo-musica';
  onChangeModoVoz: (m: 'auto' | 'solo-musica') => void;
  onToggleAudio: () => void;
}) {
  const [pasoIdx, setPasoIdx] = useState(0);
  const timerRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicaIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    const lista = pasos.length > 0 ? pasos : PASOS_DINO_DEFAULT;
    timerRef.current = window.setTimeout(() => setPasoIdx((prev) => (prev + 1) % lista.length), 4200);
    return () => { if (timerRef.current) window.clearTimeout(timerRef.current); };
  }, [pasoIdx, pasos]);

  useEffect(() => {
    const detenerMusica = () => {
      if (musicaIntervalRef.current) {
        window.clearInterval(musicaIntervalRef.current);
        musicaIntervalRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };

    if (!audioActivo) {
      detenerMusica();
      return;
    }

    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;
    const notas = [261.63, 329.63, 392.0, 523.25];
    let step = 0;

    const tocarNota = () => {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notas[step % notas.length];
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.025, ctx.currentTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.95);
      step++;
    };

    tocarNota();
    musicaIntervalRef.current = window.setInterval(tocarNota, 1100);
    return detenerMusica;
  }, [audioActivo]);

  const lista = pasos.length > 0 ? pasos : PASOS_DINO_DEFAULT;
  const actual = lista[pasoIdx % lista.length];

  return (
    <div style={{ marginTop: 22, background: 'rgba(15,23,42,0.36)', border: '1px solid rgba(255,255,255,0.22)', borderRadius: 20, padding: '16px 18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#cbd5e1' }}>{audioActivo ? (modoVoz === 'solo-musica' ? '🎵 Música suave' : '🔊 Voz activa') : '🔇 Silenciado'}</span>
        <div style={{ display: 'flex', gap: 8 }}>
          {audioActivo && <button type="button" onClick={() => onChangeModoVoz(modoVoz === 'auto' ? 'solo-musica' : 'auto')} style={{ padding: '5px 11px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(255,255,255,0.14)', color: '#fff', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>{modoVoz === 'auto' ? '🎵 Solo música' : '🗣️ Voz'}</button>}
          <button type="button" onClick={onToggleAudio} style={{ padding: '5px 12px', borderRadius: 999, border: 'none', background: audioActivo ? '#22c55e' : 'rgba(255,255,255,0.18)', color: audioActivo ? '#052e16' : '#fff', fontSize: 11, fontWeight: 900, cursor: 'pointer' }}>{audioActivo ? '🔊 Silenciar' : '🔇 Activar audio'}</button>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <DinoFigura src={dinoGrandeSrc} alt="Dinosaurio izquierdo" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, flex: 1 }}>
          <div style={{ background: '#fff', color: '#0f172a', borderRadius: 18, padding: '13px 18px', maxWidth: 560, width: '100%', fontWeight: 800, textAlign: 'center' }}>{actual.texto}</div>
          <button type="button" onClick={onIrEstampas} style={{ padding: '9px 18px', borderRadius: 999, border: '2px solid #fde047', background: '#fde047', color: '#001f6b', fontWeight: 900, fontSize: 13, cursor: 'pointer' }}>Probar Armá tu remera →</button>
        </div>
        <DinoFigura src={dinoChicoSrc} flip alt="Dinosaurio derecho" />
      </div>
    </div>
  );
}

export default function App() {
  const [seccion, setSeccion] = useState<SeccionPrincipal>('Tienda');
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria>('Todos');
  const [audioActivo, setAudioActivo] = useState(false);
  const [modoVoz, setModoVoz] = useState<'auto' | 'solo-musica'>('solo-musica');
  const [esMobile, setEsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 860 : false));

  const [productos, setProductos] = useState<Producto[]>([]);
  const [estampas, setEstampas] = useState<Estampa[]>([]);
  const [subsecciones, setSubsecciones] = useState<SubseccionEstampa[]>(SUBSECCIONES_DEFAULT);
  const [variantes, setVariantes] = useState<VarianteRemeraVisor[]>(VARIANTES_DEFAULT);
  const [colores, setColores] = useState<ColorRemeraVisor[]>(COLORES_DEFAULT);
  const [fotosEstilos, setFotosEstilos] = useState<Record<string, FotosPorVista>>({});
  const [estiloAdminFotos, setEstiloAdminFotos] = useState('Clásica');

  const [portada, setPortada] = useState<ConfigPortada>(() => {
    try { const saved = localStorage.getItem(PORTADA_LOCAL_KEY); return saved ? normalizarPortada(JSON.parse(saved)) : PORTADA_DEFAULT; } catch { return PORTADA_DEFAULT; }
  });
  const [videoPortadaUrl, setVideoPortadaUrl] = useState('');
  const [guiaTallesUrl, setGuiaTallesUrl] = useState('');
  const [mailWebhookUrl, setMailWebhookUrl] = useState('');
  const [pedidos, setPedidos] = useState<PedidoGuardado[]>([]);
  const [resenas, setResenas] = useState<ResenaCliente[]>([]);
  const [cargando, setCargando] = useState(true);

  const [productoModal, setProductoModal] = useState<Producto | null>(null);
  const [descExpandidaIds, setDescExpandidaIds] = useState<Record<string, boolean>>({});
  const [grupoFiltro, setGrupoFiltro] = useState<GrupoEstampa>('Semitono');
  const [subseccionFiltro, setSubseccionFiltro] = useState<string>('Todas');
  const [agregarEstampaTrigger, setAgregarEstampaTrigger] = useState<{ seq: number; vista: VistaRemera; titulo: string; imagenUrl: string } | null>(null);

  const [resenaAutor, setResenaAutor] = useState('');
  const [resenaEstrellas, setResenaEstrellas] = useState(5);
  const [resenaTexto, setResenaTexto] = useState('');
  const [estadoResena, setEstadoResena] = useState('');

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

  const [editVarId, setEditVarId] = useState<string | null>(null);
  const [varEstilo, setVarEstilo] = useState('Oversize');
  const [varTalle, setVarTalle] = useState('XL');
  const [varSilueta, setVarSilueta] = useState<SiluetaBase>('oversize');
  const [varAncho, setVarAncho] = useState('62');
  const [varLargo, setVarLargo] = useState('73');
  const [varPrecio, setVarPrecio] = useState('0');

  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeAdmin, setMensajeAdmin] = useState('');

  useEffect(() => {
    const onResize = () => setEsMobile(window.innerWidth < 860);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
      if (rSub.ok) { const subs = await rSub.json(); if (subs.length > 0) setSubsecciones(subs); }
      if (rCfg.ok) {
        const cfgs = await rCfg.json();
        if (cfgs?.[0]) {
          if (Array.isArray(cfgs[0].variantes_json) && cfgs[0].variantes_json.length > 0) setVariantes(cfgs[0].variantes_json);
          if (Array.isArray(cfgs[0].colores_json) && cfgs[0].colores_json.length > 0) setColores(cfgs[0].colores_json);
          if (cfgs[0].fotos_estilos_json) setFotosEstilos(normalizarFotosEstilos(cfgs[0].fotos_estilos_json));
          if (cfgs[0].portada_json) { const m = normalizarPortada(cfgs[0].portada_json); setPortada(m); localStorage.setItem(PORTADA_LOCAL_KEY, JSON.stringify(m)); }
          setVideoPortadaUrl(cfgs[0].video_portada_url || '');
          setGuiaTallesUrl(cfgs[0].guia_talles_url || '');
          setMailWebhookUrl(cfgs[0].mail_webhook_url || '');
        }
      }
      if (rPed.ok) setPedidos(await rPed.json());
      if (rRes.ok) setResenas(await rRes.json());
      else { const local = localStorage.getItem(RESENAS_LOCAL_KEY); if (local) setResenas(JSON.parse(local)); }
    } finally { setCargando(false); }
  };

  useEffect(() => { cargarTodo(); }, []);

  const etiquetasGrupos = useMemo(() => ({ ...ETIQUETAS_GRUPOS_DEFAULT, ...(portada.etiquetasGrupos || {}) }), [portada.etiquetasGrupos]);
  const dialogosDino = useMemo(() => normalizarDialogosDino(portada.dialogosDino), [portada.dialogosDino]);
  const estilosDisponibles = useMemo(() => Array.from(new Set(variantes.map((v) => v.estilo))), [variantes]);

  useEffect(() => {
    if (estilosDisponibles.length > 0 && !estilosDisponibles.includes(estiloAdminFotos)) {
      setEstiloAdminFotos(estilosDisponibles[0]);
    }
  }, [estilosDisponibles, estiloAdminFotos]);

  const subseccionesDelGrupo = useMemo(() => subsecciones.filter((s) => s.grupo === grupoFiltro), [subsecciones, grupoFiltro]);
  const estampasFiltradas = useMemo(() => estampas.filter((e) => e.tipo === grupoFiltro && (subseccionFiltro === 'Todas' || e.subseccion === subseccionFiltro)), [estampas, grupoFiltro, subseccionFiltro]);
  const promedioEstrellas = useMemo(() => (!resenas.length ? '5.0' : (resenas.reduce((a, r) => a + (Number(r.estrellas) || 5), 0) / resenas.length).toFixed(1)), [resenas]);
  const productosVisibles = productos.length > 0 ? productos : PRODUCTOS_DEMO;
  const productosFiltrados = useMemo(() => (categoriaActiva === 'Todos' ? productosVisibles : productosVisibles.filter((p) => p.categoria === categoriaActiva)), [categoriaActiva, productosVisibles]);

  const fondoTipo: TipoFondoPortada = portada.fondoTipo || 'gradiente';
  const colorPortadaInicio = portada.colorPortadaInicio || '#002b8e';
  const colorPortadaFin = portada.colorPortadaFin || '#001f6b';
  const colorFondoPagina = portada.colorFondoPagina || '#f1f5f9';
  const colorTextoPagina = portada.colorTextoPagina || '#0f172a';
  const colorAcento = portada.colorAcento || '#002b8e';
  const logoActualSrc = portada.logoSrc || LOGO_SRC;
  const logoFormaActual: FormaLogo = portada.logoForma || 'circulo';
  const redesLayout: LayoutRedes = portada.redesLayout || 'columna';
  const redesGap = portada.redesGap ?? 10;

  const subirArchivoBucket = async (file: Blob, prefijo: string): Promise<string | null> => {
    setSubiendoFoto(true); setMensajeAdmin('Subiendo archivo...');
    try {
      const ext = file.type === 'image/png' ? 'png' : (file instanceof File ? file.name.split('.').pop() : 'png') || 'png';
      const fileName = `${limpiarClave(prefijo) || 'archivo'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${limpiarClave(ext) || 'png'}`;
      const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${fileName}`, {
        method: 'POST',
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': file.type || 'image/png', 'x-upsert': 'true' },
        body: file,
      });
      if (!res.ok) return null;
      setMensajeAdmin('Archivo subido.');
      return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`;
    } finally { setSubiendoFoto(false); }
  };

  const guardarPortadaCompleta = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setGuardando(true);
    try {
      localStorage.setItem(PORTADA_LOCAL_KEY, JSON.stringify(portada));
      await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, {
        method: 'PATCH',
        headers: restHeaders,
        body: JSON.stringify({ portada_json: portada, video_portada_url: videoPortadaUrl.trim(), guia_talles_url: guiaTallesUrl.trim(), mail_webhook_url: mailWebhookUrl.trim() }),
      });
      setMensajeAdmin('Portada guardada.');
      await cargarTodo();
    } finally { setGuardando(false); }
  };

  const guardarVariantes = async (lista: VarianteRemeraVisor[]) => {
    setVariantes(lista);
    await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, { method: 'PATCH', headers: restHeaders, body: JSON.stringify({ variantes_json: lista }) });
    setMensajeAdmin('Estilos y talles guardados.');
  };

  const borrarVariante = async (id: string) => {
    if (!window.confirm('¿Eliminar este estilo/talle?')) return;
    const next = variantes.filter((v) => v.id !== id);
    await guardarVariantes(next);
    if (editVarId === id) setEditVarId(null);
  };

  const limpiarDuplicadosVariantes = async () => {
    const vistos = new Set<string>();
    const unicas: VarianteRemeraVisor[] = [];
    for (const v of variantes) {
      const key = `${v.estilo.trim().toLowerCase()}|${v.talle.trim().toLowerCase()}|${v.silueta}|${v.ancho_cm}|${v.largo_cm}`;
      if (vistos.has(key)) continue;
      vistos.add(key);
      unicas.push(v);
    }
    const removidos = variantes.length - unicas.length;
    if (removidos <= 0) {
      setMensajeAdmin('No había duplicados para limpiar.');
      return;
    }
    await guardarVariantes(unicas);
    setMensajeAdmin(`Se eliminaron ${removidos} duplicado(s).`);
  };

  const guardarFotosEstilos = async (mapa: Record<string, FotosPorVista>) => {
    setFotosEstilos(mapa);
    await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, { method: 'PATCH', headers: restHeaders, body: JSON.stringify({ fotos_estilos_json: mapa }) });
    setMensajeAdmin('Fotos guardadas.');
  };

  const setFotoEstiloVista = async (estilo: string, vista: VistaRemera, url: string) => {
    const actual = { ...(fotosEstilos[estilo] || {}) };
    if (url.trim()) actual[vista] = url.trim(); else delete actual[vista];
    const next = { ...fotosEstilos };
    if (Object.keys(actual).length > 0) next[estilo] = actual; else delete next[estilo];
    await guardarFotosEstilos(next);
  };

  const guardarOAgregarVariante = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!varEstilo.trim() || !varTalle.trim()) return;
    if (editVarId) {
      await guardarVariantes(variantes.map((v) => (v.id === editVarId ? { ...v, estilo: varEstilo.trim(), talle: varTalle.trim(), silueta: varSilueta, ancho_cm: Number(varAncho) || 54, largo_cm: Number(varLargo) || 72, precio_remera: Number(varPrecio) || 0 } : v)));
      setEditVarId(null); setVarTalle(''); return;
    }
    const talleTrim = varTalle.trim();
    setVarTalle('');
    await guardarVariantes([...variantes, { id: `var-${Date.now()}`, estilo: varEstilo.trim(), talle: talleTrim, silueta: varSilueta, ancho_cm: Number(varAncho) || 54, largo_cm: Number(varLargo) || 72, precio_remera: Number(varPrecio) || 0 }]);
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setGuardando(true);
    const badgeCombinado = badgeDescuento.trim() ? `${badge.trim() || 'Promo'} | ${badgeDescuento.trim()}` : badge.trim();
    const payload = { nombre: nombre.trim(), categoria, descripcion: descripcion.trim(), precio: precio.trim(), badge: badgeCombinado, imagen_url: imagenUrl.trim() };
    const res = await fetch(editProdId ? `${SUPABASE_URL}/rest/v1/productos?id=eq.${encodeURIComponent(editProdId)}` : `${SUPABASE_URL}/rest/v1/productos`, {
      method: editProdId ? 'PATCH' : 'POST',
      headers: restHeaders,
      body: JSON.stringify(payload),
    });
    setGuardando(false);
    if (res.ok) { setEditProdId(null); setNombre(''); setDescripcion(''); setPrecio(''); setBadge(''); setBadgeDescuento(''); setImagenUrl(''); setMensajeAdmin('Producto guardado.'); await cargarTodo(); }
  };

  const guardarEstampa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estTitulo.trim()) return;
    setGuardando(true);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/estampas`, { method: 'POST', headers: restHeaders, body: JSON.stringify({ titulo: estTitulo.trim(), tipo: estGrupo, subseccion: estSubseccion, precio_base: 0, imagen_url: estImagenUrl.trim() }) });
    setGuardando(false);
    if (res.ok) { setEstTitulo(''); setEstImagenUrl(''); setMensajeAdmin('Estampa guardada.'); await cargarTodo(); }
  };

  const borrarRegistro = async (tabla: string, id: string) => {
    if (!window.confirm('¿Borrar este registro?')) return;
    await fetch(`${SUPABASE_URL}/rest/v1/${tabla}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: restHeaders });
    await cargarTodo();
  };

  const enviarResena = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resenaAutor.trim() || !resenaTexto.trim()) return;
    const nueva: ResenaCliente = { id: `rev-${Date.now()}`, autor: resenaAutor.trim(), estrellas: resenaEstrellas, comentario: resenaTexto.trim(), created_at: new Date().toISOString() };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/resenas_malu`, { method: 'POST', headers: restHeaders, body: JSON.stringify({ autor: nueva.autor, estrellas: nueva.estrellas, comentario: nueva.comentario }) });
    if (res.ok) await cargarTodo();
    else { const next = [nueva, ...resenas]; setResenas(next); localStorage.setItem(RESENAS_LOCAL_KEY, JSON.stringify(next)); }
    setResenaAutor(''); setResenaTexto(''); setResenaEstrellas(5); setEstadoResena('¡Gracias por tu calificación!');
  };

  const renderRedesPortada = () => (
    <div
      style={{
        position: redesLayout === 'libre' ? 'relative' : 'static',
        display: 'flex',
        flexDirection: redesLayout === 'fila' ? 'row' : 'column',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'center',
        gap: redesGap,
        transform: `translate(${portada.redesX}px, ${portada.redesY}px)`,
      }}
    >
      {portada.redes.map((red) => (
        <a
          key={red.id}
          href={red.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            textDecoration: 'none',
            color: '#fff',
            fontSize: 'clamp(18px, 2.4vw, 24px)',
            fontWeight: 900,
            transform: redesLayout === 'libre' ? `translate(${red.x || 0}px, ${red.y || 0}px)` : undefined,
          }}
        >
          <span style={{ width: red.size || 42, height: red.size || 42, borderRadius: '50%', display: 'grid', placeItems: 'center', background: red.colorHex }}>
            {esUrlImagen(red.icono) ? <img src={red.icono} alt={red.label} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /> : red.icono}
          </span>
          <span>{red.label}</span>
        </a>
      ))}
    </div>
  );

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
                {([['estampas', `Estampas (${estampas.length})`], ['productos', `Productos (${productos.length})`], ['estilos', 'Estilos y Vistas'], ['portada', 'Portada'], ['pedidos', `Pedidos (${pedidos.length})`]] as const).map(([k, lbl]) => (
                  <button key={k} type="button" onClick={() => { setAdminTab(k); setMensajeAdmin(''); }} style={{ padding: '9px 14px', borderRadius: 10, border: 'none', background: adminTab === k ? '#2563eb' : '#1e293b', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{lbl}</button>
                ))}
              </div>
              {mensajeAdmin && <div style={{ marginBottom: 12, color: '#fde047', fontWeight: 700 }}>{(subiendoFoto || guardando) ? '⏳ ' : ''}{mensajeAdmin}</div>}

              {adminTab === 'portada' && (
                <form onSubmit={guardarPortadaCompleta} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                    <input value={portada.titulo} onChange={(e) => setPortada({ ...portada, titulo: e.target.value })} placeholder="Título" style={inputDark} />
                    <input value={portada.subtitulo} onChange={(e) => setPortada({ ...portada, subtitulo: e.target.value })} placeholder="Subtítulo" style={inputDark} />
                  </div>

                  <div style={{ background: '#0f172a', padding: 12, borderRadius: 10, display: 'grid', gap: 10 }}>
                    <strong style={{ fontSize: 14 }}>Fondo de portada</strong>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {(['gradiente', 'color', 'imagen', 'video'] as const).map((tipo) => (
                        <button
                          key={tipo}
                          type="button"
                          onClick={() => setPortada((p) => ({ ...p, fondoTipo: tipo }))}
                          style={{ padding: '6px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 800, background: fondoTipo === tipo ? '#2563eb' : '#1e293b', color: '#fff' }}
                        >
                          {tipo === 'gradiente' ? 'Degradado' : tipo === 'color' ? 'Color sólido' : tipo === 'imagen' ? 'Imagen / fondo' : 'Video MP4'}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                      <label style={{ fontSize: 12, display: 'grid', gap: 4 }}>
                        Color principal
                        <input type="color" value={colorPortadaInicio} onChange={(e) => setPortada({ ...portada, colorPortadaInicio: e.target.value })} style={{ width: '100%', height: 38 }} />
                      </label>
                      <label style={{ fontSize: 12, display: 'grid', gap: 4 }}>
                        Color secundario
                        <input type="color" value={colorPortadaFin} onChange={(e) => setPortada({ ...portada, colorPortadaFin: e.target.value })} style={{ width: '100%', height: 38 }} />
                      </label>
                      <label style={{ fontSize: 12, display: 'grid', gap: 4 }}>
                        Fondo página
                        <input type="color" value={colorFondoPagina} onChange={(e) => setPortada({ ...portada, colorFondoPagina: e.target.value })} style={{ width: '100%', height: 38 }} />
                      </label>
                      <label style={{ fontSize: 12, display: 'grid', gap: 4 }}>
                        Texto página
                        <input type="color" value={colorTextoPagina} onChange={(e) => setPortada({ ...portada, colorTextoPagina: e.target.value })} style={{ width: '100%', height: 38 }} />
                      </label>
                      <label style={{ fontSize: 12, display: 'grid', gap: 4 }}>
                        Acento
                        <input type="color" value={colorAcento} onChange={(e) => setPortada({ ...portada, colorAcento: e.target.value })} style={{ width: '100%', height: 38 }} />
                      </label>
                    </div>

                    <div style={{ display: 'grid', gap: 8 }}>
                      <input value={portada.fondoImagenUrl || ''} onChange={(e) => setPortada({ ...portada, fondoImagenUrl: e.target.value })} placeholder="URL imagen de fondo (o subí abajo)" style={inputDark} />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              const url = await subirArchivoBucket(f, 'portada-fondo');
                              if (url) setPortada((p) => ({ ...p, fondoImagenUrl: url, fondoTipo: 'imagen' }));
                            }
                            e.currentTarget.value = '';
                          }}
                        />
                        {portada.fondoImagenUrl && (
                          <img src={portada.fondoImagenUrl} alt="Fondo portada" style={{ height: 54, borderRadius: 8, objectFit: 'cover' }} />
                        )}
                      </div>
                    </div>

                    <input value={videoPortadaUrl} onChange={(e) => setVideoPortadaUrl(e.target.value)} placeholder="URL video MP4" style={inputDark} />
                  </div>

                  <div style={{ background: '#0f172a', padding: 12, borderRadius: 10, display: 'grid', gap: 10 }}>
                    <strong style={{ fontSize: 14 }}>Logo y alineación</strong>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <select value={portada.alineacion} onChange={(e) => setPortada({ ...portada, alineacion: e.target.value as AlineacionPortada })} style={{ ...inputDark, width: 'auto' }}>
                        <option value="left">Izquierda</option>
                        <option value="center">Centro</option>
                        <option value="right">Derecha</option>
                      </select>
                      <select value={logoFormaActual} onChange={(e) => setPortada({ ...portada, logoForma: e.target.value as FormaLogo })} style={{ ...inputDark, width: 'auto' }}>
                        <option value="circulo">Círculo</option>
                        <option value="redondeado">Redondeado</option>
                        <option value="cuadrado">Cuadrado</option>
                        <option value="original">Original</option>
                      </select>
                      <input type="number" value={portada.logoX} onChange={(e) => setPortada({ ...portada, logoX: Number(e.target.value) || 0 })} placeholder="Logo X" style={{ ...inputDark, width: 110 }} />
                      <input type="number" value={portada.logoY} onChange={(e) => setPortada({ ...portada, logoY: Number(e.target.value) || 0 })} placeholder="Logo Y" style={{ ...inputDark, width: 110 }} />
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const url = await subirArchivoBucket(f, 'logo-portada');
                          if (url) setPortada((p) => ({ ...p, logoSrc: url }));
                        }
                        e.currentTarget.value = '';
                      }}
                    />
                  </div>

                  <div style={{ background: '#0f172a', padding: 12, borderRadius: 10, display: 'grid', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <strong style={{ fontSize: 14 }}>Redes (WhatsApp, Instagram, Facebook)</strong>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <select value={redesLayout} onChange={(e) => setPortada({ ...portada, redesLayout: e.target.value as LayoutRedes })} style={{ ...inputDark, width: 'auto' }}>
                          <option value="columna">Columna</option>
                          <option value="fila">Fila</option>
                          <option value="libre">Libre</option>
                        </select>
                        <input type="number" value={redesGap} onChange={(e) => setPortada({ ...portada, redesGap: Number(e.target.value) || 0 })} placeholder="Gap" style={{ ...inputDark, width: 90 }} />
                        <input type="number" value={portada.redesX} onChange={(e) => setPortada({ ...portada, redesX: Number(e.target.value) || 0 })} placeholder="X" style={{ ...inputDark, width: 90 }} />
                        <input type="number" value={portada.redesY} onChange={(e) => setPortada({ ...portada, redesY: Number(e.target.value) || 0 })} placeholder="Y" style={{ ...inputDark, width: 90 }} />
                      </div>
                    </div>

                    {portada.redes.map((red, idx) => (
                      <div key={red.id} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr 1fr 90px 80px auto', gap: 8, alignItems: 'center', background: '#1e293b', padding: 8, borderRadius: 8 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...portada.redes];
                              [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                              setPortada({ ...portada, redes: next });
                            }}
                          >↑</button>
                          <button
                            type="button"
                            disabled={idx === portada.redes.length - 1}
                            onClick={() => {
                              const next = [...portada.redes];
                              [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                              setPortada({ ...portada, redes: next });
                            }}
                          >↓</button>
                        </div>
                        <input value={red.label} onChange={(e) => setPortada({ ...portada, redes: portada.redes.map((r, i) => i === idx ? { ...r, label: e.target.value } : r) })} placeholder="Texto" style={inputDark} />
                        <input value={red.url} onChange={(e) => setPortada({ ...portada, redes: portada.redes.map((r, i) => i === idx ? { ...r, url: e.target.value } : r) })} placeholder="URL" style={inputDark} />
                        <input value={red.icono} onChange={(e) => setPortada({ ...portada, redes: portada.redes.map((r, i) => i === idx ? { ...r, icono: e.target.value } : r) })} placeholder="Icono" style={inputDark} />
                        <input type="color" value={red.colorHex} onChange={(e) => setPortada({ ...portada, redes: portada.redes.map((r, i) => i === idx ? { ...r, colorHex: e.target.value } : r) })} style={{ width: '100%', height: 36 }} />
                        <label style={{ fontSize: 11, cursor: 'pointer', background: '#0f172a', padding: '6px 8px', borderRadius: 6 }}>
                          Img
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                const url = await subirArchivoBucket(f, `red-${red.id}`);
                                if (url) setPortada((p) => ({ ...p, redes: p.redes.map((r, i) => i === idx ? { ...r, icono: url } : r) }));
                              }
                              e.currentTarget.value = '';
                            }}
                          />
                        </label>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                    <div style={{ background: '#0f172a', padding: 10, borderRadius: 10, display: 'grid', gap: 6 }}>
                      <strong style={{ fontSize: 13 }}>Dinosaurio izquierdo</strong>
                      {portada.dinoGrandeSrc && <img src={portada.dinoGrandeSrc} alt="Dino izquierdo" style={{ height: 64, objectFit: 'contain' }} />}
                      <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'dino-izq'); if (url) setPortada((p) => ({ ...p, dinoGrandeSrc: url })); } e.currentTarget.value = ''; }} />
                    </div>
                    <div style={{ background: '#0f172a', padding: 10, borderRadius: 10, display: 'grid', gap: 6 }}>
                      <strong style={{ fontSize: 13 }}>Dinosaurio derecho</strong>
                      {portada.dinoChicoSrc && <img src={portada.dinoChicoSrc} alt="Dino derecho" style={{ height: 64, objectFit: 'contain' }} />}
                      <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'dino-der'); if (url) setPortada((p) => ({ ...p, dinoChicoSrc: url })); } e.currentTarget.value = ''; }} />
                    </div>
                  </div>
                  <button type="submit" style={btnVerde}>Guardar portada</button>
                </form>
              )}

              {adminTab === 'productos' && (
                <div style={{ display: 'grid', gap: 12 }}>
                  <form onSubmit={guardarProducto} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre *" required style={inputDark} />
                    <select value={categoria} onChange={(e) => setCategoria(e.target.value as Exclude<Categoria, 'Todos'>)} style={inputDark}>{CATEGORIAS_PROD.map((c) => <option key={c} value={c}>{c}</option>)}</select>
                    <input value={precio} onChange={(e) => setPrecio(e.target.value)} placeholder="Precio (opcional)" style={inputDark} />
                    <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={2} placeholder="Descripción" style={inputDark} />
                    <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'producto'); if (url) setImagenUrl(url); } }} />
                    <button type="submit" style={btnVerde}>{editProdId ? 'Guardar cambios' : 'Guardar producto'}</button>
                  </form>
                  {productos.map((p) => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1e293b', padding: 10, borderRadius: 10 }}>
                      <div style={{ flex: 1 }}><strong>{p.nombre}</strong> · {p.categoria}</div>
                      <button type="button" onClick={() => { setEditProdId(p.id); setNombre(p.nombre); setCategoria(p.categoria); setDescripcion(p.descripcion); setPrecio(p.precio || ''); setImagenUrl(p.imagen_url || ''); }} style={btnAzul}>Editar</button>
                      <button type="button" onClick={() => borrarRegistro('productos', p.id)} style={btnRojo}>Borrar</button>
                    </div>
                  ))}
                </div>
              )}

              {adminTab === 'estampas' && (
                <form onSubmit={guardarEstampa} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                  <input value={estTitulo} onChange={(e) => setEstTitulo(e.target.value)} placeholder="Título *" required style={inputDark} />
                  <select value={estGrupo} onChange={(e) => setEstGrupo(e.target.value as GrupoEstampa)} style={inputDark}><option value="Semitono">{etiquetasGrupos.Semitono}</option><option value="Entera">{etiquetasGrupos.Entera}</option></select>
                  <select value={estSubseccion} onChange={(e) => setEstSubseccion(e.target.value)} style={inputDark}>{subsecciones.filter((s) => s.grupo === estGrupo).map((s) => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}</select>
                  <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'estampa'); if (url) setEstImagenUrl(url); } }} />
                  <button type="submit" style={btnVerde}>Guardar estampa</button>
                </form>
              )}

              {adminTab === 'estilos' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <div style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: 16 }}>1. Fotos base del visor (solo mockup)</h3>
                        <div style={{ fontSize: 12, color: '#94a3b8' }}>Carga las 4 vistas del estilo seleccionado sin agregar talles ni duplicar nombres.</div>
                      </div>
                      <select value={estiloAdminFotos} onChange={(e) => setEstiloAdminFotos(e.target.value)} style={{ ...inputDark, width: 'auto', minWidth: 220 }}>
                        {estilosDisponibles.map((est) => <option key={est} value={est}>{est}</option>)}
                      </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
                      {VISTAS_REMERA.map((v) => {
                        const actualUrl = fotosEstilos[estiloAdminFotos]?.[v.id] || '';
                        return (
                          <div key={v.id} style={{ background: '#0f172a', padding: 10, borderRadius: 10, display: 'grid', gap: 8 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <strong>{v.label}</strong>
                              {actualUrl && (
                                <button type="button" onClick={() => setFotoEstiloVista(estiloAdminFotos, v.id, '')} style={{ ...btnRojo, padding: '3px 8px', fontSize: 11 }}>Quitar</button>
                              )}
                            </div>
                            {actualUrl && (
                              <img src={actualUrl} alt={`${estiloAdminFotos} ${v.label}`} style={{ width: '100%', height: 92, objectFit: 'contain', background: '#1e293b', borderRadius: 8 }} />
                            )}
                            <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, `remera-${estiloAdminFotos}-${v.id}`); if (url) await setFotoEstiloVista(estiloAdminFotos, v.id, url); } e.currentTarget.value = ''; }} />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <form onSubmit={guardarOAgregarVariante} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 16 }}>{editVarId ? '2. Editar estilo / talle' : '2. Agregar estilo / talle nuevo'}</h3>
                      {editVarId && <button type="button" onClick={() => { setEditVarId(null); setVarTalle(''); }} style={btnSecundario}>Cancelar edición</button>}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
                      <input value={varEstilo} onChange={(e) => setVarEstilo(e.target.value)} placeholder="Estilo" style={inputDark} />
                      <input value={varTalle} onChange={(e) => setVarTalle(e.target.value)} placeholder="Talle" style={inputDark} />
                      <select value={varSilueta} onChange={(e) => setVarSilueta(e.target.value as SiluetaBase)} style={inputDark}><option value="clasico">Clásica</option><option value="oversize">Oversize</option><option value="mujer">Mujer</option><option value="baby">Baby tee</option><option value="nino">Niño</option></select>
                      <input type="number" value={varAncho} onChange={(e) => setVarAncho(e.target.value)} placeholder="Torso cm" style={inputDark} />
                      <input type="number" value={varLargo} onChange={(e) => setVarLargo(e.target.value)} placeholder="Largo cm" style={inputDark} />
                    </div>
                    <button type="submit" style={btnVerde}>{editVarId ? 'Guardar cambios del talle' : 'Agregar estilo / talle'}</button>
                  </form>

                  <div style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 16 }}>3. Estilos y talles guardados ({variantes.length})</h3>
                      <button type="button" onClick={limpiarDuplicadosVariantes} style={btnSecundario}>Limpiar duplicados</button>
                    </div>
                    {variantes.map((v) => (
                      <div key={v.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, background: '#0f172a', padding: '10px 12px', borderRadius: 10, flexWrap: 'wrap' }}>
                        <div style={{ fontSize: 13 }}>
                          <strong>{v.estilo}</strong> · Talle <strong>{v.talle}</strong> · {v.ancho_cm}×{v.largo_cm} cm
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" onClick={() => { setEditVarId(v.id); setVarEstilo(v.estilo); setVarTalle(v.talle); setVarSilueta(v.silueta); setVarAncho(String(v.ancho_cm)); setVarLargo(String(v.largo_cm)); setVarPrecio(String(v.precio_remera)); }} style={btnAzul}>Editar</button>
                          <button type="button" onClick={() => borrarVariante(v.id)} style={btnRojo}>Borrar</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'pedidos' && pedidos.map((p) => (
                <div key={p.id} style={{ background: '#1e293b', padding: 12, borderRadius: 10, marginBottom: 8 }}>
                  <strong>{p.estampa_titulo}</strong> — {p.talle} · {p.color_remera} · <strong>A cotizar</strong>
                  {p.nota && <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 4 }}>{p.nota}</div>}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', background: colorFondoPagina, color: colorTextoPagina, minHeight: '100vh' }}>
      <header
        style={{
          position: 'relative',
          overflow: 'hidden',
          background:
            fondoTipo === 'color'
              ? colorPortadaInicio
              : `linear-gradient(135deg, ${colorPortadaInicio} 0%, ${colorPortadaFin} 100%)`,
          color: '#fff',
          padding: '28px 16px 34px',
        }}
      >
        {fondoTipo === 'video' && videoPortadaUrl && (
          <video
            src={videoPortadaUrl}
            autoPlay
            muted
            loop
            playsInline
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45, pointerEvents: 'none' }}
          />
        )}
        {fondoTipo === 'imagen' && portada.fondoImagenUrl && (
          <img
            src={portada.fondoImagenUrl}
            alt=""
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45, pointerEvents: 'none' }}
          />
        )}
        <div style={{ position: 'relative', maxWidth: 1120, margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: portada.alineacion === 'left' ? 'flex-start' : portada.alineacion === 'right' ? 'flex-end' : 'center', textAlign: portada.alineacion }}>
            <img src={logoActualSrc} alt="Malu personalizados" style={{ ...logoFormaStyle(logoFormaActual, 'clamp(160px, 22vw, 220px)'), transform: `translate(${portada.logoX}px, ${portada.logoY}px)` }} />
            <h1 style={{ margin: '12px 0 4px', fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 900 }}>{portada.titulo}</h1>
            <p style={{ margin: '0 0 14px', fontSize: 13, color: '#dbeafe', fontWeight: 600 }}>{portada.subtitulo}</p>
            {renderRedesPortada()}
          </div>
          <DinoDialogoBanner
            pasos={dialogosDino}
            dinoGrandeSrc={portada.dinoGrandeSrc}
            dinoChicoSrc={portada.dinoChicoSrc}
            audioActivo={audioActivo}
            modoVoz={modoVoz}
            onChangeModoVoz={setModoVoz}
            onToggleAudio={() => setAudioActivo((v) => !v)}
            onIrEstampas={() => setSeccion('Estampas')}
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
                  return (
                    <article key={prod.id} style={{ background: '#fff', color: '#0f172a', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                      <button type="button" onClick={() => setProductoModal(prod)} style={{ height: 210, width: '100%', padding: 0, border: 'none', background: '#f8fafc', position: 'relative', cursor: 'zoom-in' }}>
                        {prod.imagen_url ? <img src={prod.imagen_url} alt={prod.nombre} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>{prod.categoria}</span>}
                        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', gap: 6 }}>
                          {badges.principal && <span style={{ background: '#f97316', color: '#fff', fontSize: 11, fontWeight: 900, padding: '4px 10px', borderRadius: 999 }}>{badges.principal}</span>}
                          {badges.descuento && <span style={{ background: '#dc2626', color: '#fff', fontSize: 11, fontWeight: 900, padding: '4px 10px', borderRadius: 999 }}>{badges.descuento}</span>}
                        </div>
                      </button>
                      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>{prod.nombre}</h2>
                        <p style={{ margin: '0 0 8px', fontSize: 13, color: '#475569', flex: 1, display: expandida ? 'block' : '-webkit-box', WebkitLineClamp: expandida ? undefined : 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{prod.descripcion}</p>
                        {(prod.descripcion || '').length > 130 && <button type="button" onClick={() => setDescExpandidaIds((p) => ({ ...p, [prod.id]: !p[prod.id] }))} style={{ alignSelf: 'flex-start', background: 'transparent', border: 'none', padding: '0 0 10px', color: colorAcento, fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{expandida ? 'Ver menos' : 'Ver descripción completa'}</button>}
                        {prod.precio && <div style={{ fontSize: 19, fontWeight: 900, color: colorAcento, marginBottom: 10 }}>{prod.precio}</div>}
                        <a href={waLink(`Hola MA LU! Consulto por ${prod.nombre}.`)} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textAlign: 'center', padding: 10, borderRadius: 10, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 900, fontSize: 13 }}>Consultar por WhatsApp</a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', flexDirection: esMobile ? 'column' : 'row', gap: 22, alignItems: 'flex-start' }}>
            <div style={{ flex: '1 1 420px', width: '100%', order: esMobile ? 1 : 2 }}>
              <VisorRemera
                colorAcento={colorAcento}
                variantes={variantes}
                colores={colores}
                fotosEstilos={fotosEstilos}
                guiaTallesUrl={guiaTallesUrl}
                whatsappNumero={WHATSAPP_NUMERO}
                mailWebhookUrl={mailWebhookUrl}
                supabaseUrl={SUPABASE_URL}
                supabaseKey={SUPABASE_KEY}
                storageBucket={STORAGE_BUCKET}
                onPedidoGuardado={cargarTodo}
                agregarEstampaTrigger={agregarEstampaTrigger}
              />
            </div>

            <div style={{ flex: '1 1 360px', width: '100%', order: esMobile ? 2 : 1 }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                {(['Semitono', 'Entera'] as const).map((g) => <button key={g} type="button" onClick={() => { setGrupoFiltro(g); setSubseccionFiltro('Todas'); }} style={{ padding: '9px 18px', borderRadius: 999, border: `2px solid ${colorAcento}`, background: grupoFiltro === g ? colorAcento : '#fff', color: grupoFiltro === g ? '#fff' : colorAcento, fontWeight: 900, cursor: 'pointer' }}>{etiquetasGrupos[g]}</button>)}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {['Todas', ...subseccionesDelGrupo.map((s) => s.nombre)].map((sub) => <button key={sub} type="button" onClick={() => setSubseccionFiltro(sub)} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: subseccionFiltro === sub ? '#0f172a' : '#fff', color: subseccionFiltro === sub ? '#fff' : '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{sub}</button>)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
                {estampasFiltradas.map((est) => (
                  <button
                    key={est.id}
                    type="button"
                    onClick={() => setAgregarEstampaTrigger((prev) => ({ seq: (prev?.seq || 0) + 1, vista: 'frente', titulo: est.titulo, imagenUrl: est.imagen_url }))}
                    style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 14, padding: 8, cursor: 'pointer', height: 148, display: 'grid', placeItems: 'center' }}
                  >
                    {est.imagen_url ? <img src={est.imagen_url} alt={est.titulo} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>{est.titulo}</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <section style={{ marginTop: 40, background: '#fff', color: '#0f172a', border: '1px solid #cbd5e1', borderRadius: 18, padding: 22, display: 'grid', gap: 16 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, color: colorAcento }}>Opiniones de clientes</h2>
            <div style={{ fontSize: 13, color: '#475569', fontWeight: 700 }}>★ {promedioEstrellas} promedio · {resenas.length} reseñas</div>
          </div>
          <form onSubmit={enviarResena} style={{ display: 'grid', gap: 10, background: '#f8fafc', padding: 14, borderRadius: 12 }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <input value={resenaAutor} onChange={(e) => setResenaAutor(e.target.value)} placeholder="Tu nombre *" required style={{ ...selectLight, flex: 1, minWidth: 180 }} />
              <Estrellas valor={resenaEstrellas} onChange={setResenaEstrellas} />
            </div>
            <textarea value={resenaTexto} onChange={(e) => setResenaTexto(e.target.value)} rows={2} placeholder="Contanos qué te pareció *" required style={selectLight} />
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button type="submit" style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: colorAcento, color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Publicar reseña</button>
              {estadoResena && <span style={{ fontSize: 13, fontWeight: 700, color: '#16a34a' }}>{estadoResena}</span>}
            </div>
          </form>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {resenas.map((r) => (
              <article key={r.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><strong style={{ fontSize: 14 }}>{r.autor}</strong><Estrellas valor={r.estrellas} /></div>
                <p style={{ margin: 0, fontSize: 13, color: '#334155' }}>{r.comentario}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      {productoModal && (
        <div onClick={() => setProductoModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(2,6,23,0.78)', zIndex: 999, display: 'grid', placeItems: 'center', padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', color: '#0f172a', borderRadius: 18, maxWidth: 780, width: '100%', padding: 20, display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0, fontSize: 20, color: colorAcento }}>{productoModal.nombre}</h2>
              <button type="button" onClick={() => setProductoModal(null)} style={{ border: 'none', background: '#0f172a', color: '#fff', borderRadius: 8, padding: '6px 12px', fontWeight: 800, cursor: 'pointer' }}>Cerrar ✕</button>
            </div>
            {productoModal.imagen_url && <img src={productoModal.imagen_url} alt={productoModal.nombre} style={{ width: '100%', maxHeight: 390, objectFit: 'contain' }} />}
            <p style={{ margin: 0, fontSize: 14, color: '#334155' }}>{productoModal.descripcion}</p>
          </div>
        </div>
      )}

      <footer style={{ background: colorPortadaFin, color: '#e2e8f0', padding: '26px 16px', textAlign: 'center', fontSize: 14 }}>
        <div style={{ fontWeight: 900, color: '#fff' }}>MA LU · Indumentaria personalizada</div>
        <div style={{ margin: '6px 0 12px' }}>Galería Panamericana · Calle 8 N° 774 · La Plata</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" style={{ padding: '8px 14px', borderRadius: 8, background: '#fff', color: colorAcento, textDecoration: 'none', fontWeight: 800, fontSize: 13 }}>Google Maps</a>
          <button type="button" onClick={() => setMostrarAdmin(true)} style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.14)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>Admin</button>
        </div>
      </footer>
    </div>
  );
}

const selectLight: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14, background: '#fff', color: '#0f172a' };
const inputDark: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #475569', background: '#0f172a', color: '#f8fafc', fontSize: 14 };
const btnVerde: React.CSSProperties = { width: '100%', padding: 11, borderRadius: 10, border: 'none', background: '#22c55e', color: '#052e16', fontWeight: 900, cursor: 'pointer' };
const btnSecundario: React.CSSProperties = { padding: '8px 14px', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #475569', cursor: 'pointer' };
const btnAzul: React.CSSProperties = { background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' };
const btnRojo: React.CSSProperties = { background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' };
