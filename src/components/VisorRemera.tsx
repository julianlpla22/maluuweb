import { useEffect, useMemo, useRef, useState } from 'react';

export type VistaRemera = 'frente' | 'espalda' | 'manga-izq' | 'manga-der';
export type SiluetaBase = 'clasico' | 'oversize' | 'mujer' | 'baby' | 'nino';
export type FotosPorVista = Partial<Record<VistaRemera, string>>;

export interface CapaEstampa {
  id: string;
  titulo: string;
  imagenUrl: string;
  anchoCm: number;
  altoCm: number;
  posX: number;
  posY: number;
  bloquearProporcion: boolean;
  ratioImg: number;
  archivoPublicoUrl?: string;
  archivoLocal?: File;
}

export interface VarianteRemeraVisor {
  id: string;
  estilo: string;
  talle: string;
  silueta: SiluetaBase;
  ancho_cm: number;
  largo_cm: number;
  precio_remera: number;
}

export interface ColorRemeraVisor {
  id: string;
  nombre: string;
  hex: string;
}

export interface TriggerEstampaCatalogo {
  seq: number;
  vista: VistaRemera;
  titulo: string;
  imagenUrl: string;
}

export const VISTAS_REMERA: { id: VistaRemera; label: string }[] = [
  { id: 'frente', label: 'Frente' },
  { id: 'espalda', label: 'Espalda' },
  { id: 'manga-izq', label: 'Manga izq.' },
  { id: 'manga-der', label: 'Manga der.' },
];

interface VisorRemeraProps {
  colorAcento: string;
  variantes: VarianteRemeraVisor[];
  colores: ColorRemeraVisor[];
  fotosEstilos: Record<string, FotosPorVista>;
  guiaTallesUrl: string;
  whatsappNumero: string;
  mailWebhookUrl: string;
  supabaseUrl: string;
  supabaseKey: string;
  storageBucket: string;
  onPedidoGuardado?: () => Promise<void> | void;
  agregarEstampaTrigger?: TriggerEstampaCatalogo | null;
}

const limpiarClave = (txt: string) =>
  txt
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .toLowerCase();

const cargarImagenCanvas = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    if (!src) return resolve(null);
    const tryLoad = (useCors: boolean, onFail?: () => void) => {
      const img = new Image();
      if (useCors) img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => {
        if (onFail) onFail();
        else resolve(null);
      };
      img.src = src;
    };
    tryLoad(true, () => tryLoad(false));
  });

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

const crearPathTorso = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  vista: VistaRemera,
  silueta: SiluetaBase
) => {
  const s = (nx: number, ny: number) => [x + nx * w, y + ny * h] as const;
  const mangaExt = silueta === 'oversize' ? 0.055 : silueta === 'baby' ? 0.15 : 0.1;
  const mangaYTop = 0.16;
  const mangaYBot = 0.33;
  const axilaY = 0.35;
  const ruedoY = silueta === 'baby' ? 0.72 : 0.96;
  const cintura = silueta === 'mujer' ? -0.028 : 0;

  ctx.beginPath();
  let p = s(0.394, 0.077);
  ctx.moveTo(p[0], p[1]);
  const cp = s(0.5, silueta === 'mujer' ? 0.19 : 0.158);
  p = s(0.606, 0.077);
  ctx.quadraticCurveTo(cp[0], cp[1], p[0], p[1]);
  p = s(1 - mangaExt, mangaYTop);
  ctx.lineTo(p[0], p[1]);
  p = s(1 - Math.max(0.01, mangaExt - 0.06), mangaYBot);
  ctx.lineTo(p[0], p[1]);
  p = s(0.75, axilaY);
  ctx.lineTo(p[0], p[1]);
  p = s(0.75 + cintura, ruedoY);
  ctx.lineTo(p[0], p[1]);
  const cpR = s(0.5, ruedoY + 0.035);
  p = s(0.25 - cintura, ruedoY);
  ctx.quadraticCurveTo(cpR[0], cpR[1], p[0], p[1]);
  p = s(0.25, axilaY);
  ctx.lineTo(p[0], p[1]);
  p = s(Math.max(0.01, mangaExt - 0.06), mangaYBot);
  ctx.lineTo(p[0], p[1]);
  p = s(mangaExt, mangaYTop);
  ctx.lineTo(p[0], p[1]);
  ctx.closePath();

  if (vista === 'espalda') {
    ctx.moveTo(x + 0.394 * w, y + 0.077 * h);
    ctx.quadraticCurveTo(x + 0.5 * w, y + 0.133 * h, x + 0.606 * w, y + 0.077 * h);
  }
};

