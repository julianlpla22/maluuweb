import { useEffect, useMemo, useState } from 'react';

type Categoria = 'Todos' | 'Bebés' | 'Niños' | 'Damas' | 'Adultos';
type SeccionPrincipal = 'Tienda' | 'Estampas';
type TipoEstampa = 'Todas' | 'Semitono' | 'Entera';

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

interface Estampa {
  id: string;
  titulo: string;
  tipo: 'Semitono' | 'Entera';
  imagen_url: string;
  precio_base: number;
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
  { nombre: 'Blanco', hex: '#f8fafc' },
  { nombre: 'Gris melange', hex: '#9ca3af' },
  { nombre: 'Azul marino', hex: '#1e3a8a' },
  { nombre: 'Rojo', hex: '#dc2626' },
  { nombre: 'Verde', hex: '#16a34a' },
];

const TALLES = ['2', '4', '6', '8', '10', '12', '14', 'S', 'M', 'L', 'XL', 'XXL'];

const MEDIDAS_ESTAMPA = [
  { label: 'Pecho (10 × 10 cm)', extra: 0 },
  { label: 'A4 (21 × 29 cm)', extra: 3500 },
  { label: 'Frente / Espalda grande (28 × 40 cm)', extra: 6500 },
];

const ESTAMPAS_DEMO: Estampa[] = [
  {
    id: 'est-demo-1',
    titulo: 'Dino cómic semitono',
    tipo: 'Semitono',
    imagen_url: '',
    precio_base: 16000,
  },
  {
    id: 'est-demo-2',
    titulo: 'Calavera retro entera',
    tipo: 'Entera',
    imagen_url: '',
    precio_base: 17500,
  },
  {
    id: 'est-demo-3',
    titulo: 'Fútbol clásico semitono',
    tipo: 'Semitono',
    imagen_url: '',
    precio_base: 16000,
  },
];

const PRODUCTOS_DEMO: Producto[] = [
  {
    id: 'demo-1',
    nombre: 'Body personalizado',
    categoria: 'Bebés',
    descripcion: 'Algodón suave con estampa a elección.',
    badge: 'Más pedido',
  },
  {
    id: 'demo-2',
    nombre: 'Remera infantil personalizada',
    categoria: 'Niños',
    descripcion: 'Cómics, series, fútbol o la idea que quieras.',
    badge: 'Personalizable',
  },
  {
    id: 'demo-3',
    nombre: 'Remera de dama personalizada',
    categoria: 'Damas',
    descripcion: 'Corte cómodo y estampas exclusivas a pedido.',
  },
  {
    id: 'demo-4',
    nombre: 'Remera adulto personalizada',
    categoria: 'Adultos',
    descripcion: 'Estampas en DTF sobre algodón de calidad.',
    badge: 'A medida',
  },
];

