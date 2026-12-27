import { useEffect, useMemo, useRef, useState } from 'react';

type Categoria = 'Todos' | 'Bebés' | 'Niños' | 'Damas' | 'Adultos';
type SeccionPrincipal = 'Tienda' | 'Estampas';
type GrupoEstampa = 'Semitono' | 'Entera';
type SiluetaBase = 'clasico' | 'oversize' | 'mujer' | 'baby' | 'nino';

interface Producto {
  id: string;
  nombre: string;
  categoria: Exclude<Categoria, 'Todos'>;
  descripcion: string;
  precio?: string;
  badge?: string;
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
  { id: 'demo-1', nombre: 'Body personalizado', categoria: 'Bebés', descripcion: 'Algodón suave con estampa a elección.', badge: 'Más pedido' },
  { id: 'demo-2', nombre: 'Remera infantil personalizada', categoria: 'Niños', descripcion: 'Cómics, series, fútbol o la idea que quieras.', badge: 'Personalizable' },
  { id: 'demo-3', nombre: 'Remera de dama personalizada', categoria: 'Damas', descripcion: 'Corte cómodo y estampas exclusivas a pedido.' },
  { id: 'demo-4', nombre: 'Remera adulto personalizada', categoria: 'Adultos', descripcion: 'Estampas en DTF sobre algodón de calidad.', badge: 'A medida' },
];

const RESENAS_LOCAL_KEY = 'malu_resenas_v1';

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
  txt
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .toLowerCase();

const resumirErrorHttp = (status: number, raw: string) => {
  const limpio = raw.trim();
  if (limpio.startsWith('<!DOCTYPE') || limpio.startsWith('<html')) {
    return `HTTP ${status} de Supabase Storage (fallo temporal del servidor, reintentá en unos minutos).`;
  }
  return limpio.slice(0, 220);
};

