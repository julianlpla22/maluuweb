import { useEffect, useMemo, useState } from 'react';

type Categoria = 'Todos' | 'Bebés' | 'Niños' | 'Damas' | 'Adultos';
type SeccionPrincipal = 'Tienda' | 'Estampas';
type GrupoEstampa = 'Semitono' | 'Entera';
type CorteRemera = 'clasico' | 'oversize' | 'mujer' | 'baby';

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
  precio_base: number;
}

interface VarianteRemera {
  id: string;
  nombre: string;
  corte: CorteRemera;
  ancho_cm: number;
  largo_cm: number;
  extra_precio: number;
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

const COLORES_REMERA = [
  { nombre: 'Negro', hex: '#111827' },
  { nombre: 'Rojo', hex: '#dc2626' },
  { nombre: 'Azul', hex: '#1d4ed8' },
  { nombre: 'Blanco', hex: '#f8fafc' },
  { nombre: 'Gris', hex: '#9ca3af' },
  { nombre: 'Verde', hex: '#16a34a' },
];

const VARIANTES_DEFAULT: VarianteRemera[] = [
  { id: 'clasico-s', nombre: 'Clásico S', corte: 'clasico', ancho_cm: 50, largo_cm: 70, extra_precio: 0 },
  { id: 'clasico-m', nombre: 'Clásico M', corte: 'clasico', ancho_cm: 53, largo_cm: 72, extra_precio: 0 },
  { id: 'clasico-l', nombre: 'Clásico L', corte: 'clasico', ancho_cm: 56, largo_cm: 74, extra_precio: 0 },
  { id: 'clasico-xl', nombre: 'Clásico XL', corte: 'clasico', ancho_cm: 59, largo_cm: 76, extra_precio: 1500 },
  { id: 'oversize-l', nombre: 'Oversize L', corte: 'oversize', ancho_cm: 60, largo_cm: 76, extra_precio: 2500 },
  { id: 'oversize-xl', nombre: 'XL Oversize', corte: 'oversize', ancho_cm: 64, largo_cm: 79, extra_precio: 3500 },
  { id: 'mujer-s', nombre: 'Mujer S', corte: 'mujer', ancho_cm: 45, largo_cm: 62, extra_precio: 0 },
  { id: 'mujer-m', nombre: 'Mujer M', corte: 'mujer', ancho_cm: 48, largo_cm: 64, extra_precio: 0 },
  { id: 'baby-tee', nombre: 'Baby tee', corte: 'baby', ancho_cm: 42, largo_cm: 50, extra_precio: 0 },
];

const SUBSECCIONES_DEFAULT: SubseccionEstampa[] = [
  { id: 'd1', grupo: 'Semitono', nombre: 'Remera negra' },
  { id: 'd2', grupo: 'Semitono', nombre: 'Remera blanca' },
  { id: 'd3', grupo: 'Semitono', nombre: 'Color' },
  { id: 'd4', grupo: 'Entera', nombre: 'Fútbol' },
  { id: 'd5', grupo: 'Entera', nombre: 'Automovilismo' },
  { id: 'd6', grupo: 'Entera', nombre: 'Variado' },
];

const PRODUCTOS_DEMO: Producto[] = [
  { id: 'demo-1', nombre: 'Body personalizado', categoria: 'Bebés', descripcion: 'Algodón suave con estampa a elección.', badge: 'Más pedido' },
  { id: 'demo-2', nombre: 'Remera infantil personalizada', categoria: 'Niños', descripcion: 'Cómics, series, fútbol o la idea que quieras.', badge: 'Personalizable' },
  { id: 'demo-3', nombre: 'Remera de dama personalizada', categoria: 'Damas', descripcion: 'Corte cómodo y estampas exclusivas a pedido.' },
  { id: 'demo-4', nombre: 'Remera adulto personalizada', categoria: 'Adultos', descripcion: 'Estampas en DTF sobre algodón de calidad.', badge: 'A medida' },
];

const waLink = (texto: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

const restHeaders = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

const formatoARS = (n: number) =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);

function SiluetaRemera({ corte, colorHex }: { corte: CorteRemera; colorHex: string }) {
  const stroke = colorHex === '#f8fafc' ? '#94a3b8' : 'rgba(15,23,42,0.28)';
  if (corte === 'baby') {
    return (
      <svg viewBox="0 0 300 280" style={{ width: '100%', height: '100%' }} aria-hidden="true">
        <path
          d="M92 36 L122 24 Q150 42 178 24 L208 36 L252 84 L224 118 L204 98 L204 218 L96 218 L96 98 L76 118 L48 84 Z"
          fill={colorHex}
          stroke={stroke}
          strokeWidth="3"
        />
      </svg>
    );
  }
  if (corte === 'mujer') {
    return (
      <svg viewBox="0 0 300 320" style={{ width: '100%', height: '100%' }} aria-hidden="true">
        <path
          d="M96 34 L125 22 Q150 40 175 22 L204 34 L248 82 L222 114 L200 96 L212 288 L88 288 L100 96 L78 114 L52 82 Z"
          fill={colorHex}
          stroke={stroke}
          strokeWidth="3"
        />
      </svg>
    );
  }
  if (corte === 'oversize') {
    return (
      <svg viewBox="0 0 320 330" style={{ width: '100%', height: '100%' }} aria-hidden="true">
        <path
          d="M84 32 L130 20 Q160 40 190 20 L236 32 L302 92 L274 134 L236 108 L242 302 L78 302 L84 108 L46 134 L18 92 Z"
          fill={colorHex}
          stroke={stroke}
          strokeWidth="3"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 300 330" style={{ width: '100%', height: '100%' }} aria-hidden="true">
      <path
        d="M90 34 L126 22 Q150 38 174 22 L210 34 L264 88 L236 126 L208 102 L208 300 L92 300 L92 102 L64 126 L36 88 Z"
        fill={colorHex}
        stroke={stroke}
        strokeWidth="3"
      />
    </svg>
  );
}

export default function App() {
  const [seccion, setSeccion] = useState<SeccionPrincipal>('Tienda');
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria>('Todos');

  const [productos, setProductos] = useState<Producto[]>([]);
  const [estampas, setEstampas] = useState<Estampa[]>([]);
  const [subsecciones, setSubsecciones] = useState<SubseccionEstampa[]>(SUBSECCIONES_DEFAULT);
  const [variantes, setVariantes] = useState<VarianteRemera[]>(VARIANTES_DEFAULT);
  const [guiaTallesUrl, setGuiaTallesUrl] = useState('');
  const [mailWebhookUrl, setMailWebhookUrl] = useState('');
  const [pedidos, setPedidos] = useState<PedidoGuardado[]>([]);
  const [cargando, setCargando] = useState(true);

  const [grupoFiltro, setGrupoFiltro] = useState<GrupoEstampa>('Semitono');
  const [subseccionFiltro, setSubseccionFiltro] = useState<string>('Todas');

  // Visor cliente
  const [estampaSelId, setEstampaSelId] = useState<string>('');
  const [estampaPropiaUrl, setEstampaPropiaUrl] = useState<string>('');
  const [colorRemera, setColorRemera] = useState(COLORES_REMERA[0].nombre);
  const [varianteId, setVarianteId] = useState<string>(VARIANTES_DEFAULT[2].id);
  const [posX, setPosX] = useState(0); // -25 a 25 (%)
  const [posY, setPosY] = useState(-6); // -25 a 25 (%)
  const [anchoEstampaPct, setAnchoEstampaPct] = useState(38); // % del ancho real de la remera
  const [clienteContacto, setClienteContacto] = useState('');
  const [notaPedido, setNotaPedido] = useState('');
  const [estadoPedido, setEstadoPedido] = useState('');
  const [verGuiaTalles, setVerGuiaTalles] = useState(false);

  // Admin
  const [mostrarAdmin, setMostrarAdmin] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#admin'
  );
  const [adminTab, setAdminTab] = useState<'estampas' | 'productos' | 'config' | 'pedidos'>('estampas');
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

  // Form estampa
  const [estTitulo, setEstTitulo] = useState('');
  const [estGrupo, setEstGrupo] = useState<GrupoEstampa>('Semitono');
  const [estSubseccion, setEstSubseccion] = useState('Remera negra');
  const [estPrecioBase, setEstPrecioBase] = useState('16000');
  const [estImagenUrl, setEstImagenUrl] = useState('');

  // Form subsección y variantes
  const [nuevaSubGrupo, setNuevaSubGrupo] = useState<GrupoEstampa>('Semitono');
  const [nuevaSubNombre, setNuevaSubNombre] = useState('');
  const [varNombre, setVarNombre] = useState('');
  const [varCorte, setVarCorte] = useState<CorteRemera>('oversize');
  const [varAncho, setVarAncho] = useState('62');
  const [varLargo, setVarLargo] = useState('78');
  const [varExtra, setVarExtra] = useState('2500');

  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeAdmin, setMensajeAdmin] = useState('');

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const [rProd, rEst, rSub, rCfg, rPed] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/productos?select=*&order=created_at.desc`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/estampas?select=*&order=created_at.desc`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/subsecciones_estampas?select=*&order=created_at.asc`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default&select=*`, { headers: restHeaders }),
        fetch(`${SUPABASE_URL}/rest/v1/pedidos?select=*&order=created_at.desc`, { headers: restHeaders }),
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
          }
          setGuiaTallesUrl(cfgs[0].guia_talles_url || '');
          setMailWebhookUrl(cfgs[0].mail_webhook_url || '');
        }
      }
      if (rPed.ok) setPedidos(await rPed.json());
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const subseccionesDelGrupo = useMemo(
    () => subsecciones.filter((s) => s.grupo === grupoFiltro),
    [subsecciones, grupoFiltro]
  );

  const estampasFiltradas = useMemo(() => {
    return estampas.filter((e) => {
      if (e.tipo !== grupoFiltro) return false;
      if (subseccionFiltro !== 'Todas' && e.subseccion !== subseccionFiltro) return false;
      return true;
    });
  }, [estampas, grupoFiltro, subseccionFiltro]);

  const estampaActual = useMemo(
    () => estampas.find((e) => e.id === estampaSelId) || estampasFiltradas[0] || estampas[0],
    [estampas, estampasFiltradas, estampaSelId]
  );

  const imagenVisor = estampaPropiaUrl || estampaActual?.imagen_url || '';
  const varianteActual = useMemo(
    () => variantes.find((v) => v.id === varianteId) || variantes[0] || VARIANTES_DEFAULT[0],
    [variantes, varianteId]
  );

  const anchoEstampaCm = ((varianteActual.ancho_cm * anchoEstampaPct) / 100).toFixed(1);
  const altoEstampaCm = ((varianteActual.ancho_cm * anchoEstampaPct * 1.15) / 100).toFixed(1);
  const extraMedida = Number(anchoEstampaCm) > 25 ? 4500 : Number(anchoEstampaCm) > 16 ? 2500 : 0;
  const precioTotal = (estampaActual?.precio_base || 16000) + (varianteActual.extra_precio || 0) + extraMedida;
  const colorObj = COLORES_REMERA.find((c) => c.nombre === colorRemera) || COLORES_REMERA[0];

  const productosVisibles = productos.length > 0 ? productos : PRODUCTOS_DEMO;
  const productosFiltrados = useMemo(
    () => (categoriaActiva === 'Todos' ? productosVisibles : productosVisibles.filter((p) => p.categoria === categoriaActiva)),
    [categoriaActiva, productosVisibles]
  );

  const subirFotoBucket = async (file: File, prefijo: string): Promise<string | null> => {
    setSubiendoFoto(true);
    setMensajeAdmin('Subiendo imagen...');
    try {
      const ext = file.name.split('.').pop() || 'png';
      const fileName = `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${fileName}`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          'Content-Type': file.type || 'image/png',
          'x-upsert': 'true',
        },
        body: file,
      });
      if (!res.ok) throw new Error(await res.text());
      const url = `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`;
      setMensajeAdmin('Imagen subida.');
      return url;
    } catch (e: any) {
      setMensajeAdmin(`Error al subir: ${e?.message || 'revisá el bucket'}`);
      return null;
    } finally {
      setSubiendoFoto(false);
    }
  };

  const guardarVariantesEnSupabase = async (lista: VarianteRemera[]) => {
    setVariantes(lista);
    const res = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, {
      method: 'PATCH',
      headers: restHeaders,
      body: JSON.stringify({ variantes_json: lista }),
    });
    setMensajeAdmin(res.ok ? 'Variantes guardadas.' : 'Error al guardar variantes.');
  };

  const agregarVariante = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!varNombre.trim()) return;
    const nueva: VarianteRemera = {
      id: `var-${Date.now()}`,
      nombre: varNombre.trim(),
      corte: varCorte,
      ancho_cm: Number(varAncho) || 55,
      largo_cm: Number(varLargo) || 72,
      extra_precio: Number(varExtra) || 0,
    };
    setVarNombre('');
    await guardarVariantesEnSupabase([...variantes, nueva]);
  };

  const guardarConfigExtra = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${SUPABASE_URL}/rest/v1/config_estampas?id=eq.default`, {
      method: 'PATCH',
      headers: restHeaders,
      body: JSON.stringify({
        guia_talles_url: guiaTallesUrl.trim(),
        mail_webhook_url: mailWebhookUrl.trim(),
      }),
    });
    setMensajeAdmin(res.ok ? 'Guía y mail guardados.' : 'Error al guardar.');
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setGuardando(true);
    const payload = {
      nombre: nombre.trim(),
      categoria,
      descripcion: descripcion.trim(),
      precio: precio.trim(),
      badge: badge.trim(),
      imagen_url: imagenUrl.trim(),
    };
    const url = editProdId
      ? `${SUPABASE_URL}/rest/v1/productos?id=eq.${encodeURIComponent(editProdId)}`
      : `${SUPABASE_URL}/rest/v1/productos`;
    const res = await fetch(url, {
      method: editProdId ? 'PATCH' : 'POST',
      headers: { ...restHeaders, Prefer: 'return=representation' },
      body: JSON.stringify(payload),
    });
    setGuardando(false);
    if (res.ok) {
      setEditProdId(null);
      setNombre('');
      setDescripcion('');
      setPrecio('');
      setBadge('');
      setImagenUrl('');
      setMensajeAdmin('Producto guardado.');
      await cargarTodo();
    }
  };

  const guardarEstampa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estTitulo.trim()) return;
    setGuardando(true);
    const payload = {
      titulo: estTitulo.trim(),
      tipo: estGrupo,
      subseccion: estSubseccion,
      precio_base: Number(estPrecioBase) || 0,
      imagen_url: estImagenUrl.trim(),
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/estampas`, {
      method: 'POST',
      headers: { ...restHeaders, Prefer: 'return=representation' },
      body: JSON.stringify(payload),
    });
    setGuardando(false);
    if (res.ok) {
      setEstTitulo('');
      setEstImagenUrl('');
      setMensajeAdmin('Estampa guardada.');
      await cargarTodo();
    }
  };

  const agregarSubseccion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaSubNombre.trim()) return;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/subsecciones_estampas`, {
      method: 'POST',
      headers: restHeaders,
      body: JSON.stringify({ grupo: nuevaSubGrupo, nombre: nuevaSubNombre.trim() }),
    });
    if (res.ok) {
      setNuevaSubNombre('');
      setMensajeAdmin('Subsección agregada.');
      await cargarTodo();
    }
  };

  const borrarRegistro = async (tabla: string, id: string) => {
    if (!window.confirm('¿Borrar este registro?')) return;
    await fetch(`${SUPABASE_URL}/rest/v1/${tabla}?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: restHeaders,
    });
    await cargarTodo();
  };

  const medidaResumen = `${anchoEstampaCm} × ${altoEstampaCm} cm aprox.`;

  const textoResumenPedido = () =>
    [
      'Hola MA LU! Pedido confirmado:',
      `• Estampa: ${estampaPropiaUrl ? 'Subida por cliente' : estampaActual?.titulo || 'A elección'}`,
      `• Variante: ${varianteActual.nombre} (${varianteActual.ancho_cm}×${varianteActual.largo_cm} cm)`,
      `• Color remera: ${colorRemera}`,
      `• Medida estampa: ${medidaResumen}`,
      `• Encuadre: X=${posX}%, Y=${posY}%`,
      `• Total: ${formatoARS(precioTotal)}`,
      clienteContacto.trim() ? `• Contacto: ${clienteContacto.trim()}` : '',
      notaPedido.trim() ? `• Nota: ${notaPedido.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const confirmarEnWebYMail = async () => {
    setEstadoPedido('Guardando pedido...');
    const payload = {
      estampa_titulo: estampaPropiaUrl ? 'Subida por cliente' : estampaActual?.titulo || 'A elección',
      grupo: grupoFiltro,
      subseccion: estampaActual?.subseccion || subseccionFiltro,
      color_remera: colorRemera,
      talle: varianteActual.nombre,
      medida_label: medidaResumen,
      encuadre_json: { posX, posY, anchoEstampaPct, anchoEstampaCm, imagenVisor },
      precio_total: precioTotal,
      cliente_contacto: clienteContacto.trim(),
      nota: notaPedido.trim(),
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/pedidos`, {
      method: 'POST',
      headers: restHeaders,
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setEstadoPedido('No se pudo guardar el pedido.');
      return;
    }
    if (mailWebhookUrl.trim()) {
      try {
        await fetch(mailWebhookUrl.trim(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, resumen: textoResumenPedido() }),
        });
      } catch {
        // Ignora fallo externo si ya quedó en Supabase
      }
    }
    setEstadoPedido('Pedido guardado en la web. Podés enviarlo también por WhatsApp.');
    await cargarTodo();
  };

  if (mostrarAdmin) {
    return (
      <div style={{ fontFamily: 'system-ui, sans-serif', background: '#0f172a', color: '#f8fafc', minHeight: '100vh', padding: 20 }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <h1 style={{ margin: 0, fontSize: 22 }}>Panel Admin · MA LU</h1>
            <button type="button" onClick={() => setMostrarAdmin(false)} style={btnSecundario}>Volver a la web</button>
          </div>

          {!autenticado ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (claveInput === ADMIN_PASS) { setAutenticado(true); setErrorClave(''); }
                else setErrorClave('Clave incorrecta');
              }}
              style={{ maxWidth: 360, margin: '40px auto', background: '#1e293b', padding: 22, borderRadius: 14 }}
            >
              <input type="password" value={claveInput} onChange={(e) => setClaveInput(e.target.value)} placeholder="Clave admin" style={{ ...inputDark, marginBottom: 10 }} />
              {errorClave && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 10 }}>{errorClave}</div>}
              <button type="submit" style={btnVerde}>Entrar</button>
            </form>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                {(
                  [
                    ['estampas', `Estampas (${estampas.length})`],
                    ['productos', `Productos (${productos.length})`],
                    ['config', 'Medidas, Talles y Subsecciones'],
                    ['pedidos', `Pedidos (${pedidos.length})`],
                  ] as const
                ).map(([k, lbl]) => (
                  <button key={k} type="button" onClick={() => { setAdminTab(k); setMensajeAdmin(''); }} style={{ padding: '9px 14px', borderRadius: 10, border: 'none', background: adminTab === k ? '#2563eb' : '#1e293b', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>
                    {lbl}
                  </button>
                ))}
              </div>

              {mensajeAdmin && <div style={{ marginBottom: 12, color: '#fde047', fontWeight: 700 }}>{mensajeAdmin}</div>}

              {adminTab === 'estampas' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <form onSubmit={guardarEstampa} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Nueva estampa</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                      <input value={estTitulo} onChange={(e) => setEstTitulo(e.target.value)} placeholder="Título *" required style={inputDark} />
                      <select value={estGrupo} onChange={(e) => { const g = e.target.value as GrupoEstampa; setEstGrupo(g); setEstSubseccion(subsecciones.find((s) => s.grupo === g)?.nombre || 'Variado'); }} style={inputDark}>
                        <option value="Semitono">Semitono</option>
                        <option value="Entera">Entera</option>
                      </select>
                      <select value={estSubseccion} onChange={(e) => setEstSubseccion(e.target.value)} style={inputDark}>
                        {subsecciones.filter((s) => s.grupo === estGrupo).map((s) => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
                      </select>
                      <input type="number" value={estPrecioBase} onChange={(e) => setEstPrecioBase(e.target.value)} placeholder="Precio base" style={inputDark} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <input type="file" accept="image/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirFotoBucket(f, 'estampa'); if (url) setEstImagenUrl(url); } }} />
                      {estImagenUrl && <img src={estImagenUrl} alt="Preview" style={{ width: 64, height: 64, objectFit: 'contain', background: '#0f172a', borderRadius: 8 }} />}
                    </div>
                    <button type="submit" disabled={guardando || subiendoFoto} style={btnVerde}>Guardar estampa</button>
                  </form>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {estampas.map((est) => (
                      <div key={est.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1e293b', padding: 10, borderRadius: 10 }}>
                        {est.imagen_url && <img src={est.imagen_url} alt={est.titulo} style={{ width: 46, height: 46, objectFit: 'contain' }} />}
                        <div style={{ flex: 1 }}><strong>{est.titulo}</strong> · {est.tipo} / {est.subseccion} · {formatoARS(est.precio_base)}</div>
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <input type="file" accept="image/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirFotoBucket(f, 'producto'); if (url) setImagenUrl(url); } }} />
                      {imagenUrl && <img src={imagenUrl} alt="Preview" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }} />}
                    </div>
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

              {adminTab === 'config' && (
                <div style={{ display: 'grid', gap: 18 }}>
                  <form onSubmit={agregarSubseccion} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Subsecciones de Semitono y Entera</h2>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <select value={nuevaSubGrupo} onChange={(e) => setNuevaSubGrupo(e.target.value as GrupoEstampa)} style={{ ...inputDark, width: 160 }}>
                        <option value="Semitono">Semitono</option>
                        <option value="Entera">Entera</option>
                      </select>
                      <input value={nuevaSubNombre} onChange={(e) => setNuevaSubNombre(e.target.value)} placeholder="Ej: Remera negra / Fútbol / Automovilismo" style={{ ...inputDark, flex: 1, minWidth: 200 }} />
                      <button type="submit" style={{ ...btnVerde, width: 'auto', padding: '10px 18px' }}>Agregar</button>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {subsecciones.map((s) => (
                        <span key={s.id} style={{ background: '#0f172a', padding: '6px 10px', borderRadius: 999, fontSize: 12, border: '1px solid #334155' }}>
                          {s.grupo}: <strong>{s.nombre}</strong>
                        </span>
                      ))}
                    </div>
                  </form>

                  <form onSubmit={agregarVariante} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Variantes de remeras y medidas reales (cm)</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
                      <input value={varNombre} onChange={(e) => setVarNombre(e.target.value)} placeholder="Ej: XL Oversize" style={inputDark} />
                      <select value={varCorte} onChange={(e) => setVarCorte(e.target.value as CorteRemera)} style={inputDark}>
                        <option value="clasico">Clásico</option>
                        <option value="oversize">Oversize</option>
                        <option value="mujer">Mujer</option>
                        <option value="baby">Baby tee</option>
                      </select>
                      <input type="number" value={varAncho} onChange={(e) => setVarAncho(e.target.value)} placeholder="Ancho cm" style={inputDark} />
                      <input type="number" value={varLargo} onChange={(e) => setVarLargo(e.target.value)} placeholder="Largo cm" style={inputDark} />
                      <input type="number" value={varExtra} onChange={(e) => setVarExtra(e.target.value)} placeholder="Extra $" style={inputDark} />
                    </div>
                    <button type="submit" style={btnVerde}>Agregar variante de remera</button>

                    <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
                      {variantes.map((v) => (
                        <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#0f172a', padding: '8px 12px', borderRadius: 10, fontSize: 13 }}>
                          <span><strong>{v.nombre}</strong> ({v.corte}) · {v.ancho_cm}×{v.largo_cm} cm · +{formatoARS(v.extra_precio)}</span>
                          <button type="button" onClick={() => guardarVariantesEnSupabase(variantes.filter((x) => x.id !== v.id))} style={btnRojo}>Quitar</button>
                        </div>
                      ))}
                    </div>
                  </form>

                  <form onSubmit={guardarConfigExtra} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 10 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Foto de guía de talles y webhook de mail</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <input type="file" accept="image/*" disabled={subiendoFoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const url = await subirFotoBucket(f, 'guia-talles'); if (url) setGuiaTallesUrl(url); } }} />
                      {guiaTallesUrl && <img src={guiaTallesUrl} alt="Guía talles" style={{ width: 80, height: 60, objectFit: 'contain', background: '#0f172a', borderRadius: 8 }} />}
                    </div>
                    <input value={mailWebhookUrl} onChange={(e) => setMailWebhookUrl(e.target.value)} placeholder="Webhook opcional para mail (Formspree / Worker)" style={inputDark} />
                    <button type="submit" style={btnVerde}>Guardar guía y mail</button>
                  </form>
                </div>
              )}

              {adminTab === 'pedidos' && (
                <div style={{ display: 'grid', gap: 10 }}>
                  {pedidos.length === 0 ? (
                    <div style={{ background: '#1e293b', padding: 18, borderRadius: 14, color: '#94a3b8' }}>Sin pedidos confirmados todavía.</div>
                  ) : (
                    pedidos.map((p) => (
                      <div key={p.id} style={{ background: '#1e293b', padding: 14, borderRadius: 12, fontSize: 13 }}>
                        <strong>{p.estampa_titulo}</strong> — {p.talle} · Color: {p.color_remera} · Estampa: {p.medida_label} · <strong>{formatoARS(p.precio_total)}</strong>
                        {p.cliente_contacto && <div>Contacto: {p.cliente_contacto}</div>}
                        {p.nota && <div>Nota: {p.nota}</div>}
                      </div>
                    ))
                  )}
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
      <header style={{ background: 'linear-gradient(135deg, #002b8e 0%, #001f6b 100%)', color: '#fff', padding: '28px 16px 32px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '28px 48px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <img src={LOGO_SRC} alt="Malu personalizados" style={{ width: 'clamp(170px, 24vw, 240px)', height: 'clamp(170px, 24vw, 240px)', borderRadius: '50%', objectFit: 'cover', background: '#fdf6dc' }} />
            <h1 style={{ margin: '14px 0 4px', fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 900 }}>Indumentaria personalizada</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#dbeafe', fontWeight: 600 }}>Bebés · Niños · Damas · Adultos — Galería Panamericana, Calle 8 N° 774</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <a href={waLink('Hola MA LU! Quiero consultar por indumentaria personalizada.')} target="_blank" rel="noreferrer" style={socialLink}><span style={{ ...circleIcon, background: '#22c55e' }}>WA</span><span>221-6547982</span></a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" style={socialLink}><span style={{ ...circleIcon, background: '#d6249f' }}>IG</span><span>MALU.COMICS</span></a>
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" style={socialLink}><span style={{ ...circleIcon, background: '#1877f2' }}>FB</span><span>MA LU</span></a>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 16px 48px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          {(
            [
              ['Tienda', 'Catálogo / Tienda'],
              ['Estampas', 'Estampas (Armá tu remera)'],
            ] as const
          ).map(([tab, lbl]) => {
            const active = seccion === tab;
            return (
              <button key={tab} type="button" onClick={() => setSeccion(tab)} style={{ padding: '12px 26px', borderRadius: 999, border: '2px solid #002b8e', background: active ? '#002b8e' : '#fff', color: active ? '#fff' : '#002b8e', fontWeight: 900, fontSize: 15, cursor: 'pointer' }}>
                {lbl}
              </button>
            );
          })}
        </div>

        {seccion === 'Tienda' ? (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 24 }}>
              {CATEGORIAS.map((cat) => (
                <button key={cat} type="button" onClick={() => setCategoriaActiva(cat)} style={{ padding: '10px 20px', borderRadius: 999, border: categoriaActiva === cat ? '2px solid #002b8e' : '2px solid #cbd5e1', background: categoriaActiva === cat ? '#002b8e' : '#fff', color: categoriaActiva === cat ? '#fff' : '#0f172a', fontWeight: 800, cursor: 'pointer' }}>
                  {cat}
                </button>
              ))}
            </div>
            {cargando ? (
              <div style={{ textAlign: 'center', padding: 32 }}>Cargando...</div>
            ) : (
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
            {/* GALERÍA DE ESTAMPAS */}
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                {(['Semitono', 'Entera'] as const).map((g) => (
                  <button key={g} type="button" onClick={() => { setGrupoFiltro(g); setSubseccionFiltro('Todas'); }} style={{ padding: '9px 18px', borderRadius: 999, border: '2px solid #002b8e', background: grupoFiltro === g ? '#002b8e' : '#fff', color: grupoFiltro === g ? '#fff' : '#002b8e', fontWeight: 900, cursor: 'pointer' }}>
                    {g}
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
                {['Todas', ...subseccionesDelGrupo.map((s) => s.nombre)].map((sub) => (
                  <button key={sub} type="button" onClick={() => setSubseccionFiltro(sub)} style={{ padding: '6px 12px', borderRadius: 999, border: '1px solid #cbd5e1', background: subseccionFiltro === sub ? '#0f172a' : '#fff', color: subseccionFiltro === sub ? '#fff' : '#0f172a', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
                    {sub}
                  </button>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))', gap: 12 }}>
                {estampasFiltradas.map((est) => (
                  <button key={est.id} type="button" onClick={() => { setEstampaPropiaUrl(''); setEstampaSelId(est.id); }} style={{ textAlign: 'left', background: '#fff', border: !estampaPropiaUrl && est.id === estampaActual?.id ? '3px solid #002b8e' : '1px solid #cbd5e1', borderRadius: 14, padding: 10, cursor: 'pointer' }}>
                    <div style={{ height: 110, background: '#f8fafc', borderRadius: 10, display: 'grid', placeItems: 'center', marginBottom: 8 }}>
                      {est.imagen_url ? <img src={est.imagen_url} alt={est.titulo} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /> : <span style={{ fontSize: 11, color: '#64748b' }}>{est.subseccion}</span>}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 13 }}>{est.titulo}</div>
                    <div style={{ fontSize: 11, color: '#002b8e', fontWeight: 700 }}>{est.subseccion} · {formatoARS(est.precio_base)}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* VISOR CON REMERA + ESTAMPA ARRASTRABLE/ESCALABLE */}
            <aside style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 18, padding: 20, boxShadow: '0 8px 24px rgba(15,23,42,0.08)', display: 'grid', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 19, color: '#002b8e' }}>Visor de remera</h2>
                <label style={{ padding: '6px 10px', borderRadius: 8, background: '#002b8e', color: '#fff', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                  Subir mi estampa
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setEstampaPropiaUrl(URL.createObjectURL(f));
                    }}
                  />
                </label>
                {guiaTallesUrl && (
                  <button type="button" onClick={() => setVerGuiaTalles((v) => !v)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #002b8e', background: '#eff6ff', color: '#002b8e', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                    {verGuiaTalles ? 'Ocultar guía' : 'Guía talles'}
                  </button>
                )}
              </div>

              {verGuiaTalles && guiaTallesUrl && (
                <img src={guiaTallesUrl} alt="Guía de talles" style={{ width: '100%', maxHeight: 220, objectFit: 'contain', borderRadius: 10, border: '1px solid #e2e8f0' }} />
              )}

              <div style={{ height: 290, borderRadius: 14, background: '#e2e8f0', position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
                <div style={{ width: '82%', height: '92%', position: 'relative' }}>
                  <SiluetaRemera corte={varianteActual.corte} colorHex={colorObj.hex} />
                  {imagenVisor && (
                    <img
                      src={imagenVisor}
                      alt="Estampa en remera"
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        width: `${anchoEstampaPct}%`,
                        maxHeight: '46%',
                        objectFit: 'contain',
                        transform: `translate(calc(-50% + ${posX}%), calc(-50% + ${posY}%))`,
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                </div>
                <div style={{ position: 'absolute', bottom: 8, right: 10, background: 'rgba(15,23,42,0.82)', color: '#fff', padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 800 }}>
                  Estampa: {medidaResumen}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, fontSize: 11, fontWeight: 700 }}>
                <label>Mover X <input type="range" min={-22} max={22} value={posX} onChange={(e) => setPosX(Number(e.target.value))} style={{ width: '100%' }} /></label>
                <label>Mover Y <input type="range" min={-22} max={22} value={posY} onChange={(e) => setPosY(Number(e.target.value))} style={{ width: '100%' }} /></label>
                <label>Tamaño ({anchoEstampaPct}%) <input type="range" min={18} max={62} value={anchoEstampaPct} onChange={(e) => setAnchoEstampaPct(Number(e.target.value))} style={{ width: '100%' }} /></label>
              </div>

              <div>
                <label style={labelLight}>Color de remera: <strong>{colorRemera}</strong></label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {COLORES_REMERA.map((c) => (
                    <button key={c.nombre} type="button" title={c.nombre} onClick={() => setColorRemera(c.nombre)} style={{ width: 32, height: 32, borderRadius: '50%', background: c.hex, border: colorRemera === c.nombre ? '3px solid #002b8e' : '2px solid #94a3b8', cursor: 'pointer' }} />
                  ))}
                </div>
              </div>

              <div>
                <label style={labelLight}>Variante / Talle de remera</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {variantes.map((v) => (
                    <button key={v.id} type="button" onClick={() => setVarianteId(v.id)} style={{ padding: '7px 11px', borderRadius: 8, border: varianteActual.id === v.id ? '2px solid #002b8e' : '1px solid #cbd5e1', background: varianteActual.id === v.id ? '#002b8e' : '#f8fafc', color: varianteActual.id === v.id ? '#fff' : '#0f172a', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                      {v.nombre} ({v.ancho_cm}cm)
                    </button>
                  ))}
                </div>
              </div>

              <input value={clienteContacto} onChange={(e) => setClienteContacto(e.target.value)} placeholder="Tu nombre o mail / teléfono" style={selectLight} />
              <input value={notaPedido} onChange={(e) => setNotaPedido(e.target.value)} placeholder="Aclaraciones (opcional)" style={selectLight} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
                <span style={{ fontWeight: 700, color: '#475569' }}>Total ({varianteActual.nombre})</span>
                <span style={{ fontSize: 24, fontWeight: 900, color: '#002b8e' }}>{formatoARS(precioTotal)}</span>
              </div>

              {estadoPedido && <div style={{ fontSize: 13, fontWeight: 700, color: '#002b8e' }}>{estadoPedido}</div>}

              <button type="button" onClick={confirmarEnWebYMail} style={{ width: '100%', padding: 12, borderRadius: 12, border: 'none', background: '#002b8e', color: '#fff', fontWeight: 900, cursor: 'pointer' }}>
                Confirmar pedido en la web (y mail)
              </button>

              <a href={waLink(textoResumenPedido())} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: 12, borderRadius: 12, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 900 }}>
                Confirmar por WhatsApp
              </a>
            </aside>
          </div>
        )}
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

const socialLink: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: '#fff', fontSize: 'clamp(20px, 2.8vw, 30px)', fontWeight: 900 };
const circleIcon: React.CSSProperties = { width: 48, height: 48, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 900 };
const labelLight: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 4 };
const selectLight: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14 };
const inputDark: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #475569', background: '#0f172a', color: '#f8fafc', fontSize: 14 };
const btnVerde: React.CSSProperties = { width: '100%', padding: 11, borderRadius: 10, border: 'none', background: '#22c55e', color: '#052e16', fontWeight: 900, cursor: 'pointer' };
const btnSecundario: React.CSSProperties = { padding: '8px 14px', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #475569', cursor: 'pointer' };
const btnAzul: React.CSSProperties = { background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' };
const btnRojo: React.CSSProperties = { background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' };