const waLink = (texto: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

const restHeaders = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

const formatoARS = (n: number) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(n);

export default function App() {
  const [seccion, setSeccion] = useState<SeccionPrincipal>('Estampas');
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria>('Todos');
  const [tipoEstampaFiltro, setTipoEstampaFiltro] = useState<TipoEstampa>('Todas');

  const [productos, setProductos] = useState<Producto[]>([]);
  const [estampas, setEstampas] = useState<Estampa[]>([]);
  const [cargando, setCargando] = useState(true);

  // Configurador de pedido de estampa + remera
  const listaEstampas = estampas.length > 0 ? estampas : ESTAMPAS_DEMO;
  const [estampaSelId, setEstampaSelId] = useState<string>('');
  const [colorRemera, setColorRemera] = useState(COLORES_REMERA[0].nombre);
  const [talle, setTalle] = useState('L');
  const [medidaIdx, setMedidaIdx] = useState(1);
  const [notaPedido, setNotaPedido] = useState('');

  // Admin
  const [mostrarAdmin, setMostrarAdmin] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#admin'
  );
  const [adminTab, setAdminTab] = useState<'productos' | 'estampas'>('estampas');
  const [autenticado, setAutenticado] = useState(false);
  const [claveInput, setClaveInput] = useState('');
  const [errorClave, setErrorClave] = useState('');

  // Form producto
  const [editId, setEditId] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<Exclude<Categoria, 'Todos'>>('Bebés');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [badge, setBadge] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');

  // Form estampa
  const [estTitulo, setEstTitulo] = useState('');
  const [estTipo, setEstTipo] = useState<'Semitono' | 'Entera'>('Semitono');
  const [estPrecioBase, setEstPrecioBase] = useState('16000');
  const [estImagenUrl, setEstImagenUrl] = useState('');

  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeAdmin, setMensajeAdmin] = useState('');

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const [resProd, resEst] = await Promise.all([
        fetch(`${SUPABASE_URL}/rest/v1/productos?select=*&order=created_at.desc`, {
          headers: restHeaders,
        }),
        fetch(`${SUPABASE_URL}/rest/v1/estampas?select=*&order=created_at.desc`, {
          headers: restHeaders,
        }),
      ]);
      if (resProd.ok) {
        const d: Producto[] = await resProd.json();
        setProductos(Array.isArray(d) ? d : []);
      }
      if (resEst.ok) {
        const e: Estampa[] = await resEst.json();
        setEstampas(Array.isArray(e) ? e : []);
      }
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  useEffect(() => {
    if (!estampaSelId && listaEstampas.length > 0) {
      setEstampaSelId(listaEstampas[0].id);
    }
  }, [listaEstampas, estampaSelId]);

  const estampaActual = useMemo(
    () => listaEstampas.find((e) => e.id === estampaSelId) || listaEstampas[0],
    [listaEstampas, estampaSelId]
  );

  const medidaActual = MEDIDAS_ESTAMPA[medidaIdx] || MEDIDAS_ESTAMPA[0];
  const precioTotalEstampa = (estampaActual?.precio_base || 0) + medidaActual.extra;

  const estampasFiltradas = useMemo(() => {
    if (tipoEstampaFiltro === 'Todas') return listaEstampas;
    return listaEstampas.filter((e) => e.tipo === tipoEstampaFiltro);
  }, [listaEstampas, tipoEstampaFiltro]);

  const productosVisibles = productos.length > 0 ? productos : PRODUCTOS_DEMO;
  const productosFiltrados = useMemo(() => {
    if (categoriaActiva === 'Todos') return productosVisibles;
    return productosVisibles.filter((p) => p.categoria === categoriaActiva);
  }, [categoriaActiva, productosVisibles]);

  const subirFotoBucket = async (file: File, destino: 'producto' | 'estampa') => {
    setSubiendoFoto(true);
    setMensajeAdmin('Subiendo imagen...');
    try {
      const ext = file.name.split('.').pop() || 'png';
      const fileName = `${destino}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const res = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${fileName}`,
        {
          method: 'POST',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            'Content-Type': file.type || 'image/png',
            'x-upsert': 'true',
          },
          body: file,
        }
      );
      if (!res.ok) throw new Error(await res.text());
      const urlPublica = `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`;
      if (destino === 'producto') setImagenUrl(urlPublica);
      else setEstImagenUrl(urlPublica);
      setMensajeAdmin('Imagen subida. Ahora tocá Guardar.');
    } catch (e: any) {
      setMensajeAdmin(`Error al subir: ${e?.message || 'revisá el bucket'}`);
    } finally {
      setSubiendoFoto(false);
    }
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setGuardando(true);
    setMensajeAdmin('');
    try {
      const payload = {
        nombre: nombre.trim(),
        categoria,
        descripcion: descripcion.trim(),
        precio: precio.trim(),
        badge: badge.trim(),
        imagen_url: imagenUrl.trim(),
      };
      const isEdit = Boolean(editId);
      const url = isEdit
        ? `${SUPABASE_URL}/rest/v1/productos?id=eq.${encodeURIComponent(editId!)}`
        : `${SUPABASE_URL}/rest/v1/productos`;
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { ...restHeaders, Prefer: 'return=representation' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      await cargarTodo();
      setEditId(null);
      setNombre('');
      setDescripcion('');
      setPrecio('');
      setBadge('');
      setImagenUrl('');
      setMensajeAdmin('Producto guardado.');
    } catch (e: any) {
      setMensajeAdmin(`Error: ${e?.message}`);
    } finally {
      setGuardando(false);
    }
  };

  const guardarEstampa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estTitulo.trim()) return;
    setGuardando(true);
    setMensajeAdmin('');
    try {
      const payload = {
        titulo: estTitulo.trim(),
        tipo: estTipo,
        precio_base: Number(estPrecioBase) || 0,
        imagen_url: estImagenUrl.trim(),
      };
      const res = await fetch(`${SUPABASE_URL}/rest/v1/estampas`, {
        method: 'POST',
        headers: { ...restHeaders, Prefer: 'return=representation' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      await cargarTodo();
      setEstTitulo('');
      setEstImagenUrl('');
      setMensajeAdmin('Estampa agregada.');
    } catch (e: any) {
      setMensajeAdmin(`Error: ${e?.message}`);
    } finally {
      setGuardando(false);
    }
  };

  const borrarRegistro = async (tabla: 'productos' | 'estampas', id: string) => {
    if (!window.confirm('¿Borrar este elemento?')) return;
    await fetch(`${SUPABASE_URL}/rest/v1/${tabla}?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: restHeaders,
    });
    await cargarTodo();
  };

  const enviarPedidoEstampaWA = () => {
    const msg = [
      'Hola MA LU! Quiero hacer este pedido:',
      `• Estampa: ${estampaActual?.titulo || ''} (${estampaActual?.tipo || ''})`,
      `• Color de remera: ${colorRemera}`,
      `• Talle: ${talle}`,
      `• Medida: ${medidaActual.label}`,
      `• Total estimado: ${formatoARS(precioTotalEstampa)}`,
      notaPedido.trim() ? `• Nota: ${notaPedido.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    window.open(waLink(msg), '_blank', 'noreferrer');
  };

  if (mostrarAdmin) {
    return (
      <div style={{ fontFamily: 'system-ui, sans-serif', background: '#0f172a', color: '#f8fafc', minHeight: '100vh', padding: 20 }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h1 style={{ margin: 0, fontSize: 22 }}>Panel Admin · MA LU</h1>
            <button
              type="button"
              onClick={() => setMostrarAdmin(false)}
              style={{ padding: '8px 14px', borderRadius: 8, background: '#1e293b', color: '#fff', border: '1px solid #475569', cursor: 'pointer' }}
            >
              Volver a la web
            </button>
          </div>

          {!autenticado ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (claveInput === ADMIN_PASS) {
                  setAutenticado(true);
                  setErrorClave('');
                } else setErrorClave('Clave incorrecta');
              }}
              style={{ maxWidth: 360, margin: '40px auto', background: '#1e293b', padding: 22, borderRadius: 14 }}
            >
              <input
                type="password"
                value={claveInput}
                onChange={(e) => setClaveInput(e.target.value)}
                placeholder="Clave admin"
                style={{ ...inputDark, marginBottom: 10 }}
              />
              {errorClave && <div style={{ color: '#f87171', fontSize: 13, marginBottom: 10 }}>{errorClave}</div>}
              <button type="submit" style={{ width: '100%', padding: 11, borderRadius: 10, border: 'none', background: '#22c55e', color: '#052e16', fontWeight: 900, cursor: 'pointer' }}>
                Entrar
              </button>
            </form>
          ) : (
            <>
              <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
                {(['estampas', 'productos'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setAdminTab(t);
                      setMensajeAdmin('');
                    }}
                    style={{
                      padding: '9px 16px',
                      borderRadius: 10,
                      border: 'none',
                      background: adminTab === t ? '#2563eb' : '#1e293b',
                      color: '#fff',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {t === 'estampas' ? `Estampas (${estampas.length})` : `Productos (${productos.length})`}
                  </button>
                ))}
              </div>

              {mensajeAdmin && (
                <div style={{ marginBottom: 14, color: '#fde047', fontWeight: 700, fontSize: 13 }}>{mensajeAdmin}</div>
              )}

              {adminTab === 'estampas' ? (
                <div style={{ display: 'grid', gap: 20 }}>
                  <form onSubmit={guardarEstampa} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 12 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>Subir nueva estampa (semitono o entera)</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
                      <input value={estTitulo} onChange={(e) => setEstTitulo(e.target.value)} placeholder="Título de la estampa *" required style={inputDark} />
                      <select value={estTipo} onChange={(e) => setEstTipo(e.target.value as 'Semitono' | 'Entera')} style={inputDark}>
                        <option value="Semitono">Semitono</option>
                        <option value="Entera">Entera</option>
                      </select>
                      <input type="number" value={estPrecioBase} onChange={(e) => setEstPrecioBase(e.target.value)} placeholder="Precio base (ej: 16000)" style={inputDark} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={subiendoFoto}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) subirFotoBucket(f, 'estampa');
                        }}
                      />
                      {estImagenUrl && (
                        <img src={estImagenUrl} alt="Preview" style={{ width: 64, height: 64, objectFit: 'contain', background: '#0f172a', borderRadius: 8 }} />
                      )}
                    </div>
                    <button type="submit" disabled={guardando || subiendoFoto} style={{ padding: 11, borderRadius: 10, border: 'none', background: '#22c55e', color: '#052e16', fontWeight: 900, cursor: 'pointer' }}>
                      {guardando ? 'Guardando...' : 'Guardar estampa'}
                    </button>
                  </form>

                  <div style={{ display: 'grid', gap: 8 }}>
                    {estampas.map((est) => (
                      <div key={est.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1e293b', padding: 10, borderRadius: 10 }}>
                        {est.imagen_url && <img src={est.imagen_url} alt={est.titulo} style={{ width: 48, height: 48, objectFit: 'contain' }} />}
                        <div style={{ flex: 1 }}>
                          <strong>{est.titulo}</strong> · {est.tipo} · {formatoARS(est.precio_base)}
                        </div>
                        <button type="button" onClick={() => borrarRegistro('estampas', est.id)} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>
                          Borrar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: 20 }}>
                  <form onSubmit={guardarProducto} style={{ background: '#1e293b', padding: 18, borderRadius: 14, display: 'grid', gap: 12 }}>
                    <h2 style={{ margin: 0, fontSize: 17 }}>{editId ? 'Editar producto' : 'Nuevo producto'}</h2>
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
                      <input
                        type="file"
                        accept="image/*"
                        disabled={subiendoFoto}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) subirFotoBucket(f, 'producto');
                        }}
                      />
                      {imagenUrl && <img src={imagenUrl} alt="Preview" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }} />}
                    </div>
                    <button type="submit" disabled={guardando || subiendoFoto} style={{ padding: 11, borderRadius: 10, border: 'none', background: '#22c55e', color: '#052e16', fontWeight: 900, cursor: 'pointer' }}>
                      Guardar producto
                    </button>
                  </form>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {productos.map((p) => (
                      <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1e293b', padding: 10, borderRadius: 10 }}>
                        <div style={{ flex: 1 }}><strong>{p.nombre}</strong> · {p.categoria} · {p.precio}</div>
                        <button type="button" onClick={() => { setEditId(p.id); setNombre(p.nombre); setCategoria(p.categoria); setDescripcion(p.descripcion || ''); setPrecio(p.precio || ''); setBadge(p.badge || ''); setImagenUrl(p.imagen_url || ''); }} style={{ background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>Editar</button>
                        <button type="button" onClick={() => borrarRegistro('productos', p.id)} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>Borrar</button>
                      </div>
                    ))}
                  </div>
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
      {/* PORTADA */}
      <header style={{ background: 'linear-gradient(135deg, #002b8e 0%, #001f6b 100%)', color: '#fff', padding: '28px 16px 32px' }}>
        <div style={{ maxWidth: 1080, margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '28px 48px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <img src={LOGO_SRC} alt="Malu personalizados" style={{ width: 'clamp(170px, 24vw, 240px)', height: 'clamp(170px, 24vw, 240px)', borderRadius: '50%', objectFit: 'cover', background: '#fdf6dc' }} />
            <h1 style={{ margin: '14px 0 4px', fontSize: 'clamp(22px, 3vw, 30px)', fontWeight: 900 }}>Indumentaria personalizada</h1>
            <p style={{ margin: 0, fontSize: 13, color: '#dbeafe', fontWeight: 600 }}>Bebés · Niños · Damas · Adultos — Galería Panamericana, Calle 8 N° 774</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <a href={waLink('Hola MA LU! Quiero consultar por indumentaria personalizada.')} target="_blank" rel="noreferrer" style={socialLink}>
              <span style={{ ...circleIcon, background: '#22c55e' }}>WA</span>
              <span>221-6547982</span>
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" style={socialLink}>
              <span style={{ ...circleIcon, background: '#d6249f' }}>IG</span>
              <span>MALU.COMICS</span>
            </a>
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" style={socialLink}>
              <span style={{ ...circleIcon, background: '#1877f2' }}>FB</span>
              <span>MA LU</span>
            </a>
          </div>
        </div>
      </header>

      {/* SELECTOR DE SECCIÓN: ESTAMPAS / TIENDA */}
      <main style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 16px 48px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          {(['Estampas', 'Tienda'] as const).map((tab) => {
            const active = seccion === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSeccion(tab)}
                style={{
                  padding: '12px 26px',
                  borderRadius: 999,
                  border: '2px solid #002b8e',
                  background: active ? '#002b8e' : '#fff',
                  color: active ? '#fff' : '#002b8e',
                  fontWeight: 900,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                {tab === 'Estampas' ? 'Estampas (Armá tu remera)' : 'Catálogo / Tienda'}
              </button>
            );
          })}
        </div>

        {seccion === 'Estampas' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 22, alignItems: 'start' }}>
            {/* ESTAMPAS SUELTAS */}
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                {(['Todas', 'Semitono', 'Entera'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTipoEstampaFiltro(t)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 999,
                      border: '1px solid #cbd5e1',
                      background: tipoEstampaFiltro === t ? '#0f172a' : '#fff',
                      color: tipoEstampaFiltro === t ? '#fff' : '#0f172a',
                      fontWeight: 800,
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))', gap: 12 }}>
                {estampasFiltradas.map((est) => {
                  const sel = est.id === estampaActual?.id;
                  return (
                    <button
                      key={est.id}
                      type="button"
                      onClick={() => setEstampaSelId(est.id)}
                      style={{
                        textAlign: 'left',
                        background: '#fff',
                        border: sel ? '3px solid #002b8e' : '1px solid #cbd5e1',
                        borderRadius: 14,
                        padding: 10,
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ height: 120, background: '#f8fafc', borderRadius: 10, display: 'grid', placeItems: 'center', overflow: 'hidden', marginBottom: 8 }}>
                        {est.imagen_url ? (
                          <img src={est.imagen_url} alt={est.titulo} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                        ) : (
                          <span style={{ fontSize: 11, color: '#64748b', fontWeight: 700 }}>{est.tipo}</span>
                        )}
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 13, color: '#0f172a' }}>{est.titulo}</div>
                      <div style={{ fontSize: 11, color: '#002b8e', fontWeight: 700 }}>{est.tipo} · {formatoARS(est.precio_base)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RECUADRO DE PEDIDO */}
            <aside style={{ background: '#fff', border: '1px solid #cbd5e1', borderRadius: 18, padding: 20, boxShadow: '0 8px 24px rgba(15,23,42,0.08)' }}>
              <h2 style={{ margin: '0 0 14px', fontSize: 19, color: '#002b8e' }}>Armá tu pedido</h2>

              <div style={{ marginBottom: 14 }}>
                <label style={labelLight}>Estampa elegida</label>
                <div style={{ fontWeight: 800, fontSize: 15 }}>
                  {estampaActual?.titulo} <span style={{ color: '#64748b', fontWeight: 600 }}>({estampaActual?.tipo})</span>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={labelLight}>Color de remera: <strong>{colorRemera}</strong></label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  {COLORES_REMERA.map((c) => (
                    <button
                      key={c.nombre}
                      type="button"
                      title={c.nombre}
                      onClick={() => setColorRemera(c.nombre)}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: c.hex,
                        border: colorRemera === c.nombre ? '3px solid #002b8e' : '2px solid #cbd5e1',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={labelLight}>Talle</label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  {TALLES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTalle(t)}
                      style={{
                        padding: '6px 11px',
                        borderRadius: 8,
                        border: talle === t ? '2px solid #002b8e' : '1px solid #cbd5e1',
                        background: talle === t ? '#002b8e' : '#f8fafc',
                        color: talle === t ? '#fff' : '#0f172a',
                        fontWeight: 800,
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={labelLight}>Medida de la estampa</label>
                <select value={medidaIdx} onChange={(e) => setMedidaIdx(Number(e.target.value))} style={selectLight}>
                  {MEDIDAS_ESTAMPA.map((m, idx) => (
                    <option key={m.label} value={idx}>
                      {m.label} {m.extra > 0 ? `(+${formatoARS(m.extra)})` : '(incluida)'}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={labelLight}>Aclaración (opcional)</label>
                <input value={notaPedido} onChange={(e) => setNotaPedido(e.target.value)} placeholder="Ej: en la espalda, nombre..." style={selectLight} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '12px 0', borderTop: '1px solid #e2e8f0', marginBottom: 14 }}>
                <span style={{ fontWeight: 700, color: '#475569' }}>Precio estimado</span>
                <span style={{ fontSize: 24, fontWeight: 900, color: '#002b8e' }}>{formatoARS(precioTotalEstampa)}</span>
              </div>

              <button
                type="button"
                onClick={enviarPedidoEstampaWA}
                style={{
                  width: '100%',
                  padding: '13px 16px',
                  borderRadius: 12,
                  border: 'none',
                  background: '#22c55e',
                  color: '#052e16',
                  fontWeight: 900,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                Mandar pedido por WhatsApp
              </button>
            </aside>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 24 }}>
              {CATEGORIAS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoriaActiva(cat)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 999,
                    border: categoriaActiva === cat ? '2px solid #002b8e' : '2px solid #cbd5e1',
                    background: categoriaActiva === cat ? '#002b8e' : '#fff',
                    color: categoriaActiva === cat ? '#fff' : '#0f172a',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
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
                      {prod.imagen_url ? (
                        <img src={prod.imagen_url} alt={prod.nombre} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>{prod.categoria}</span>
                      )}
                      {prod.badge && (
                        <span style={{ position: 'absolute', top: 10, left: 10, background: '#f97316', color: '#fff', fontSize: 11, fontWeight: 900, padding: '4px 10px', borderRadius: 999 }}>
                          {prod.badge}
                        </span>
                      )}
                    </div>
                    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <h2 style={{ margin: '0 0 6px', fontSize: 17 }}>{prod.nombre}</h2>
                      <p style={{ margin: '0 0 12px', fontSize: 13, color: '#475569', flex: 1 }}>{prod.descripcion}</p>
                      {prod.precio && <div style={{ fontSize: 19, fontWeight: 900, color: '#002b8e', marginBottom: 10 }}>{prod.precio}</div>}
                      <a href={waLink(`Hola MA LU! Consulto por ${prod.nombre}.`)} target="_blank" rel="noreferrer" style={{ display: 'block', textAlign: 'center', padding: 10, borderRadius: 10, background: '#22c55e', color: '#052e16', textDecoration: 'none', fontWeight: 900, fontSize: 13 }}>
                        Consultar por WhatsApp
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <footer style={{ background: '#001f6b', color: '#e2e8f0', padding: '26px 16px', textAlign: 'center', fontSize: 14 }}>
        <div style={{ fontWeight: 900, color: '#fff' }}>MA LU · Indumentaria personalizada</div>
        <div style={{ margin: '6px 0 12px' }}>Galería Panamericana · Calle 8 N° 774 · La Plata</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <a href={MAPS_URL} target="_blank" rel="noreferrer" style={{ padding: '8px 14px', borderRadius: 8, background: '#fff', color: '#002b8e', textDecoration: 'none', fontWeight: 800, fontSize: 13 }}>
            Google Maps
          </a>
          <button type="button" onClick={() => setMostrarAdmin(true)} style={{ padding: '8px 14px', borderRadius: 8, background: 'rgba(255,255,255,0.14)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
            Admin
          </button>
        </div>
      </footer>
    </div>
  );
}

const socialLink: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  textDecoration: 'none',
  color: '#fff',
  fontSize: 'clamp(20px, 2.8vw, 30px)',
  fontWeight: 900,
};

const circleIcon: React.CSSProperties = {
  width: 48,
  height: 48,
  borderRadius: '50%',
  display: 'grid',
  placeItems: 'center',
  fontSize: 14,
  fontWeight: 900,
};

const labelLight: React.CSSProperties = { display: 'block', fontSize: 12, fontWeight: 800, color: '#334155', marginBottom: 4 };
const selectLight: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', fontSize: 14 };
const inputDark: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: 10, border: '1px solid #475569', background: '#0f172a', color: '#f8fafc', fontSize: 14 };