const quitarFondoImagen = async (src: string, tolerancia: number): Promise<string> => {
  return new Promise((resolve) => {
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

      const corners = [
        0,
        (canvas.width - 1) * 4,
        (canvas.height - 1) * canvas.width * 4,
        ((canvas.height - 1) * canvas.width + (canvas.width - 1)) * 4,
      ];
      let rBg = 0, gBg = 0, bBg = 0, count = 0;
      for (const idx of corners) {
        if (data[idx + 3] > 20) {
          rBg += data[idx];
          gBg += data[idx + 1];
          bBg += data[idx + 2];
          count++;
        }
      }
      if (count === 0) return resolve(src);
      rBg /= count; gBg /= count; bBg /= count;

      const limite = tolerancia * 2.2;
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a === 0) continue;
        const dist = Math.hypot(data[i] - rBg, data[i + 1] - gBg, data[i + 2] - bBg);
        if (dist <= limite) data[i + 3] = 0;
        else if (dist <= limite * 1.35) {
          data[i + 3] = Math.round(a * ((dist - limite) / (limite * 0.35)));
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
};

function SiluetaRemera({ silueta, colorHex, anchoCm, largoCm }: { silueta: SiluetaBase; colorHex: string; anchoCm: number; largoCm: number }) {
  const isLight = colorHex.toLowerCase() === '#f8fafc' || colorHex.toLowerCase() === '#ffffff';
  const stroke = isLight ? '#64748b' : 'rgba(15,23,42,0.48)';
  const vbW = 360;
  const ratio = Math.max(0.85, Math.min(1.45, (largoCm || 74) / Math.max(40, anchoCm || 54)));
  const vbH = Math.round(285 * ratio);
  const torsoLeft = 90;
  const torsoRight = 270;
  const mangaExt = silueta === 'oversize' ? 20 : silueta === 'baby' ? 54 : 36;
  const mangaYTop = Math.round(vbH * 0.16);
  const mangaYBot = Math.round(vbH * 0.33);
  const axilaY = Math.round(vbH * 0.35);
  const ruedoY = silueta === 'baby' ? Math.round(vbH * 0.72) : vbH - 14;
  const cintura = silueta === 'mujer' ? -10 : 0;
  const gradId = `remera-luz-${silueta}`;
  const neckId = `remera-cuello-${silueta}`;

  const pathD = `
    M 142 22 Q 180 ${silueta === 'mujer' ? 54 : 45} 218 22
    L ${vbW - mangaExt} ${mangaYTop} L ${vbW - (mangaExt - 22)} ${mangaYBot}
    L ${torsoRight} ${axilaY} L ${torsoRight + cintura} ${ruedoY}
    Q 180 ${ruedoY + 10} ${torsoLeft - cintura} ${ruedoY}
    L ${torsoLeft} ${axilaY} L ${mangaExt - 22} ${mangaYBot} L ${mangaExt} ${mangaYTop} Z
  `;

  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} style={{ width: '100%', height: '100%', display: 'block' }} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id={neckId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={pathD} fill={colorHex} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
      <path d={pathD} fill={`url(#${gradId})`} pointerEvents="none" />
      <path d="M 140 22 Q 180 56 220 22" fill="none" stroke={isLight ? '#475569' : 'rgba(255,255,255,0.24)'} strokeWidth="7" strokeLinecap="round" />
      <path d="M 146 25 Q 180 50 214 25" fill={`url(#${neckId})`} opacity="0.55" />
    </svg>
  );
}

function Estrellas({ valor, onChange }: { valor: number; onChange?: (n: number) => void }) {
  return (
    <div style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(n)}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            fontSize: onChange ? 22 : 15,
            lineHeight: 1,
            color: n <= valor ? '#facc15' : '#94a3b8',
            cursor: onChange ? 'pointer' : 'default',
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function App() {
  const [seccion, setSeccion] = useState<SeccionPrincipal>('Tienda');
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria>('Todos');

  const [productos, setProductos] = useState<Producto[]>([]);
  const [estampas, setEstampas] = useState<Estampa[]>([]);
  const [subsecciones, setSubsecciones] = useState<SubseccionEstampa[]>(SUBSECCIONES_DEFAULT);
  const [variantes, setVariantes] = useState<VarianteRemera[]>(VARIANTES_DEFAULT);
  const [colores, setColores] = useState<ColorRemera[]>(COLORES_DEFAULT);
  const [fotosEstilos, setFotosEstilos] = useState<Record<string, string>>({});
  const [videoPortadaUrl, setVideoPortadaUrl] = useState('');
  const [guiaTallesUrl, setGuiaTallesUrl] = useState('');
  const [mailWebhookUrl, setMailWebhookUrl] = useState('');
  const [precioPorCm2, setPrecioPorCm2] = useState(6);
  const [pedidos, setPedidos] = useState<PedidoGuardado[]>([]);
  const [resenas, setResenas] = useState<ResenaCliente[]>([]);
  const [cargando, setCargando] = useState(true);

  const [grupoFiltro, setGrupoFiltro] = useState<GrupoEstampa>('Semitono');
  const [subseccionFiltro, setSubseccionFiltro] = useState<string>('Todas');

  // Reseñas clientes
  const [resenaAutor, setResenaAutor] = useState('');
  const [resenaEstrellas, setResenaEstrellas] = useState(5);
  const [resenaTexto, setResenaTexto] = useState('');
  const [estadoResena, setEstadoResena] = useState('');

  // Visor cliente
  const [estampaSelId, setEstampaSelId] = useState<string>('');
  const [estampaPropiaUrl, setEstampaPropiaUrl] = useState<string>('');
  const [toleranciaFondo, setToleranciaFondo] = useState(38);
  const [procesandoFondo, setProcesandoFondo] = useState(false);
  const [ratioImg, setRatioImg] = useState<number>(1);
  const [estiloActivo, setEstiloActivo] = useState<string>('Clásica');
  const [varianteId, setVarianteId] = useState<string>(VARIANTES_DEFAULT[2].id);
  const [colorNombre, setColorNombre] = useState<string>(COLORES_DEFAULT[0].nombre);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(-4);
  const [anchoEstampaCm, setAnchoEstampaCm] = useState(28);
  const [altoEstampaCm, setAltoEstampaCm] = useState(28);
  const [bloquearProporcion, setBloquearProporcion] = useState(true);
  const [clienteContacto, setClienteContacto] = useState('');
  const [notaPedido, setNotaPedido] = useState('');
  const [estadoPedido, setEstadoPedido] = useState('');
  const [verGuiaTalles, setVerGuiaTalles] = useState(false);

  const [zoomVisor, setZoomVisor] = useState(1);
  const [lupaActiva, setLupaActiva] = useState(false);
  const [lupaPos, setLupaPos] = useState({ x: 50, y: 50, visible: false });

  const visorRef = useRef<HTMLDivElement | null>(null);
  const [visorBox, setVisorBox] = useState({ width: 440, height: 420 });

  // Admin
  const [mostrarAdmin, setMostrarAdmin] = useState(() => typeof window !== 'undefined' && window.location.hash === '#admin');
  const [adminTab, setAdminTab] = useState<'estampas' | 'productos' | 'estilos' | 'portada' | 'pedidos'>('estampas');
  const [autenticado, setAutenticado] = useState(false);
  const [claveInput, setClaveInput] = useState('');
  const [errorClave, setErrorClave] = useState('');

  // Form producto
  const [editProdId, setEditProdId] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<Exclude<Categoria, 'Todos'>>('Bebés');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [badge, setBadge] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  // Form estampa + carpetas
  const [estTitulo, setEstTitulo] = useState('');
  const [estGrupo, setEstGrupo] = useState<GrupoEstampa>('Semitono');
  const [estSubseccion, setEstSubseccion] = useState('Remera negra');
  const [estImagenUrl, setEstImagenUrl] = useState('');
  const [carpetaNombre, setCarpetaNombre] = useState('');
  const [carpetaRenombrarId, setCarpetaRenombrarId] = useState<string | null>(null);
  const [carpetaRenombrarTexto, setCarpetaRenombrarTexto] = useState('');
  const [seleccionEstampas, setSeleccionEstampas] = useState<string[]>([]);
  const [destinoLoteGrupo, setDestinoLoteGrupo] = useState<GrupoEstampa>('Semitono');
  const [destinoLoteCarpeta, setDestinoLoteCarpeta] = useState('Futbolistas');

  // Form variantes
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
          if (cfgs[0].fotos_estilos_json && typeof cfgs[0].fotos_estilos_json === 'object') {
            setFotosEstilos(cfgs[0].fotos_estilos_json);
          }
          setVideoPortadaUrl(cfgs[0].video_portada_url || '');
          setGuiaTallesUrl(cfgs[0].guia_talles_url || '');
          setMailWebhookUrl(cfgs[0].mail_webhook_url || '');
        }
      }
      if (rPed.ok) setPedidos(await rPed.json());
      if (rRes.ok) {
        setResenas(await rRes.json());
      } else {
        const local = localStorage.getItem(RESENAS_LOCAL_KEY);
        if (local) setResenas(JSON.parse(local));
      }
    } finally {
      setCargando(false);
    }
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

  const estilosDisponibles = useMemo(() => Array.from(new Set(variantes.map((v) => v.estilo))), [variantes]);
  const variantesDelEstilo = useMemo(() => variantes.filter((v) => v.estilo === estiloActivo), [variantes, estiloActivo]);
  const varianteActual = useMemo(
    () => variantes.find((v) => v.id === varianteId) || variantesDelEstilo[0] || variantes[0] || VARIANTES_DEFAULT[0],
    [variantes, variantesDelEstilo, varianteId]
  );
  const colorActual = useMemo(() => colores.find((c) => c.nombre === colorNombre) || colores[0] || COLORES_DEFAULT[0], [colores, colorNombre]);
  const subseccionesDelGrupo = useMemo(() => subsecciones.filter((s) => s.grupo === grupoFiltro), [subsecciones, grupoFiltro]);
  const estampasFiltradas = useMemo(
    () => estampas.filter((e) => e.tipo === grupoFiltro && (subseccionFiltro === 'Todas' || e.subseccion === subseccionFiltro)),
    [estampas, grupoFiltro, subseccionFiltro]
  );
  const estampaActual = useMemo(() => estampas.find((e) => e.id === estampaSelId) || estampasFiltradas[0] || estampas[0], [estampas, estampasFiltradas, estampaSelId]);
  const imagenVisor = estampaPropiaUrl || estampaActual?.imagen_url || '';

  const promedioEstrellas = useMemo(() => {
    if (resenas.length === 0) return '5.0';
    const sum = resenas.reduce((acc, r) => acc + (Number(r.estrellas) || 5), 0);
    return (sum / resenas.length).toFixed(1);
  }, [resenas]);

  useEffect(() => {
    if (!imagenVisor) return;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        const ratio = img.naturalHeight / img.naturalWidth;
        setRatioImg(ratio);
        setAltoEstampaCm((prev) => (bloquearProporcion ? Number(Math.min(varianteActual.largo_cm, Math.max(8, anchoEstampaCm * ratio)).toFixed(1)) : prev));
      }
    };
    img.src = imagenVisor;
  }, [imagenVisor]);

  const torsoAnchoCm = Math.max(25, varianteActual.ancho_cm);
  const torsoLargoCm = Math.max(30, varianteActual.largo_cm);
  const maxAnchoEstampaCm = Math.max(14, torsoAnchoCm - 2);
  const maxAltoEstampaCm = Math.max(16, torsoLargoCm - 6);
  const anchoRealCm = Math.min(maxAnchoEstampaCm, Math.max(8, anchoEstampaCm));
  const altoRealCm = Math.min(maxAltoEstampaCm, Math.max(8, bloquearProporcion ? anchoRealCm * ratioImg : altoEstampaCm));

  const factorMangaTotal = varianteActual.silueta === 'oversize' ? 1.66 : 1.54;
  const pxPorCm = Math.max(1.5, Math.min(Math.max(240, visorBox.width - 32) / (torsoAnchoCm * factorMangaTotal), Math.max(300, visorBox.height - 68) / torsoLargoCm));
  const torsoAnchoPx = Math.round(torsoAnchoCm * pxPorCm);
  const remeraAnchoPx = Math.round(torsoAnchoPx * factorMangaTotal);
  const remeraLargoPx = Math.round(torsoLargoCm * pxPorCm);
  const estampaAnchoPx = Math.round(anchoRealCm * pxPorCm);
  const estampaAltoPx = Math.round(altoRealCm * pxPorCm);
  const offsetXPx = (posX / 25) * Math.max(0, (torsoAnchoPx - estampaAnchoPx) * 0.48);
  const offsetYPx = (posY / 25) * Math.max(0, (remeraLargoPx - estampaAltoPx) * 0.34);

  const precioEstampaCalc = Math.round((anchoRealCm * altoRealCm * precioPorCm2) / 500) * 500;
  const precioTotal = (Number(varianteActual.precio_remera) || 0) + precioEstampaCalc;
  const medidaResumen = `${anchoRealCm.toFixed(1)} × ${altoRealCm.toFixed(1)} cm`;
  const fotoEstiloActual = fotosEstilos[varianteActual.estilo] || '';

  const productosVisibles = productos.length > 0 ? productos : PRODUCTOS_DEMO;
  const productosFiltrados = useMemo(
    () => (categoriaActiva === 'Todos' ? productosVisibles : productosVisibles.filter((p) => p.categoria === categoriaActiva)),
    [categoriaActiva, productosVisibles]
  );

  const subirArchivoBucket = async (file: File, prefijo: string): Promise<string | null> => {
    setSubiendoFoto(true);
    setMensajeAdmin('Subiendo archivo...');
    try {
      const ext = file.name.split('.').pop() || 'png';
      const fileName = `${limpiarClave(prefijo) || 'archivo'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${limpiarClave(ext) || 'png'}`;
      const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${fileName}`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          'Content-Type': file.type || 'application/octet-stream',
          'x-upsert': 'true',
        },
        body: file,
      });
      if (!res.ok) throw new Error(resumirErrorHttp(res.status, await res.text()));
      setMensajeAdmin('Archivo subido.');
      return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`;
    } catch (e: any) {
      setMensajeAdmin(`Error al subir: ${e?.message || 'revisá el bucket'}`);
      return null;
    } finally {
      setSubiendoFoto(false);
    }
  };

  const guardarVariantes = async (lista: VarianteRemera[]) => {
    setVariantes(lista);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, {
      method: 'PATCH', headers: restHeaders, body: JSON.stringify({ variantes_json: lista }),
    });
    setMensajeAdmin(res.ok ? 'Estilos y talles guardados.' : 'Error al guardar variantes.');
  };

  const guardarColores = async (lista: ColorRemera[]) => {
    setColores(lista);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, {
      method: 'PATCH', headers: restHeaders, body: JSON.stringify({ colores_json: lista }),
    });
    setMensajeAdmin(res.ok ? 'Colores guardados.' : 'Error al guardar colores.');
  };

  const guardarFotosEstilos = async (mapa: Record<string, string>) => {
    setFotosEstilos(mapa);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, {
      method: 'PATCH', headers: restHeaders, body: JSON.stringify({ fotos_estilos_json: mapa }),
    });
    setMensajeAdmin(res.ok ? 'Foto de remera guardada.' : 'Error al guardar foto de estilo.');
  };

  const guardarVideoPortada = async (url: string) => {
    setVideoPortadaUrl(url);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, {
      method: 'PATCH', headers: restHeaders, body: JSON.stringify({ video_portada_url: url }),
    });
    setMensajeAdmin(res.ok ? 'Video de portada guardado.' : 'Error al guardar video (revisá SQL).');
  };

  const guardarOAgregarVariante = async (e: React.FormEvent) => {
    e.preventDefault();
    const nuevoEstilo = varEstilo.trim();
    const nuevoTalle = varTalle.trim();
    if (!nuevoEstilo || !nuevoTalle) return;

    if (editVarId) {
      const previa = variantes.find((v) => v.id === editVarId);
      await guardarVariantes(variantes.map((v) => (v.id === editVarId ? { ...v, estilo: nuevoEstilo, talle: nuevoTalle, silueta: varSilueta, ancho_cm: Number(varAncho) || 54, largo_cm: Number(varLargo) || 72, precio_remera: Number(varPrecio) || 0 } : v)));
      if (previa && previa.estilo !== nuevoEstilo && fotosEstilos[previa.estilo] && !fotosEstilos[nuevoEstilo]) {
        const next = { ...fotosEstilos, [nuevoEstilo]: fotosEstilos[previa.estilo] };
        delete next[previa.estilo];
        await guardarFotosEstilos(next);
      }
      setEditVarId(null);
      setVarTalle('');
      return;
    }
    setVarTalle('');
    await guardarVariantes([...variantes, { id: `var-${Date.now()}`, estilo: nuevoEstilo, talle: nuevoTalle, silueta: varSilueta, ancho_cm: Number(varAncho) || 54, largo_cm: Number(varLargo) || 72, precio_remera: Number(varPrecio) || 0 }]);
  };

  const guardarConfigExtra = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, {
      method: 'PATCH', headers: restHeaders, body: JSON.stringify({ guia_talles_url: guiaTallesUrl.trim(), mail_webhook_url: mailWebhookUrl.trim(), video_portada_url: videoPortadaUrl.trim() }),
    });
    setMensajeAdmin(res.ok ? 'Configuración guardada.' : 'Error al guardar.');
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setGuardando(true);
    const payload = { nombre: nombre.trim(), categoria, descripcion: descripcion.trim(), precio: precio.trim(), badge: badge.trim(), imagen_url: imagenUrl.trim() };
    const res = await fetch(editProdId ? `${SUPABASE_URL}/rest/v1/productos?id=eq.${encodeURIComponent(editProdId)}` : `${SUPABASE_URL}/rest/v1/productos`, {
      method: editProdId ? 'PATCH' : 'POST', headers: { ...restHeaders, Prefer: 'return=representation' }, body: JSON.stringify(payload),
    });
    setGuardando(false);
    if (res.ok) {
      setEditProdId(null); setNombre(''); setDescripcion(''); setPrecio(''); setBadge(''); setImagenUrl('');
      setMensajeAdmin('Producto guardado.'); await cargarTodo();
    }
  };

  const guardarEstampa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estTitulo.trim()) return;
    setGuardando(true);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/estampas`, {
      method: 'POST', headers: { ...restHeaders, Prefer: 'return=representation' },
      body: JSON.stringify({ titulo: estTitulo.trim(), tipo: estGrupo, subseccion: estSubseccion, precio_base: 0, imagen_url: estImagenUrl.trim() }),
    });
    setGuardando(false);
    if (res.ok) {
      setEstTitulo(''); setEstImagenUrl(''); setMensajeAdmin('Estampa guardada en la carpeta.'); await cargarTodo();
    }
  };

  const crearCarpeta = async (e: React.FormEvent) => {
    e.preventDefault();
    const nom = carpetaNombre.trim();
    if (!nom) return;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/subsecciones_estampas`, {
      method: 'POST', headers: restHeaders, body: JSON.stringify({ grupo: estGrupo, nombre: nom }),
    });
    if (res.ok) { setCarpetaNombre(''); setEstSubseccion(nom); setMensajeAdmin('Carpeta creada.'); await cargarTodo(); }
  };

  const renombrarCarpeta = async (sub: SubseccionEstampa, nuevoNombre: string) => {
    const limpio = nuevoNombre.trim();
    if (!limpio || limpio === sub.nombre) return;
    await fetch(`${SUPABASE_URL}/rest/v1/subsecciones_estampas?id=eq.${encodeURIComponent(sub.id)}`, {
      method: 'PATCH', headers: restHeaders, body: JSON.stringify({ nombre: limpio }),
    });
    await fetch(`${SUPABASE_URL}/rest/v1/estampas?tipo=eq.${encodeURIComponent(sub.grupo)}&subseccion=eq.${encodeURIComponent(sub.nombre)}`, {
      method: 'PATCH', headers: restHeaders, body: JSON.stringify({ subseccion: limpio }),
    });
    setCarpetaRenombrarId(null); setMensajeAdmin('Carpeta renombrada.'); await cargarTodo();
  };

  const moverEstampa = async (id: string, tipo: GrupoEstampa, subseccion: string) => {
    await fetch(`${SUPABASE_URL}/rest/v1/estampas?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH', headers: restHeaders, body: JSON.stringify({ tipo, subseccion }),
    });
    setMensajeAdmin(`Movida a ${tipo} / ${subseccion}.`); await cargarTodo();
  };

  const copiarEstampa = async (est: Estampa, tipo: GrupoEstampa, subseccion: string) => {
    await fetch(`${SUPABASE_URL}/rest/v1/estampas`, {
      method: 'POST', headers: restHeaders,
      body: JSON.stringify({ titulo: est.titulo, tipo, subseccion, precio_base: 0, imagen_url: est.imagen_url }),
    });
    setMensajeAdmin(`Copiada a ${tipo} / ${subseccion}.`); await cargarTodo();
  };

  const aplicarLote = async (modo: 'mover' | 'copiar') => {
    if (seleccionEstampas.length === 0) return;
    const elegidas = estampas.filter((e) => seleccionEstampas.includes(e.id));
    if (modo === 'mover') {
      await Promise.all(elegidas.map((e) => moverEstampa(e.id, destinoLoteGrupo, destinoLoteCarpeta)));
    } else {
      await Promise.all(elegidas.map((e) => copiarEstampa(e, destinoLoteGrupo, destinoLoteCarpeta)));
    }
    setSeleccionEstampas([]);
  };

  const borrarRegistro = async (tabla: string, id: string) => {
    if (!window.confirm('¿Borrar este registro?')) return;
    if (tabla === 'resenas_malu') {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/resenas_malu?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: restHeaders });
      if (!res.ok) {
        const next = resenas.filter((r) => r.id !== id);
        setResenas(next); localStorage.setItem(RESENAS_LOCAL_KEY, JSON.stringify(next));
        return;
      }
    } else {
      await fetch(`${SUPABASE_URL}/rest/v1/${tabla}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: restHeaders });
    }
    await cargarTodo();
  };

  const enviarResena = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resenaAutor.trim() || !resenaTexto.trim()) return;
    const nueva: ResenaCliente = {
      id: `rev-${Date.now()}`,
      autor: resenaAutor.trim(),
      estrellas: resenaEstrellas,
      comentario: resenaTexto.trim(),
      created_at: new Date().toISOString(),
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/resenas_malu`, {
      method: 'POST', headers: { ...restHeaders, Prefer: 'return=representation' },
      body: JSON.stringify({ autor: nueva.autor, estrellas: nueva.estrellas, comentario: nueva.comentario }),
    });
    if (res.ok) {
      await cargarTodo();
    } else {
      const next = [nueva, ...resenas];
      setResenas(next);
      localStorage.setItem(RESENAS_LOCAL_KEY, JSON.stringify(next));
    }
    setResenaAutor(''); setResenaTexto(''); setResenaEstrellas(5);
    setEstadoResena('¡Gracias por tu calificación!');
  };

  const textoResumenPedido = () =>
    [
      'Hola MA LU! Pedido confirmado:',
      `• Estampa: ${estampaPropiaUrl ? 'Subida por cliente' : estampaActual?.titulo || 'A elección'}`,
      `• Estilo / Talle: ${varianteActual.estilo} ${varianteActual.talle} (torso ${varianteActual.ancho_cm}×${varianteActual.largo_cm} cm)`,
      `• Color remera: ${colorActual.nombre}`,
      `• Medida estampa: ${medidaResumen}`,
      `• Encuadre: X=${posX}%, Y=${posY}%`,
      `• Total final: ${formatoARS(precioTotal)}`,
      clienteContacto.trim() ? `• Contacto: ${clienteContacto.trim()}` : '',
      notaPedido.trim() ? `• Nota: ${notaPedido.trim()}` : '',
    ].filter(Boolean).join('\n');

  const confirmarEnWebYMail = async () => {
    setEstadoPedido('Guardando pedido...');
    const payload = {
      estampa_titulo: estampaPropiaUrl ? 'Subida por cliente' : estampaActual?.titulo || 'A elección',
      grupo: grupoFiltro,
      subseccion: estampaActual?.subseccion || subseccionFiltro,
      color_remera: colorActual.nombre,
      talle: `${varianteActual.estilo} ${varianteActual.talle} (${varianteActual.ancho_cm}×${varianteActual.largo_cm} cm)`,
      medida_label: medidaResumen,
      encuadre_json: { posX, posY, anchoRealCm, altoRealCm, imagenVisor },
      precio_total: precioTotal,
      cliente_contacto: clienteContacto.trim(),
      nota: notaPedido.trim(),
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/pedidos`, { method: 'POST', headers: restHeaders, body: JSON.stringify(payload) });
    if (!res.ok) { setEstadoPedido('No se pudo guardar el pedido.'); return; }
    if (mailWebhookUrl.trim()) {
      try { await fetch(mailWebhookUrl.trim(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, resumen: textoResumenPedido() }) }); } catch {}
    }
    setEstadoPedido('Pedido guardado en la web. Podés enviarlo también por WhatsApp.');
    await cargarTodo();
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
                {([['estampas', `Carpetas y Estampas (${estampas.length})`], ['productos', `Productos (${productos.length})`], ['estilos', 'Estilos, Talles y Colores'], ['portada', 'Portada y Reseñas'], ['pedidos', `Pedidos (${pedidos.length})`]] as const).map(([k, lbl]) => (
                  <button key={k} type="button" onClick={() => { setAdminTab(k); setMensajeAdmin(''); }} style={{ padding: '9px 14px', borderRadius: 10, border: 'none', background: adminTab === k ? '#2563eb' : '#1e293b', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{lbl}</button>
                ))}
              </div>
              {mensajeAdmin && <div style={{ marginBottom: 12, color: '#fde047', fontWeight: 700 }}>{mensajeAdmin}</div>}

              {adminTab === 'estampas' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <form onSubmit={guardarEstampa} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Subir estampa y elegir carpeta destino</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                      <input value={estTitulo} onChange={(e) => setEstTitulo(e.target.value)} placeholder="Título *" required style={inputDark} />
                      <select value={estGrupo} onChange={(e) => { const g = e.target.value as GrupoEstampa; setEstGrupo(g); setEstSubseccion(subsecciones.find((s) => s.grupo === g)?.nombre || 'Variado'); }} style={inputDark}>
                        <option value="Semitono">Semitono</option>
                        <option value="Entera">Entera</option>
                      </select>
                      <select value={estSubseccion} onChange={(e) => setEstSubseccion(e.target.value)} style={inputDark}>
                        {subsecciones.filter((s) => s.grupo === estGrupo).map((s) => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <input type="file" accept="image/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'estampa'); if (url) setEstImagenUrl(url); } }} />
                      {estImagenUrl && <img src={estImagenUrl} alt="Preview" style={{ width: 64, height: 64, objectFit: 'contain', background: '#0f172a', borderRadius: 8 }} />}
                    </div>
                    <button type="submit" disabled={guardando || subiendoFoto} style={btnVerde}>Guardar estampa</button>
                  </form>

                  <div style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Carpetas de {estGrupo}</h2>
                    <form onSubmit={crearCarpeta} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <input value={carpetaNombre} onChange={(e) => setCarpetaNombre(e.target.value)} placeholder="Nueva carpeta (ej: Futbolistas, Cantantes, Negros)" style={{ ...inputDark, flex: 1, minWidth: 200 }} />
                      <button type="submit" style={{ ...btnVerde, width: 'auto', padding: '10px 18px' }}>+ Crear carpeta</button>
                    </form>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {subsecciones.filter((s) => s.grupo === estGrupo).map((s) => (
                        <div key={s.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: '#0f172a', padding: '6px 10px', borderRadius: 999, fontSize: 12, border: '1px solid #334155' }}>
                          {carpetaRenombrarId === s.id ? (
                            <>
                              <input value={carpetaRenombrarTexto} onChange={(e) => setCarpetaRenombrarTexto(e.target.value)} style={{ ...inputDark, width: 120, padding: '2px 6px', fontSize: 12 }} />
                              <button type="button" onClick={() => renombrarCarpeta(s, carpetaRenombrarTexto)} style={{ ...btnVerde, width: 'auto', padding: '2px 8px', fontSize: 11 }}>OK</button>
                            </>
                          ) : (
                            <>
                              <strong>{s.nombre}</strong>
                              <button type="button" onClick={() => { setCarpetaRenombrarId(s.id); setCarpetaRenombrarTexto(s.nombre); }} style={{ background: 'transparent', border: 'none', color: '#93c5fd', cursor: 'pointer' }}>✏️</button>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {seleccionEstampas.length > 0 && (
                    <div style={{ background: '#1e3a8a', padding: 14, borderRadius: 12, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <strong>{seleccionEstampas.length} seleccionadas:</strong>
                      <select value={destinoLoteGrupo} onChange={(e) => setDestinoLoteGrupo(e.target.value as GrupoEstampa)} style={{ ...inputDark, width: 130 }}>
                        <option value="Semitono">Semitono</option>
                        <option value="Entera">Entera</option>
                      </select>
                      <select value={destinoLoteCarpeta} onChange={(e) => setDestinoLoteCarpeta(e.target.value)} style={{ ...inputDark, width: 170 }}>
                        {subsecciones.filter((s) => s.grupo === destinoLoteGrupo).map((s) => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
                      </select>
                      <button type="button" onClick={() => aplicarLote('mover')} style={{ ...btnVerde, width: 'auto', padding: '8px 14px' }}>Mover (cortar)</button>
                      <button type="button" onClick={() => aplicarLote('copiar')} style={{ ...btnAzul, padding: '8px 14px', fontWeight: 800 }}>Copiar</button>
                    </div>
                  )}

                  <div style={{ display: 'grid', gap: 8 }}>
                    {estampas.map((est) => (
                      <div key={est.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, background: '#1e293b', padding: 10, borderRadius: 10 }}>
                        <input type="checkbox" checked={seleccionEstampas.includes(est.id)} onChange={(e) => setSeleccionEstampas((prev) => e.target.checked ? [...prev, est.id] : prev.filter((x) => x !== est.id))} />
                        {est.imagen_url && <img src={est.imagen_url} alt={est.titulo} style={{ width: 46, height: 46, objectFit: 'contain' }} />}
                        <div style={{ flex: 1, minWidth: 160 }}><strong>{est.titulo}</strong> · {est.tipo} / {est.subseccion}</div>
                        <select value={est.subseccion} onChange={(e) => moverEstampa(est.id, est.tipo, e.target.value)} style={{ ...inputDark, width: 150, padding: '6px 8px', fontSize: 12 }}>
                          {subsecciones.filter((s) => s.grupo === est.tipo).map((s) => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
                        </select>
                        <button type="button" onClick={() => copiarEstampa(est, est.tipo, est.subseccion)} style={{ ...btnAzul, padding: '6px 10px', fontSize: 12 }}>Copiar</button>
                        <button type="button" onClick={() => borrarRegistro('estampas', est.id)} style={btnRojo}>Borrar</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'productos' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <form onSubmit={guardarProducto} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>{editProdId ? 'Editar producto' : 'Nuevo producto'}</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                      <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre *" required style={inputDark} />
                      <select value={categoria} onChange={(e) => setCategoria(e.target.value as Exclude<Categoria, 'Todos'>)} style={inputDark}>
                        {CATEGORIAS_PROD.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input value={precio} onChange={(e) => setPrecio(e.target.value)} placeholder="Precio ($18.000)" style={inputDark} />
                      <input value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="Etiqueta" style={inputDark} />
                    </div>
                    <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={2} placeholder="Descripción" style={inputDark} />
                    <input type="file" accept="image/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'producto'); if (url) setImagenUrl(url); } }} />
                    <button type="submit" disabled={guardando || subiendoFoto} style={btnVerde}>Guardar producto</button>
                  </form>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {productos.map((p) => (
                      <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1e293b', padding: 10, borderRadius: 10 }}>
                        <div style={{ flex: 1 }}><strong>{p.nombre}</strong> · {p.categoria} · {p.precio}</div>
                        <button type="button" onClick={() => { setEditProdId(p.id); setNombre(p.nombre); setCategoria(p.categoria); setDescripcion(p.descripcion || ''); setPrecio(p.precio || ''); setBadge(p.badge || ''); setImagenUrl(p.imagen_url || ''); }} style={btnAzul}>Editar</button>
                        <button type="button" onClick={() => borrarRegistro('productos', p.id)} style={btnRojo}>Borrar</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'estilos' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <div style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Fotos reales de remera por estilo</h2>
                    {estilosDisponibles.map((est) => (
                      <div key={est} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, background: '#0f172a', padding: '10px 12px', borderRadius: 10 }}>
                        <strong>{est}</strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {fotosEstilos[est] && <img src={fotosEstilos[est]} alt={est} style={{ width: 42, height: 48, objectFit: 'contain', background: '#e2e8f0', borderRadius: 6 }} />}
                          <label style={{ padding: '6px 10px', borderRadius: 8, background: '#2563eb', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
                            {fotosEstilos[est] ? 'Cambiar foto' : 'Subir foto'}
                            <input type="file" accept="image/*" style={{ display: 'none' }} disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, `estilo-${est}`); if (url) await guardarFotosEstilos({ ...fotosEstilos, [est]: url }); } }} />
                          </label>
                          {fotosEstilos[est] && <button type="button" onClick={() => { const next = { ...fotosEstilos }; delete next[est]; guardarFotosEstilos(next); }} style={btnRojo}>Quitar</button>}
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={guardarOAgregarVariante} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>{editVarId ? 'Editando estilo / talle' : 'Estilos y talles (torso costura a costura)'}</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10 }}>
                      <input value={varEstilo} onChange={(e) => setVarEstilo(e.target.value)} placeholder="Estilo" style={inputDark} />
                      <input value={varTalle} onChange={(e) => setVarTalle(e.target.value)} placeholder="Talle" style={inputDark} />
                      <select value={varSilueta} onChange={(e) => setVarSilueta(e.target.value as SiluetaBase)} style={inputDark}>
                        <option value="clasico">Silueta Clásica</option><option value="oversize">Silueta Oversize</option><option value="mujer">Silueta Mujer</option><option value="baby">Silueta Baby tee</option><option value="nino">Silueta Niño</option>
                      </select>
                      <input type="number" value={varAncho} onChange={(e) => setVarAncho(e.target.value)} placeholder="Torso cm" style={inputDark} />
                      <input type="number" value={varLargo} onChange={(e) => setVarLargo(e.target.value)} placeholder="Largo cm" style={inputDark} />
                      <input type="number" value={varPrecio} onChange={(e) => setVarPrecio(e.target.value)} placeholder="Precio $" style={inputDark} />
                    </div>
                    <button type="submit" style={btnVerde}>{editVarId ? 'Guardar cambios' : 'Agregar estilo / talle'}</button>
                    {variantes.map((v) => (
                      <div key={v.id} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', padding: '8px 12px', borderRadius: 10, fontSize: 13 }}>
                        <strong>{v.estilo} · {v.talle} ({v.ancho_cm}×{v.largo_cm}cm) · {formatoARS(v.precio_remera)}</strong>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" onClick={() => { setEditVarId(v.id); setVarEstilo(v.estilo); setVarTalle(v.talle); setVarSilueta(v.silueta); setVarAncho(String(v.ancho_cm)); setVarLargo(String(v.largo_cm)); setVarPrecio(String(v.precio_remera)); }} style={{ ...btnAzul, padding: '6px 10px', fontWeight: 800 }}>✏️ Editar</button>
                          <button type="button" onClick={() => guardarVariantes(variantes.filter((x) => x.id !== v.id))} style={btnRojo}>Quitar</button>
                        </div>
                      </div>
                    ))}
                  </form>

                  <form onSubmit={async (e) => { e.preventDefault(); if (!colorNuevoNombre.trim()) return; const next = [...colores, { id: `col-${Date.now()}`, nombre: colorNuevoNombre.trim(), hex: colorNuevoHex }]; setColorNuevoNombre(''); await guardarColores(next); }} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Colores</h2>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                      <input value={colorNuevoNombre} onChange={(e) => setColorNuevoNombre(e.target.value)} placeholder="Nombre color" style={{ ...inputDark, flex: 1, minWidth: 160 }} />
                      <input type="color" value={colorNuevoHex} onChange={(e) => setColorNuevoHex(e.target.value)} style={{ width: 48, height: 38, border: 'none', background: 'transparent' }} />
                      <button type="submit" style={{ ...btnVerde, width: 'auto', padding: '10px 18px' }}>Agregar color</button>
                    </div>
                  </form>
                </div>
              )}

              {adminTab === 'portada' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <form onSubmit={guardarConfigExtra} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Video de portada (MP4 / trabajos realizados)</h2>
                    <input type="file" accept="video/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirArchivoBucket(f, 'portada-video'); if (url) await guardarVideoPortada(url); } }} />
                    <input value={videoPortadaUrl} onChange={(e) => setVideoPortadaUrl(e.target.value)} placeholder="URL directa del video MP4" style={inputDark} />
                    <label style={{ fontSize: 12 }}>Valor por cm² estampa ($)<input type="number" value={precioPorCm2} onChange={(e) => setPrecioPorCm2(Number(e.target.value) || 0)} style={inputDark} /></label>
                    <input value={mailWebhookUrl} onChange={(e) => setMailWebhookUrl(e.target.value)} placeholder="Webhook opcional para mail" style={inputDark} />
                    <button type="submit" style={btnVerde}>Guardar configuración</button>
                  </form>
                  <div style={{ display: 'grid', gap: 8 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Reseñas de clientes ({resenas.length})</h2>
                    {resenas.map((r) => (
                      <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: 12, borderRadius: 10 }}>
                        <div><strong>{r.autor}</strong> · {'★'.repeat(r.estrellas)} — {r.comentario}</div>
                        <button type="button" onClick={() => borrarRegistro('resenas_malu', r.id)} style={btnRojo}>Borrar</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'pedidos' && (
                <div style={{ display: 'grid', gap: 10 }}>
                  {pedidos.map((p) => (
                    <div key={p.id} style={{ background: '#1e293b', padding: 14, borderRadius: 12, fontSize: 13 }}>
                      <strong>{p.estampa_titulo}</strong> — {p.talle} · {p.color_remera} · {p.medida_label} · <strong>{formatoARS(p.precio_total)}</strong>
                    </div>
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
    <div style={{ fontFamily: 'system-ui, sans-serif', background: '#f1f5f9', color: '#0f172a', minHeight: '100vh' }}>
      <header style={{ background: 'linear-gradient(135deg, #002b8e 0%, #001f6b 100%)', color: '#fff', padding: '28px 16px 34px' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', alignItems: 'center', gap: 28 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <img src={LOGO_SRC} alt="Malu personalizados" style={{ width: 'clamp(160px, 22vw, 220px)', height: 'clamp(160px, 22vw, 220px)', borderRadius: '50%', objectFit: 'cover', background: '#fdf6dc' }} />
            <h1 style={{ margin: '12px 0 4px', fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 900 }}>Indumentaria personalizada</h1>
            <p style={{ margin: '0 0 14px', fontSize: 13, color: '#dbeafe', fontWeight: 600 }}>Bebés · Niños · Damas · Adultos — Galería Panamericana, Calle 8 N° 774</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a href={waLink('Hola MA LU! Quiero consultar por indumentaria personalizada.')} target="_blank" rel="noreferrer" style={socialLink}><span style={{ ...circleIcon, background: '#22c55e' }}>WA</span><span>221-6547982</span></a>
              <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" style={socialLink}><span style={{ ...circleIcon, background: '#d6249f' }}>IG</span><span>MALU.COMICS</span></a>
              <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" style={socialLink}><span style={{ ...circleIcon, background: '#1877f2' }}>FB</span><span>MA LU</span></a>
            </div>
          </div>

          {videoPortadaUrl && (
            <div style={{ background: 'rgba(15,23,42,0.45)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 16, padding: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#fde047', marginBottom: 8 }}>Trabajos realizados</div>
              <video src={videoPortadaUrl} controls playsInline style={{ width: '100%', maxHeight: 280, borderRadius: 12, background: '#000', display: 'block' }} />
            </div>
          )}
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 16px 48px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          {(['Tienda', 'Estampas'] as const).map((tab) => (
            <button key={tab} type="button" onClick={() => setSeccion(tab)} style={{ padding: '12px 26px', borderRadius: 999, border: '2px solid #002b8e', background: seccion === tab ? '#002b8e' : '#fff', color: seccion === tab ? '#fff' : '#002b8e', fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>
              {tab === 'Tienda' ? 'Catálogo / Tienda' : 'Estampas (Armá tu remera)'}
            </button>
          ))}
        </div>

        {seccion === 'Tienda' ? (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 24 }}>
              {CATEGORIAS.map((cat) => (
                <button key={cat} type="button" onClick={() => setCategoriaActiva(cat)} style={{ padding: '10px 20px', borderRadius: 999, border: categoriaActiva === cat ? '2px solid #002b8e' : '2px solid #cbd5e1', background: categoriaActiva === cat ? '#002b8e' : '#fff', color: categoriaActiva === cat ? '#fff' : '#0f172a', fontWeight: 800, cursor: 'pointer' }}>{cat}</button>
              ))}
            </div>
            {cargando ? <div style={{ textAlign: 'center', padding: 32 }}>Cargando...</div> : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 18 }}>
                {productosFiltrados.map((prod) => (
                  <article key={prod.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ height: 190, background: '#f8fafc', display: 'grid', placeItems: 'center', position: 'relative' }}>
                      {prod.imagen_url ? <img src={prod.imagen_url} alt={prod.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>{prod.categoria}</span>}
                      {prod.badge && <span style={{ position: 'absolute', top: 10, left: 10, background: '#f97316', color: '#fff', fontSize: 11, fontWeight: 900, padding: '4px 10px', borderRadius: 999 }}>{prod.badge}</span>}
                    </div>
                    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>{prod.nombre}</h2>
                      <p style={{ margin: '0 0 12px', fontSize: 13, color: '#475569', flex: 1 }}>{prod.descripcion}</p>
                      {prod.precio && <div style={{ fontSize: 19, fontWeight: 900, color: '#002b8e', marginBottom: 10 }}>{prod.precio}</div>}
                      <a href={waLink(`Hola MA LU! Consulto por ${prod.nombre}.`)} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: 10, borderRadius: 10, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 900, fontSize: 13 }}>Consultar por WhatsApp</a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: 22, alignItems: 'start' }}>
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                {(['Semitono', 'Entera'] as const).map((g) => (
                  <button key={g} type="button" onClick={() => { setGrupoFiltro(g); setSubseccionFiltro('Todas'); }} style={{ padding: '9px 18px', borderRadius: 999, border: '2px solid #002b8e', background: grupoFiltro === g ? '#002b8e' : '#fff', color: grupoFiltro === g ? '#fff' : '#002b8e', fontWeight: 900, cursor: 'pointer' }}>{g}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {['Todas', ...subseccionesDelGrupo.map((s) => s.nombre)].map((sub) => (
                  <button key={sub} type="button" onClick={() => setSubseccionFiltro(sub)} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: subseccionFiltro === sub ? '#0f172a' : '#fff', color: subseccionFiltro === sub ? '#fff' : '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>{sub}</button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
                {estampasFiltradas.map((est) => (
                  <button key={est.id} type="button" onClick={() => { setEstampaPropiaUrl(''); setEstampaSelId(est.id); }} style={{ background: '#fff', border: !estampaPropiaUrl && est.id === estampaActual?.id ? '3px solid #002b8e' : '1px solid #cbd5e1', borderRadius: 14, padding: 8, cursor: 'pointer', height: 148, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
                    {est.imagen_url ? <img src={est.imagen_url} alt={est.titulo} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>{est.titulo}</span>}
                  </button>
                ))}
              </div>
            </div>

            <aside style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 18, padding: 20, boxShadow: '0 8px 24px rgba(15,23,42,0.08)', display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 19, color: '#002b8e' }}>Visor de remera</h2>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <label style={{ padding: '6px 10px', borderRadius: 8, background: '#002b8e', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                    {estampaPropiaUrl ? 'Cambiar foto' : 'Subir mi estampa'}
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) setEstampaPropiaUrl(URL.createObjectURL(f)); e.currentTarget.value = ''; }} />
                  </label>
                  {imagenVisor && (
                    <button type="button" disabled={procesandoFondo} onClick={async () => { setProcesandoFondo(true); const limpia = await quitarFondoImagen(imagenVisor, toleranciaFondo); setEstampaPropiaUrl(limpia); setProcesandoFondo(false); }} style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                      {procesandoFondo ? 'Borrando...' : 'Borrar fondo'}
                    </button>
                  )}
                  {estampaPropiaUrl && <button type="button" onClick={() => setEstampaPropiaUrl('')} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #ef4444', background: '#fef2f2', color: '#dc2626', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>Quitar imagen</button>}
                  {guiaTallesUrl && <button type="button" onClick={() => setVerGuiaTalles((v) => !v)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #002b8e', background: '#eff6ff', color: '#002b8e', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{verGuiaTalles ? 'Ocultar guía' : 'Guía talles'}</button>}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', background: '#f8fafc', padding: '8px 10px', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button type="button" onClick={() => setZoomVisor((z) => Math.max(1, Number((z - 0.25).toFixed(2))))} style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 900, cursor: 'pointer' }}>-</button>
                  <span style={{ fontSize: 12, fontWeight: 800, minWidth: 68, textAlign: 'center' }}>Zoom {Math.round(zoomVisor * 100)}%</span>
                  <button type="button" onClick={() => setZoomVisor((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))} style={{ padding: '4px 9px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 900, cursor: 'pointer' }}>+</button>
                  {zoomVisor > 1 && <button type="button" onClick={() => setZoomVisor(1)} style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>100%</button>}
                </div>
                <button type="button" onClick={() => setLupaActiva((v) => !v)} style={{ padding: '5px 11px', borderRadius: 8, border: '1px solid #002b8e', background: lupaActiva ? '#002b8e' : '#fff', color: lupaActiva ? '#fff' : '#002b8e', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
                  🔍 {lupaActiva ? 'Lupa ON' : 'Lupa'}
                </button>
              </div>

              {imagenVisor && (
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
                onMouseLeave={() => setLupaPos((prev) => ({ ...prev, visible: false }))}
                style={{ minHeight: 420, borderRadius: 14, background: 'radial-gradient(circle at 50% 35%, #f8fafc 0%, #cbd5e1 100%)', position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center', padding: '16px 14px 48px', cursor: lupaActiva ? 'crosshair' : 'default' }}
              >
                <div style={{ width: `${remeraAnchoPx}px`, height: `${remeraLargoPx}px`, position: 'relative', transform: `scale(${zoomVisor})`, transformOrigin: 'center center', transition: 'width 0.12s ease, height 0.12s ease, transform 0.14s ease' }}>
                  {fotoEstiloActual ? (
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                      <img src={fotoEstiloActual} alt={varianteActual.estilo} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
                      <div style={{ position: 'absolute', inset: 0, backgroundColor: colorActual.hex, mixBlendMode: colorActual.hex.toLowerCase() === '#f8fafc' ? 'normal' : 'multiply', opacity: colorActual.hex.toLowerCase() === '#f8fafc' ? 0 : 0.88, pointerEvents: 'none', WebkitMaskImage: `url(${fotoEstiloActual})`, WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskImage: `url(${fotoEstiloActual})`, maskSize: 'contain', maskRepeat: 'no-repeat', maskPosition: 'center' }} />
                    </div>
                  ) : (
                    <SiluetaRemera silueta={varianteActual.silueta} colorHex={colorActual.hex} anchoCm={varianteActual.ancho_cm} largoCm={varianteActual.largo_cm} />
                  )}
                  <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', transform: 'translateX(-50%)', width: `${torsoAnchoPx}px`, pointerEvents: 'none' }}>
                    {imagenVisor && <img src={imagenVisor} alt="Estampa en remera" style={{ position: 'absolute', top: '50%', left: '50%', width: `${estampaAnchoPx}px`, height: `${estampaAltoPx}px`, objectFit: bloquearProporcion ? 'contain' : 'fill', transform: `translate(calc(-50% + ${offsetXPx.toFixed(1)}px), calc(-50% + ${offsetYPx.toFixed(1)}px))`, filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.2))' }} />}
                  </div>
                </div>

                {lupaActiva && lupaPos.visible && imagenVisor && (
                  <div style={{ position: 'absolute', left: `calc(${lupaPos.x}% - 64px)`, top: `calc(${lupaPos.y}% - 64px)`, width: 128, height: 128, borderRadius: '50%', border: '3px solid #002b8e', boxShadow: '0 10px 25px rgba(15,23,42,0.35)', backgroundColor: '#fff', backgroundImage: `url(${imagenVisor})`, backgroundRepeat: 'no-repeat', backgroundSize: '260%', backgroundPosition: `${lupaPos.x}% ${lupaPos.y}%`, pointerEvents: 'none' }} />
                )}

                <div style={{ position: 'absolute', bottom: 8, right: 10, background: 'rgba(15,23,42,0.88)', color: '#fff', padding: '5px 11px', borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
                  Torso {varianteActual.estilo} {varianteActual.talle} ({varianteActual.ancho_cm}×{varianteActual.largo_cm}) · {medidaResumen}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#334155' }}>Medida de estampa (sobre torso)</span>
                <button type="button" onClick={() => { const next = !bloquearProporcion; setBloquearProporcion(next); if (next) setAltoEstampaCm(Number(Math.min(maxAltoEstampaCm, Math.max(8, anchoRealCm * ratioImg)).toFixed(1))); }} style={{ padding: '4px 10px', borderRadius: 8, border: '1px solid #002b8e', background: bloquearProporcion ? '#002b8e' : '#fff', color: bloquearProporcion ? '#fff' : '#002b8e', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
                  {bloquearProporcion ? 'Proporción bloqueada' : 'Largo libre'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 11, fontWeight: 700 }}>
                <label>Ancho ({anchoRealCm.toFixed(1)} cm)<input type="range" min={8} max={maxAnchoEstampaCm} step={0.5} value={anchoRealCm} onChange={(e) => { const v = Number(e.target.value); setAnchoEstampaCm(v); if (bloquearProporcion) setAltoEstampaCm(Number(Math.min(maxAltoEstampaCm, Math.max(8, v * ratioImg)).toFixed(1))); }} style={{ width: '100%' }} /></label>
                <label>Largo ({altoRealCm.toFixed(1)} cm)<input type="range" min={8} max={maxAltoEstampaCm} step={0.5} value={altoRealCm} onChange={(e) => { const v = Number(e.target.value); setAltoEstampaCm(v); if (bloquearProporcion && ratioImg > 0) setAnchoEstampaCm(Number(Math.min(maxAnchoEstampaCm, Math.max(8, v / ratioImg)).toFixed(1))); }} style={{ width: '100%' }} /></label>
                <label>Mover X ({posX}%)<input type="range" min={-25} max={25} value={posX} onChange={(e) => setPosX(Number(e.target.value))} style={{ width: '100%' }} /></label>
                <label>Mover Y ({posY}%)<input type="range" min={-25} max={25} value={posY} onChange={(e) => setPosY(Number(e.target.value))} style={{ width: '100%' }} /></label>
              </div>

              <div>
                <label style={labelLight}>Estilo de remera</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {estilosDisponibles.map((est) => (
                    <button key={est} type="button" onClick={() => { setEstiloActivo(est); const first = variantes.find((v) => v.estilo === est); if (first) setVarianteId(first.id); }} style={{ padding: '7px 12px', borderRadius: 8, border: estiloActivo === est ? '2px solid #002b8e' : '1px solid #cbd5e1', background: estiloActivo === est ? '#002b8e' : '#f8fafc', color: estiloActivo === est ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{est}</button>
                  ))}
                </div>
              </div>

              <div>
                <label style={labelLight}>Talle y medidas reales (Torso × Largo)</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {variantesDelEstilo.map((v) => (
                    <button key={v.id} type="button" onClick={() => setVarianteId(v.id)} style={{ padding: '7px 11px', borderRadius: 8, border: varianteActual.id === v.id ? '2px solid #002b8e' : '1px solid #cbd5e1', background: varianteActual.id === v.id ? '#002b8e' : '#f8fafc', color: varianteActual.id === v.id ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>{v.talle} ({v.ancho_cm}×{v.largo_cm}cm)</button>
                  ))}
                </div>
              </div>

              <div>
                <label style={labelLight}>Color de remera: <strong>{colorActual.nombre}</strong></label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {colores.map((c) => <button key={c.id} type="button" title={c.nombre} onClick={() => setColorNombre(c.nombre)} style={{ width: 32, height: 32, borderRadius: '50%', background: c.hex, border: colorActual.nombre === c.nombre ? '3px solid #002b8e' : '2px solid #94a3b8', cursor: 'pointer' }} />)}
                </div>
              </div>

              <input value={clienteContacto} onChange={(e) => setClienteContacto(e.target.value)} placeholder="Tu nombre o mail / teléfono" style={selectLight} />
              <input value={notaPedido} onChange={(e) => setNotaPedido(e.target.value)} placeholder="Aclaraciones (opcional)" style={selectLight} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
                <span style={{ fontWeight: 700, color: '#475569' }}>Total ({varianteActual.estilo} {varianteActual.talle})</span>
                <span style={{ fontSize: 23, fontWeight: 900, color: '#002b8e' }}>{formatoARS(precioTotal)}</span>
              </div>
              {estadoPedido && <div style={{ fontSize: 13, fontWeight: 700, color: '#002b8e' }}>{estadoPedido}</div>}

              <button type="button" onClick={confirmarEnWebYMail} style={{ width: '100%', padding: 12, borderRadius: 12, border: 'none', background: '#002b8e', color: '#fff', fontWeight: 900, cursor: 'pointer' }}>Confirmar pedido en la web (y mail)</button>
              <a href={waLink(textoResumenPedido())} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: 12, borderRadius: 12, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 900 }}>Confirmar por WhatsApp</a>
            </aside>
          </div>
        )}

        {/* Reseñas y calificación de clientes */}
        <section style={{ marginTop: 40, background: '#fff', border: '1px solid #cbd5e1', borderRadius: 18, padding: 22, display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, color: '#002b8e' }}>Opiniones de clientes</h2>
              <div style={{ fontSize: 13, color: '#475569', fontWeight: 700 }}>★ {promedioEstrellas} promedio · {resenas.length} reseñas</div>
            </div>
          </div>

          <form onSubmit={enviarResena} style={{ display: 'grid', gap: 10, background: '#f8fafc', padding: 14, borderRadius: 12, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
              <input value={resenaAutor} onChange={(e) => setResenaAutor(e.target.value)} placeholder="Tu nombre *" required style={{ ...selectLight, flex: 1, minWidth: 180 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 800 }}>Tu calificación:</span>
                <Estrellas valor={resenaEstrellas} onChange={setResenaEstrellas} />
              </div>
            </div>
            <textarea value={resenaTexto} onChange={(e) => setResenaTexto(e.target.value)} rows={2} placeholder="Contanos qué te pareció la remera, el talle o la estampa *" required style={selectLight} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button type="submit" style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: '#002b8e', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>Publicar reseña</button>
              {estadoResena && <span style={{ fontSize: 13, fontWeight: 700, color: '#16a34a' }}>{estadoResena}</span>}
            </div>
          </form>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {resenas.map((r) => (
              <article key={r.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: 14 }}>{r.autor}</strong>
                  <Estrellas valor={r.estrellas} />
                </div>
                <p style={{ margin: 0, fontSize: 13, color: '#334155' }}>{r.comentario}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer style={{ background: '#001f6b', color: '#e2e8f0', padding: '26px 16px', textAlign: 'center', fontSize: 14 }}>
        <div style={{ fontWeight: 900, color: '#fff' }}>MA LU · Indumentaria personalizada</div>
        <div style={{ margin: '6px 0 12px' }}>Galería Panamericana · Calle 8 N° 774 · La Plata</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <a href={MAPS_URL} target="_blank" rel="noreferrer" style={{ padding: '8px 14px', borderRadius: 8, background: '#fff', color: '#002b8e', textDecoration: 'none', fontWeight: 800, fontSize: 13 }}>Google Maps</a>
          <button type="button" onClick={() => setMostrarAdmin(true)} style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.14)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>Admin</button>
        </div>
      </footer>
    </div>
  );
}

const socialLink: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: '#fff', fontSize: 'clamp(18px, 2.4vw, 24px)', fontWeight: 900 };
const circleIcon: React.CSSProperties = { width: 42, height: 42, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 900 };
const labelLight: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 4 };
const selectLight: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14, background: '#fff', color: '#0f172a' };
const inputDark: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #475569', background: '#0f172a', color: '#f8fafc', fontSize: 14 };
const btnVerde: React.CSSProperties = { width: '100%', padding: 11, borderRadius: 10, border: 'none', background: '#22c55e', color: '#052e16', fontWeight: 900, cursor: 'pointer' };
const btnSecundario: React.CSSProperties = { padding: '8px 14px', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #475569', cursor: 'pointer' };
const btnAzul: React.CSSProperties = { background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' };
const btnRojo: React.CSSProperties = { background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' };