const crearPathManga = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  flip: boolean
) => {
  const sx = (nx: number) => (flip ? x + (1 - nx) * w : x + nx * w);
  const sy = (ny: number) => y + ny * h;
  ctx.beginPath();
  ctx.moveTo(sx(0.185), sy(0.218));
  ctx.lineTo(sx(0.808), sy(0.145));
  ctx.lineTo(sx(0.854), sy(0.809));
  ctx.lineTo(sx(0.138), sy(0.745));
  ctx.closePath();
};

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
        <path d="M 48 48 L 210 32 L 222 178 L 36 164 Z" fill={colorHex} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />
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

export default function VisorRemera({
  colorAcento,
  variantes,
  colores,
  fotosEstilos,
  guiaTallesUrl,
  whatsappNumero,
  mailWebhookUrl,
  supabaseUrl,
  supabaseKey,
  storageBucket,
  onPedidoGuardado,
  agregarEstampaTrigger,
}: VisorRemeraProps) {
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
  const [enviandoWa, setEnviandoWa] = useState(false);
  const [urlCollagePedido, setUrlCollagePedido] = useState('');
  const [linksOriginalesPedido, setLinksOriginalesPedido] = useState<string[]>([]);
  const [waUrlLista, setWaUrlLista] = useState('');

  const estilosDisponibles = useMemo(() => Array.from(new Set(variantes.map((v) => v.estilo))), [variantes]);
  const [estiloActivo, setEstiloActivo] = useState(estilosDisponibles[0] || 'Clásica');
  const variantesDelEstilo = useMemo(() => variantes.filter((v) => v.estilo === estiloActivo), [variantes, estiloActivo]);
  const [varianteId, setVarianteId] = useState(variantes[0]?.id || '');
  const varianteActual = useMemo(
    () => variantes.find((v) => v.id === varianteId) || variantesDelEstilo[0] || variantes[0],
    [variantes, variantesDelEstilo, varianteId]
  );

  const [colorNombre, setColorNombre] = useState(colores[0]?.nombre || 'Negro');
  const colorActual = useMemo(() => colores.find((c) => c.nombre === colorNombre) || colores[0], [colores, colorNombre]);

  const [clienteContacto, setClienteContacto] = useState('');
  const [notaPedido, setNotaPedido] = useState('');
  const [estadoPedido, setEstadoPedido] = useState('');
  const [verGuiaTalles, setVerGuiaTalles] = useState(false);

  const [zoomVisor, setZoomVisor] = useState(1);
  const [lupaActiva, setLupaActiva] = useState(false);
  const [lupaPos, setLupaPos] = useState({ x: 50, y: 50, visible: false });
  const visorRef = useRef<HTMLDivElement | null>(null);
  const [visorBox, setVisorBox] = useState({ width: 440, height: 420 });
  const ultimoSeqRef = useRef(0);

  useEffect(() => {
    const el = visorRef.current;
    if (!el) return;
    const update = () => setVisorBox({ width: el.clientWidth || 440, height: el.clientHeight || 420 });
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const capasVistaActual = capasPorVista[vistaActiva] || [];
  const capaActiva = useMemo(
    () => capasVistaActual.find((c) => c.id === capaActivaPorVista[vistaActiva]) || capasVistaActual[capasVistaActual.length - 1] || null,
    [capasVistaActual, capaActivaPorVista, vistaActiva]
  );

  const torsoAnchoCm = Math.max(25, varianteActual?.ancho_cm || 54);
  const torsoLargoCm = Math.max(30, varianteActual?.largo_cm || 72);
  const esManga = vistaActiva === 'manga-izq' || vistaActiva === 'manga-der';
  const maxAnchoEstampaCm = esManga ? 14 : Math.max(14, torsoAnchoCm - 2);
  const maxAltoEstampaCm = esManga ? 14 : Math.max(16, torsoLargoCm - 6);

  const agregarCapaArchivo = async (vista: VistaRemera, file: File) => {
    const blobUrl = URL.createObjectURL(file);
    const img = await cargarImagenCanvas(blobUrl);
    const ratio = img && img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1;
    const esMangaVista = vista === 'manga-izq' || vista === 'manga-der';
    const maxAnchoVista = esMangaVista ? 14 : Math.max(14, torsoAnchoCm - 2);
    const maxAltoVista = esMangaVista ? 14 : Math.max(16, torsoLargoCm - 6);
    const anchoInit = Math.min(maxAnchoVista, esMangaVista ? 9.5 : 28);
    const altoInit = Math.min(maxAltoVista, Math.max(5, Number((anchoInit * ratio).toFixed(1))));
    const nueva: CapaEstampa = {
      id: `capa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      titulo: file.name.replace(/\.[^.]+$/, ''),
      imagenUrl: blobUrl,
      anchoCm: anchoInit,
      altoCm: altoInit,
      posX: 0,
      posY: esMangaVista ? 0 : -4,
      bloquearProporcion: true,
      ratioImg: ratio,
      archivoLocal: file,
    };
    setCapasPorVista((prev) => ({ ...prev, [vista]: [...(prev[vista] || []), nueva] }));
    setCapaActivaPorVista((prev) => ({ ...prev, [vista]: nueva.id }));
    setUrlCollagePedido('');
    setLinksOriginalesPedido([]);
    setWaUrlLista('');
  };

  useEffect(() => {
    if (!agregarEstampaTrigger || agregarEstampaTrigger.seq === ultimoSeqRef.current) return;
    ultimoSeqRef.current = agregarEstampaTrigger.seq;
    const vista: VistaRemera = vistaActiva || agregarEstampaTrigger.vista || 'frente';
    const esMangaVista = vista === 'manga-izq' || vista === 'manga-der';
    const maxAnchoVista = esMangaVista ? 14 : Math.max(14, torsoAnchoCm - 2);
    const maxAltoVista = esMangaVista ? 14 : Math.max(16, torsoLargoCm - 6);
    const anchoInit = Math.min(maxAnchoVista, esMangaVista ? 9.5 : 28);
    const nueva: CapaEstampa = {
      id: `capa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      titulo: agregarEstampaTrigger.titulo,
      imagenUrl: agregarEstampaTrigger.imagenUrl,
      anchoCm: anchoInit,
      altoCm: Math.min(maxAltoVista, anchoInit),
      posX: 0,
      posY: esMangaVista ? 0 : -4,
      bloquearProporcion: true,
      ratioImg: 1,
    };
    setCapasPorVista((prev) => ({ ...prev, [vista]: [...(prev[vista] || []), nueva] }));
    setCapaActivaPorVista((prev) => ({ ...prev, [vista]: nueva.id }));
    setUrlCollagePedido('');
    setWaUrlLista('');
  }, [agregarEstampaTrigger, torsoAnchoCm, torsoLargoCm, vistaActiva]);

  const actualizarCapaActiva = (patch: Partial<CapaEstampa>) => {
    if (!capaActiva) return;
    setCapasPorVista((prev) => ({
      ...prev,
      [vistaActiva]: (prev[vistaActiva] || []).map((c) => (c.id === capaActiva.id ? { ...c, ...patch } : c)),
    }));
    setUrlCollagePedido('');
    setWaUrlLista('');
  };

  const moverCapaAVista = (capaId: string, destino: VistaRemera) => {
    if (destino === vistaActiva) return;
    setCapasPorVista((prev) => {
      const origen = prev[vistaActiva] || [];
      const capa = origen.find((c) => c.id === capaId);
      if (!capa) return prev;
      const esMangaDest = destino === 'manga-izq' || destino === 'manga-der';
      const maxAnchoDest = esMangaDest ? 14 : Math.max(14, torsoAnchoCm - 2);
      const maxAltoDest = esMangaDest ? 14 : Math.max(16, torsoLargoCm - 6);
      const ajustada: CapaEstampa = {
        ...capa,
        anchoCm: Math.min(capa.anchoCm, maxAnchoDest),
        altoCm: Math.min(capa.altoCm, maxAltoDest),
        posX: esMangaDest ? Math.max(-12, Math.min(12, capa.posX)) : capa.posX,
        posY: esMangaDest ? Math.max(-12, Math.min(12, capa.posY)) : capa.posY,
      };
      const restantes = origen.filter((c) => c.id !== capaId);
      setCapaActivaPorVista((cur) => ({
        ...cur,
        [vistaActiva]: restantes[restantes.length - 1]?.id || '',
        [destino]: capa.id,
      }));
      return {
        ...prev,
        [vistaActiva]: restantes,
        [destino]: [...(prev[destino] || []), ajustada],
      };
    });
    setVistaActiva(destino);
    setUrlCollagePedido('');
    setWaUrlLista('');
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

  const aplicarQuitafondo = async () => {
    if (!capaActiva?.imagenUrl) return;
    setProcesandoFondo(true);
    try {
      const limpia = await quitarFondoImagen(capaActiva.imagenUrl, toleranciaFondo);
      actualizarCapaActiva({ imagenUrl: limpia });
    } finally {
      setProcesandoFondo(false);
    }
  };

  const factorMangaTotal = varianteActual?.silueta === 'oversize' ? 1.66 : 1.54;
  const pxPorCm = Math.max(
    1.5,
    Math.min(
      Math.max(240, visorBox.width - 32) / (torsoAnchoCm * factorMangaTotal),
      Math.max(300, visorBox.height - 68) / torsoLargoCm
    )
  );
  const torsoAnchoPx = Math.round(torsoAnchoCm * pxPorCm);
  const remeraAnchoPx = esManga ? Math.min(300, Math.max(210, visorBox.width - 80)) : Math.round(torsoAnchoPx * factorMangaTotal);
  const remeraLargoPx = esManga ? 250 : Math.round(torsoLargoCm * pxPorCm);
  const areaEstampaAnchoPx = esManga ? remeraAnchoPx * 0.56 : torsoAnchoPx;
  const areaEstampaAltoPx = esManga ? remeraLargoPx * 0.62 : remeraLargoPx;

  const totalCapas = useMemo(() => Object.values(capasPorVista).reduce((acc, arr) => acc + arr.length, 0), [capasPorVista]);
  const fotoEstiloVistaActual = fotosEstilos[varianteActual?.estilo || '']?.[vistaActiva] || '';

  const subirStorage = async (blob: Blob, prefijo: string): Promise<string | null> => {
    try {
      const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
      const fileName = `pedidos/${limpiarClave(prefijo)}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
      const res = await fetch(`${supabaseUrl}/storage/v1/object/${storageBucket}/${fileName}`, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': blob.type || 'image/png',
          'x-upsert': 'true',
        },
        body: blob,
      });
      if (!res.ok) return null;
      return `${supabaseUrl}/storage/v1/object/public/${storageBucket}/${fileName}`;
    } catch {
      return null;
    }
  };

  const renderizarVistaCanvas = async (vista: VistaRemera): Promise<string> => {
    const size = 640;
    const footerH = 44;
    const areaH = size - footerH;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const bgGrad = ctx.createRadialGradient(size * 0.5, areaH * 0.35, 20, size * 0.5, areaH * 0.5, size * 0.72);
    bgGrad.addColorStop(0, '#f8fafc');
    bgGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    const esMangaVista = vista === 'manga-izq' || vista === 'manga-der';
    const silueta = varianteActual?.silueta || 'clasico';
    const hex = colorActual?.hex || '#111827';
    const esBlanco = hex.toLowerCase() === '#f8fafc' || hex.toLowerCase() === '#ffffff';
    const factorMangaVista = silueta === 'oversize' ? 1.66 : 1.54;

    const pxPorCmVista = Math.max(
      1.5,
      Math.min(
        (size - 48) / (torsoAnchoCm * factorMangaVista),
        (areaH - 36) / torsoLargoCm
      )
    );
    const torsoAnchoVistaPx = Math.round(torsoAnchoCm * pxPorCmVista);
    const remeraAnchoVistaPx = esMangaVista ? Math.min(340, size - 110) : Math.round(torsoAnchoVistaPx * factorMangaVista);
    const remeraLargoVistaPx = esMangaVista ? Math.round(250 * (pxPorCmVista / Math.max(1.5, pxPorCm))) : Math.round(torsoLargoCm * pxPorCmVista);

    const remX = (size - remeraAnchoVistaPx) / 2;
    const remY = (areaH - remeraLargoVistaPx) / 2;

    const fotoBase = fotosEstilos[varianteActual?.estilo || '']?.[vista] || '';
    const imgBase = fotoBase ? await cargarImagenCanvas(fotoBase) : null;

    if (imgBase) {
      const scale = Math.min(remeraAnchoVistaPx / imgBase.width, remeraLargoVistaPx / imgBase.height);
      const dw = imgBase.width * scale;
      const dh = imgBase.height * scale;
      const dx = remX + (remeraAnchoVistaPx - dw) / 2;
      const dy = remY + (remeraLargoVistaPx - dh) / 2;

      const prendaCanvas = document.createElement('canvas');
      prendaCanvas.width = size;
      prendaCanvas.height = areaH;
      const pctx = prendaCanvas.getContext('2d');
      if (pctx) {
        pctx.drawImage(imgBase, dx, dy, dw, dh);
        if (!esBlanco) {
          const tintCanvas = document.createElement('canvas');
          tintCanvas.width = size;
          tintCanvas.height = areaH;
          const tctx = tintCanvas.getContext('2d');
          if (tctx) {
            tctx.fillStyle = hex;
            tctx.fillRect(dx, dy, dw, dh);
            tctx.globalCompositeOperation = 'destination-in';
            tctx.drawImage(imgBase, dx, dy, dw, dh);

            pctx.globalCompositeOperation = 'multiply';
            pctx.globalAlpha = 0.88;
            pctx.drawImage(tintCanvas, 0, 0);
            pctx.globalAlpha = 1;
            pctx.globalCompositeOperation = 'source-over';
          }
        }
        ctx.drawImage(prendaCanvas, 0, 0);
      } else {
        ctx.drawImage(imgBase, dx, dy, dw, dh);
      }
    } else {
      ctx.save();
      if (esMangaVista) {
        crearPathManga(ctx, remX, remY, remeraAnchoVistaPx, remeraLargoVistaPx, vista === 'manga-der');
      } else {
        crearPathTorso(ctx, remX, remY, remeraAnchoVistaPx, remeraLargoVistaPx, vista, silueta);
      }
      ctx.fillStyle = hex;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = esBlanco ? '#64748b' : 'rgba(15,23,42,0.48)';
      ctx.stroke();
      ctx.restore();
    }

    const clipW = esMangaVista ? remeraAnchoVistaPx * 0.56 : torsoAnchoVistaPx;
    const clipH = esMangaVista ? remeraLargoVistaPx * 0.62 : remeraLargoVistaPx;
    const clipX = size / 2 - clipW / 2;
    const mangaOffsetY = esMangaVista ? remeraLargoVistaPx * 0.04 : 0;
    const clipY = remY + (remeraLargoVistaPx - clipH) / 2 + mangaOffsetY;

    ctx.save();
    ctx.beginPath();
    ctx.rect(clipX, clipY, clipW, clipH);
    ctx.clip();

    for (const capa of capasPorVista[vista] || []) {
      const img = await cargarImagenCanvas(capa.imagenUrl);
      if (!img) continue;
      const escalaManga = esMangaVista ? 0.68 : 1;
      const estW = Math.min(clipW * 0.96, Math.max(8, capa.anchoCm * pxPorCmVista * escalaManga));
      const estH = Math.min(clipH * 0.96, Math.max(8, capa.altoCm * pxPorCmVista * escalaManga));
      const offX = (capa.posX / 25) * Math.max(0, (clipW - estW) * 0.45);
      const offY = (capa.posY / 25) * Math.max(0, (clipH - estH) * 0.34);

      const drawX = size / 2 + offX - estW / 2;
      const drawY = remY + remeraLargoVistaPx / 2 + mangaOffsetY + offY - estH / 2;

      if (capa.bloquearProporcion) {
        const imgRatio = img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1;
        const boxRatio = estH / estW;
        let rw = estW;
        let rh = estH;
        if (imgRatio > boxRatio) rw = estH / imgRatio;
        else rh = estW * imgRatio;
        ctx.drawImage(img, drawX + (estW - rw) / 2, drawY + (estH - rh) / 2, rw, rh);
      } else {
        ctx.drawImage(img, drawX, drawY, estW, estH);
      }
    }
    ctx.restore();

    const labelVista = VISTAS_REMERA.find((v) => v.id === vista)?.label || vista;
    ctx.fillStyle = 'rgba(15,23,42,0.9)';
    ctx.fillRect(14, size - footerH + 6, 360, 32);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${labelVista} · ${(capasPorVista[vista] || []).length} capa(s)`, 26, size - footerH + 28);
    return canvas.toDataURL('image/png');
  };

  const generarCollage = async (): Promise<{ blob: Blob; dataUrl: string } | null> => {
    const collage = document.createElement('canvas');
    collage.width = 1320;
    collage.height = 1380;
    const ctx = collage.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 1320, 1380);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(
      `MA LU · ${varianteActual?.estilo || ''} ${varianteActual?.talle || ''} (${torsoAnchoCm}×${torsoLargoCm}cm) · ${colorActual?.nombre || ''} · A cotizar`,
      24,
      44
    );
    const coords = [
      [20, 68],
      [670, 68],
      [20, 718],
      [670, 718],
    ];
    for (let i = 0; i < VISTAS_REMERA.length; i++) {
      const dataUrl = await renderizarVistaCanvas(VISTAS_REMERA[i].id);
      const img = await cargarImagenCanvas(dataUrl);
      if (img) ctx.drawImage(img, coords[i][0], coords[i][1], 630, 630);
    }
    const dataUrl = collage.toDataURL('image/png');
    const blob = await new Promise<Blob | null>((r) => collage.toBlob(r, 'image/png'));
    return blob ? { blob, dataUrl } : null;
  };

  const subirArchivosOriginalesClientes = async (): Promise<string[]> => {
    const links: string[] = [];
    for (const v of VISTAS_REMERA) {
      for (const c of capasPorVista[v.id] || []) {
        if (c.archivoPublicoUrl) {
          links.push(`${v.label} - ${c.titulo}: ${c.archivoPublicoUrl}`);
          continue;
        }
        if (c.archivoLocal) {
          const url = await subirStorage(c.archivoLocal, `orig-${v.id}-${c.titulo}`);
          if (url) {
            c.archivoPublicoUrl = url;
            links.push(`${v.label} - ${c.titulo}: ${url}`);
          }
        }
      }
    }
    return links;
  };

  const construirTextoWhatsApp = (collageUrl: string, originales: string[]) => {
    const vistasTxt = VISTAS_REMERA.map((v) => {
      const capas = capasPorVista[v.id] || [];
      if (!capas.length) return `  - ${v.label}: sin estampa`;
      return `  - ${v.label}: ${capas.map((c) => `${c.titulo} (${c.anchoCm.toFixed(1)}×${c.altoCm.toFixed(1)}cm)`).join(', ')}`;
    }).join('\n');

    return [
      'Hola MA LU! Pedido personalizado (a cotizar):',
      `• Estilo / Talle: ${varianteActual?.estilo} ${varianteActual?.talle} (${torsoAnchoCm}×${torsoLargoCm} cm)`,
      `• Color: ${colorActual?.nombre}`,
      `• Capas: ${totalCapas}`,
      vistasTxt,
      '• Precio: A consultar / cotizar',
      collageUrl ? `• Collage: ${collageUrl}` : '',
      originales.length ? `• Originales:\n${originales.map((l) => `  - ${l}`).join('\n')}` : '',
      clienteContacto.trim() ? `• Contacto: ${clienteContacto.trim()}` : '',
      notaPedido.trim() ? `• Nota: ${notaPedido.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const confirmarYEnviarWhatsApp = async () => {
    setEnviandoWa(true);
    setEstadoPedido('Subiendo imagen...');
    try {
      let collageUrl = urlCollagePedido;
      const col = await generarCollage();
      if (col && !collageUrl) {
        const up = await subirStorage(col.blob, `collage-${varianteActual?.estilo}-${varianteActual?.talle}`);
        if (up) {
          collageUrl = up;
          setUrlCollagePedido(up);
        }
      }

      const originales = linksOriginalesPedido.length ? linksOriginalesPedido : await subirArchivosOriginalesClientes();
      setLinksOriginalesPedido(originales);

      const payload = {
        estampa_titulo: totalCapas > 0 ? `Remera personalizada (${totalCapas} capas)` : 'Remera personalizada',
        grupo: 'Multivista',
        subseccion: vistaActiva,
        color_remera: colorActual?.nombre || 'Negro',
        talle: `${varianteActual?.estilo} ${varianteActual?.talle} (${torsoAnchoCm}×${torsoLargoCm} cm)`,
        medida_label: 'A cotizar',
        encuadre_json: { capasPorVista, collage_url: collageUrl, originales },
        precio_total: 0,
        cliente_contacto: clienteContacto.trim(),
        nota: ['A cotizar', notaPedido.trim(), collageUrl ? `Collage: ${collageUrl}` : '', ...originales].filter(Boolean).join(' | '),
      };
      await fetch(`${supabaseUrl}/rest/v1/pedidos`, {
        method: 'POST',
        headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (mailWebhookUrl.trim()) {
        try {
          await fetch(mailWebhookUrl.trim(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...payload, resumen: construirTextoWhatsApp(collageUrl, originales) }),
          });
        } catch {}
      }
      await onPedidoGuardado?.();

      const msg = construirTextoWhatsApp(collageUrl, originales).slice(0, 1800);
      const urlWa = `https://wa.me/${whatsappNumero}?text=${encodeURIComponent(msg)}`;
      setWaUrlLista(urlWa);

      const opened = window.open(urlWa, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = urlWa;
      }
      setEstadoPedido('Pedido listo. Si WhatsApp no se abrió sola, tocá el enlace de abajo.');
    } finally {
      setEnviandoWa(false);
    }
  };

  return (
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
                if (f) agregarCapaArchivo(vistaActiva, f);
                e.currentTarget.value = '';
              }}
            />
          </label>
          {capaActiva && (
            <button type="button" disabled={procesandoFondo} onClick={aplicarQuitafondo} style={{ padding: '6px 10px', borderRadius: 8, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              {procesandoFondo ? 'Borrando...' : 'Borrar fondo'}
            </button>
          )}
          {guiaTallesUrl && (
            <button type="button" onClick={() => setVerGuiaTalles((v) => !v)} style={{ padding: '6px 10px', borderRadius: 8, border: `1px solid ${colorAcento}`, background: '#eff6ff', color: colorAcento, fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              {verGuiaTalles ? 'Ocultar guía' : 'Guía talles'}
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {VISTAS_REMERA.map((v) => {
          const cant = (capasPorVista[v.id] || []).length;
          const activa = vistaActiva === v.id;
          return (
            <button key={v.id} type="button" onClick={() => setVistaActiva(v.id)} style={{ padding: '7px 11px', borderRadius: 9, border: `1px solid ${colorAcento}`, background: activa ? colorAcento : '#f8fafc', color: activa ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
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
        <button type="button" onClick={() => setLupaActiva((v) => !v)} style={{ padding: '5px 11px', borderRadius: 8, border: `1px solid ${colorAcento}`, background: lupaActiva ? colorAcento : '#fff', color: lupaActiva ? '#fff' : colorAcento, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
          🔍 {lupaActiva ? 'Lupa ON' : 'Lupa'}
        </button>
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
        onMouseLeave={() => setLupaPos((p) => ({ ...p, visible: false }))}
        style={{ minHeight: 380, borderRadius: 14, background: 'radial-gradient(circle at 50% 35%, #f8fafc 0%, #cbd5e1 100%)', position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center', padding: '16px 14px 48px' }}
      >
        <div style={{ width: `${remeraAnchoPx}px`, height: `${remeraLargoPx}px`, position: 'relative', transform: `scale(${zoomVisor})`, transformOrigin: 'center center', transition: 'width 0.12s ease, height 0.12s ease, transform 0.14s ease' }}>
          {fotoEstiloVistaActual ? (
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              <img src={fotoEstiloVistaActual} alt={`${varianteActual?.estilo} ${vistaActiva}`} style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} />
              <div style={{ position: 'absolute', inset: 0, backgroundColor: colorActual?.hex || '#111827', mixBlendMode: (colorActual?.hex || '').toLowerCase() === '#f8fafc' ? 'normal' : 'multiply', opacity: (colorActual?.hex || '').toLowerCase() === '#f8fafc' ? 0 : 0.88, pointerEvents: 'none', WebkitMaskImage: `url(${fotoEstiloVistaActual})`, WebkitMaskSize: 'contain', WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskImage: `url(${fotoEstiloVistaActual})`, maskSize: 'contain', maskRepeat: 'no-repeat', maskPosition: 'center' }} />
            </div>
          ) : (
            <SiluetaRemera vista={vistaActiva} silueta={varianteActual?.silueta || 'clasico'} colorHex={colorActual?.hex || '#111827'} anchoCm={torsoAnchoCm} largoCm={torsoLargoCm} />
          )}

          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: `${areaEstampaAnchoPx}px`,
              height: `${areaEstampaAltoPx}px`,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            {capasVistaActual.map((capa) => {
              const escalaManga = esManga ? 0.68 : 1;
              const estAnchoPx = Math.min(areaEstampaAnchoPx * 0.96, Math.max(8, Math.round(capa.anchoCm * pxPorCm * escalaManga)));
              const estAltoPx = Math.min(areaEstampaAltoPx * 0.96, Math.max(8, Math.round(capa.altoCm * pxPorCm * escalaManga)));
              const offX = (capa.posX / 25) * Math.max(0, (areaEstampaAnchoPx - estAnchoPx) * 0.45);
              const offY = (capa.posY / 25) * Math.max(0, (areaEstampaAltoPx - estAltoPx) * 0.34);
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
                    outline: capaActiva?.id === capa.id ? `2px dashed ${colorAcento}` : 'none',
                  }}
                />
              );
            })}
          </div>
        </div>

        {lupaActiva && lupaPos.visible && capaActiva?.imagenUrl && (
          <div style={{ position: 'absolute', left: `calc(${lupaPos.x}% - 72px)`, top: `calc(${lupaPos.y}% - 72px)`, width: 144, height: 144, borderRadius: '50%', border: `3px solid ${colorAcento}`, backgroundColor: '#fff', overflow: 'hidden', pointerEvents: 'none' }}>
            <img src={capaActiva.imagenUrl} alt="Lupa" style={{ width: '100%', height: '100%', objectFit: 'contain', transform: 'scale(2.5)', transformOrigin: `${lupaPos.x}% ${lupaPos.y}%` }} />
          </div>
        )}
      </div>

      {capasVistaActual.length > 0 && (
        <div style={{ display: 'grid', gap: 6, background: '#f8fafc', padding: 10, borderRadius: 10, border: '1px solid #e2e8f0' }}>
          {capasVistaActual.map((c, idx) => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, background: '#fff', padding: '5px 8px', borderRadius: 8, flexWrap: 'wrap' }}>
              <button type="button" onClick={() => setCapaActivaPorVista((p) => ({ ...p, [vistaActiva]: c.id }))} style={{ flex: 1, minWidth: 120, textAlign: 'left', background: 'transparent', border: 'none', fontWeight: 800, cursor: 'pointer' }}>
                #{idx + 1} {c.titulo} {c.archivoLocal ? '(archivo cliente)' : ''}
              </button>
              <select
                value={vistaActiva}
                onChange={(e) => moverCapaAVista(c.id, e.target.value as VistaRemera)}
                style={{ fontSize: 11, borderRadius: 6, border: '1px solid #cbd5e1', padding: '2px 6px' }}
                title="Cambiar vista de la estampa"
              >
                {VISTAS_REMERA.map((v) => (
                  <option key={v.id} value={v.id}>{v.label}</option>
                ))}
              </select>
              <button type="button" onClick={() => moverCapaOrden(c.id, -1)}>↑</button>
              <button type="button" onClick={() => moverCapaOrden(c.id, 1)}>↓</button>
              <button type="button" onClick={() => eliminarCapa(c.id)} style={{ color: '#dc2626' }}>✕</button>
            </div>
          ))}
        </div>
      )}

      {capaActiva && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 11, fontWeight: 700 }}>
          <label>Ancho ({capaActiva.anchoCm.toFixed(1)} cm)<input type="range" min={5} max={maxAnchoEstampaCm} step={0.5} value={Math.min(maxAnchoEstampaCm, capaActiva.anchoCm)} onChange={(e) => { const v = Number(e.target.value); actualizarCapaActiva({ anchoCm: v, altoCm: capaActiva.bloquearProporcion ? Number(Math.min(maxAltoEstampaCm, Math.max(5, v * capaActiva.ratioImg)).toFixed(1)) : capaActiva.altoCm }); }} style={{ width: '100%' }} /></label>
          <label>Largo ({capaActiva.altoCm.toFixed(1)} cm)<input type="range" min={5} max={maxAltoEstampaCm} step={0.5} value={Math.min(maxAltoEstampaCm, capaActiva.altoCm)} onChange={(e) => actualizarCapaActiva({ altoCm: Number(e.target.value) })} style={{ width: '100%' }} /></label>
          <label>Mover X ({capaActiva.posX}%)<input type="range" min={-25} max={25} value={capaActiva.posX} onChange={(e) => actualizarCapaActiva({ posX: Number(e.target.value) })} style={{ width: '100%' }} /></label>
          <label>Mover Y ({capaActiva.posY}%)<input type="range" min={-25} max={25} value={capaActiva.posY} onChange={(e) => actualizarCapaActiva({ posY: Number(e.target.value) })} style={{ width: '100%' }} /></label>
        </div>
      )}

      <div>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 4 }}>Estilo de remera</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {estilosDisponibles.map((est) => (
            <button key={est} type="button" onClick={() => { setEstiloActivo(est); const first = variantes.find((v) => v.estilo === est); if (first) setVarianteId(first.id); }} style={{ padding: '7px 12px', borderRadius: 8, border: estiloActivo === est ? `2px solid ${colorAcento}` : '1px solid #cbd5e1', background: estiloActivo === est ? colorAcento : '#f8fafc', color: estiloActivo === est ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              {est}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 4 }}>Talle</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {variantesDelEstilo.map((v) => (
            <button key={v.id} type="button" onClick={() => setVarianteId(v.id)} style={{ padding: '7px 11px', borderRadius: 8, border: varianteActual?.id === v.id ? `2px solid ${colorAcento}` : '1px solid #cbd5e1', background: varianteActual?.id === v.id ? colorAcento : '#f8fafc', color: varianteActual?.id === v.id ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
              {v.talle} ({v.ancho_cm}×{v.largo_cm}cm)
            </button>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 4 }}>Color: <strong>{colorActual?.nombre}</strong></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {colores.map((c) => (
            <button key={c.id} type="button" title={c.nombre} onClick={() => setColorNombre(c.nombre)} style={{ width: 32, height: 32, borderRadius: '50%', background: c.hex, border: colorActual?.nombre === c.nombre ? `3px solid ${colorAcento}` : '2px solid #94a3b8', cursor: 'pointer' }} />
          ))}
        </div>
      </div>

      <input value={clienteContacto} onChange={(e) => setClienteContacto(e.target.value)} placeholder="Tu nombre o mail / teléfono" style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: '1px solid #cbd5e1' }} />
      <input value={notaPedido} onChange={(e) => setNotaPedido(e.target.value)} placeholder="Aclaraciones (opcional)" style={{ width: '100%', boxSizing: 'border-box', padding: 10, borderRadius: 10, border: '1px solid #cbd5e1' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
        <span style={{ fontWeight: 700, color: '#475569' }}>Precio ({varianteActual?.estilo} {varianteActual?.talle})</span>
        <span style={{ fontSize: 17, fontWeight: 900, color: colorAcento }}>A cotizar al enviar</span>
      </div>
      {estadoPedido && <div style={{ fontSize: 13, fontWeight: 700, color: colorAcento }}>{estadoPedido}</div>}

      <button type="button" disabled={enviandoWa} onClick={confirmarYEnviarWhatsApp} style={{ width: '100%', padding: 12, borderRadius: 12, border: 'none', background: '#22c55e', color: '#052e16', fontWeight: 900, cursor: 'pointer' }}>
        {enviandoWa ? 'Subiendo imagen...' : 'Confirmar por WhatsApp (a cotizar)'}
      </button>

      {waUrlLista && (
        <a href={waUrlLista} target="_blank" rel="noopener noreferrer" style={{ display: 'block', textAlign: 'center', fontSize: 12, fontWeight: 800, color: colorAcento }}>
          Abrir WhatsApp con el pedido listo
        </a>
      )}
    </aside>
  );
}
