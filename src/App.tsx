import { useEffect, useMemo, useState } from 'react';

type Categoria = 'Todos' | 'Bebés' | 'Niños' | 'Damas' | 'Adultos';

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

const SUPABASE_URL = 'https://ntyzwxqycacpadvhtacl.supabase.co';
const SUPABASE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im50eXp3eHF5Y2FjcGFkdmh0YWNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgzODc2MDksImV4cCI6MjExMzk2MzYwOX0.EUjeB2kf4zDhIfEaSgWAtq649Qx13IMvDCFrvIdyn1Y';
const STORAGE_BUCKET = 'fotos-malu';

// Cambiá esta clave por la que prefieras
const ADMIN_PASS = 'malu2026';

const LOGO_SRC = '/logo-malu.png';
const WHATSAPP_NUMERO = '5492216547982';
const INSTAGRAM_URL = 'https://www.instagram.com/malu.comics/';
const FACEBOOK_URL = 'https://www.facebook.com/search/top?q=MA%20LU';
const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=Calle+8+774+La+Plata+Buenos+Aires+Argentina';

const CATEGORIAS: Categoria[] = ['Todos', 'Bebés', 'Niños', 'Damas', 'Adultos'];
const CATEGORIAS_PROD: Exclude<Categoria, 'Todos'>[] = [
  'Bebés',
  'Niños',
  'Damas',
  'Adultos',
];

const waLink = (texto: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;

const restHeaders = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

const PRODUCTOS_DEMO: Producto[] = [
  {
    id: 'demo-1',
    nombre: 'Body personalizado',
    categoria: 'Bebés',
    descripcion: 'Algodón suave con estampa a elección (nombre, personaje o fecha especial).',
    badge: 'Más pedido',
  },
  {
    id: 'demo-2',
    nombre: 'Remera infantil personalizada',
    categoria: 'Niños',
    descripcion: 'Cómics, series, fútbol, juegos o la idea que quieras.',
    badge: 'Personalizable',
  },
  {
    id: 'demo-3',
    nombre: 'Remera de dama personalizada',
    categoria: 'Damas',
    descripcion: 'Corte cómodo, múltiples talles y estampas exclusivas a pedido.',
  },
  {
    id: 'demo-4',
    nombre: 'Remera adulto personalizada',
    categoria: 'Adultos',
    descripcion: 'Estampas en DTF / alta definición sobre algodón de excelente calidad.',
    badge: 'A medida',
  },
];

export default function App() {
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria>('Todos');
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);

  // Estado del panel Admin
  const [mostrarAdmin, setMostrarAdmin] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#admin'
  );
  const [autenticado, setAutenticado] = useState(false);
  const [claveInput, setClaveInput] = useState('');
  const [errorClave, setErrorClave] = useState('');

  // Formulario de producto (nuevo / editar)
  const [editId, setEditId] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<Exclude<Categoria, 'Todos'>>('Bebés');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [badge, setBadge] = useState('');
  const [imagenUrl, setImagenUrl] = useState('');
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensajeAdmin, setMensajeAdmin] = useState('');

  const cargarProductos = async () => {
    setCargando(true);
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/productos?select=*&order=created_at.desc`,
        { headers: restHeaders }
      );
      if (!res.ok) throw new Error('Error al leer productos');
      const data: Producto[] = await res.json();
      setProductos(Array.isArray(data) ? data : []);
    } catch {
      setProductos([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const productosVisibles = productos.length > 0 ? productos : PRODUCTOS_DEMO;

  const productosFiltrados = useMemo(() => {
    if (categoriaActiva === 'Todos') return productosVisibles;
    return productosVisibles.filter((p) => p.categoria === categoriaActiva);
  }, [categoriaActiva, productosVisibles]);

  const limpiarFormulario = () => {
    setEditId(null);
    setNombre('');
    setCategoria('Bebés');
    setDescripcion('');
    setPrecio('');
    setBadge('');
    setImagenUrl('');
  };

  const abrirEdicion = (p: Producto) => {
    setEditId(p.id);
    setNombre(p.nombre);
    setCategoria(p.categoria);
    setDescripcion(p.descripcion || '');
    setPrecio(p.precio || '');
    setBadge(p.badge || '');
    setImagenUrl(p.imagen_url || '');
    setMensajeAdmin('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const subirFoto = async (file: File) => {
    setSubiendoFoto(true);
    setMensajeAdmin('Subiendo foto...');
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const res = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${fileName}`,
        {
          method: 'POST',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            'Content-Type': file.type || 'image/jpeg',
            'x-upsert': 'true',
          },
          body: file,
        }
      );
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || 'Error al subir la imagen');
      }
      const urlPublica = `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${fileName}`;
      setImagenUrl(urlPublica);
      setMensajeAdmin('Foto subida. Acordate de tocar "Guardar producto".');
    } catch (e: any) {
      setMensajeAdmin(`Error al subir foto: ${e?.message || 'revisá las políticas del bucket'}`);
    } finally {
      setSubiendoFoto(false);
    }
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setMensajeAdmin('Escribí al menos el nombre del producto.');
      return;
    }
    setGuardando(true);
    setMensajeAdmin('');
    const payload = {
      nombre: nombre.trim(),
      categoria,
      descripcion: descripcion.trim(),
      precio: precio.trim(),
      badge: badge.trim(),
      imagen_url: imagenUrl.trim(),
    };

    try {
      const isEdit = Boolean(editId);
      const url = isEdit
        ? `${SUPABASE_URL}/rest/v1/productos?id=eq.${encodeURIComponent(editId!)}`
        : `${SUPABASE_URL}/rest/v1/productos`;
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: {
          ...restHeaders,
          Prefer: 'return=representation',
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || 'Error al guardar');
      }
      await cargarProductos();
      limpiarFormulario();
      setMensajeAdmin(isEdit ? 'Producto actualizado.' : 'Producto agregado.');
    } catch (e: any) {
      setMensajeAdmin(`Error al guardar: ${e?.message || 'revisá Supabase'}`);
    } finally {
      setGuardando(false);
    }
  };

  const borrarProducto = async (id: string) => {
    if (!window.confirm('¿Seguro que querés borrar este producto?')) return;
    try {
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/productos?id=eq.${encodeURIComponent(id)}`,
        {
          method: 'DELETE',
          headers: restHeaders,
        }
      );
      if (!res.ok) throw new Error('No se pudo borrar');
      await cargarProductos();
      if (editId === id) limpiarFormulario();
      setMensajeAdmin('Producto borrado.');
    } catch {
      setMensajeAdmin('Error al borrar el producto.');
    }
  };

  const loginAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (claveInput === ADMIN_PASS) {
      setAutenticado(true);
      setErrorClave('');
      setClaveInput('');
    } else {
      setErrorClave('Clave incorrecta');
    }
  };

  // VISTA DEL PANEL ADMIN
  if (mostrarAdmin) {
    return (
      <div
        style={{
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
          background: '#0f172a',
          color: '#f8fafc',
          minHeight: '100vh',
          padding: '24px 16px',
        }}
      >
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 24,
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>
              Panel Admin · MA LU
            </h1>
            <button
              type="button"
              onClick={() => {
                setMostrarAdmin(false);
                if (window.location.hash === '#admin') {
                  window.history.replaceState(null, '', window.location.pathname);
                }
              }}
              style={{
                padding: '9px 16px',
                borderRadius: 10,
                border: '1px solid #334155',
                background: '#1e293b',
                color: '#f8fafc',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Volver a la tienda
            </button>
          </div>

          {!autenticado ? (
            <form
              onSubmit={loginAdmin}
              style={{
                maxWidth: 380,
                margin: '48px auto',
                background: '#1e293b',
                padding: 24,
                borderRadius: 16,
                border: '1px solid #334155',
              }}
            >
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
                Ingresá la clave de administrador
              </label>
              <input
                type="password"
                value={claveInput}
                onChange={(e) => setClaveInput(e.target.value)}
                placeholder="Clave"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '11px 12px',
                  borderRadius: 10,
                  border: '1px solid #475569',
                  background: '#0f172a',
                  color: '#fff',
                  fontSize: 15,
                  marginBottom: 12,
                }}
              />
              {errorClave && (
                <div style={{ color: '#f87171', fontSize: 13, marginBottom: 10 }}>
                  {errorClave}
                </div>
              )}
              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 10,
                  border: 'none',
                  background: '#22c55e',
                  color: '#052e16',
                  fontWeight: 900,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                Entrar
              </button>
            </form>
          ) : (
            <div style={{ display: 'grid', gap: 24 }}>
              {/* FORMULARIO */}
              <form
                onSubmit={guardarProducto}
                style={{
                  background: '#1e293b',
                  padding: 20,
                  borderRadius: 16,
                  border: '1px solid #334155',
                  display: 'grid',
                  gap: 14,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: 18 }}>
                    {editId ? 'Editar producto' : 'Agregar nuevo producto'}
                  </h2>
                  {editId && (
                    <button
                      type="button"
                      onClick={limpiarFormulario}
                      style={{
                        background: 'transparent',
                        color: '#93c5fd',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 700,
                      }}
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: 12,
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#cbd5e1', marginBottom: 4 }}>
                      Nombre *
                    </label>
                    <input
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej: Remera dinosaurios"
                      required
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#cbd5e1', marginBottom: 4 }}>
                      Categoría
                    </label>
                    <select
                      value={categoria}
                      onChange={(e) => setCategoria(e.target.value as Exclude<Categoria, 'Todos'>)}
                      style={inputStyle}
                    >
                      {CATEGORIAS_PROD.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#cbd5e1', marginBottom: 4 }}>
                      Precio (ej: $18.000)
                    </label>
                    <input
                      value={precio}
                      onChange={(e) => setPrecio(e.target.value)}
                      placeholder="$18.000"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#cbd5e1', marginBottom: 4 }}>
                      Etiqueta opcional (ej: Nuevo)
                    </label>
                    <input
                      value={badge}
                      onChange={(e) => setBadge(e.target.value)}
                      placeholder="Más pedido / Nuevo"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, color: '#cbd5e1', marginBottom: 4 }}>
                    Descripción
                  </label>
                  <textarea
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    rows={2}
                    placeholder="Talles, tela, tipo de estampa..."
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 14,
                    background: '#0f172a',
                    padding: 12,
                    borderRadius: 12,
                    border: '1px solid #334155',
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: 12, color: '#cbd5e1', marginBottom: 6 }}>
                      Foto del producto (desde tu PC o celu)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={subiendoFoto}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) subirFoto(f);
                      }}
                      style={{ color: '#cbd5e1', fontSize: 13 }}
                    />
                  </div>
                  {imagenUrl && (
                    <img
                      src={imagenUrl}
                      alt="Vista previa"
                      style={{
                        width: 72,
                        height: 72,
                        objectFit: 'cover',
                        borderRadius: 10,
                        border: '2px solid #22c55e',
                      }}
                    />
                  )}
                </div>

                {mensajeAdmin && (
                  <div style={{ fontSize: 13, color: '#fde047', fontWeight: 700 }}>
                    {mensajeAdmin}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={guardando || subiendoFoto}
                  style={{
                    padding: '12px 18px',
                    borderRadius: 10,
                    border: 'none',
                    background: '#22c55e',
                    color: '#052e16',
                    fontWeight: 900,
                    fontSize: 15,
                    cursor: guardando || subiendoFoto ? 'wait' : 'pointer',
                  }}
                >
                  {guardando
                    ? 'Guardando...'
                    : editId
                    ? 'Guardar cambios'
                    : 'Agregar producto'}
                </button>
              </form>

              {/* LISTA DE PRODUCTOS */}
              <div
                style={{
                  background: '#1e293b',
                  padding: 20,
                  borderRadius: 16,
                  border: '1px solid #334155',
                }}
              >
                <h2 style={{ margin: '0 0 14px', fontSize: 18 }}>
                  Productos cargados en Supabase ({productos.length})
                </h2>
                {productos.length === 0 ? (
                  <p style={{ margin: 0, color: '#94a3b8', fontSize: 14 }}>
                    Todavía no cargaste productos reales. La tienda está mostrando los ejemplos
                    hasta que agregues el primero arriba.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: 10 }}>
                    {productos.map((p) => (
                      <div
                        key={p.id}
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: 12,
                          background: '#0f172a',
                          padding: 12,
                          borderRadius: 12,
                          border: '1px solid #334155',
                        }}
                      >
                        {p.imagen_url ? (
                          <img
                            src={p.imagen_url}
                            alt={p.nombre}
                            style={{
                              width: 56,
                              height: 56,
                              objectFit: 'cover',
                              borderRadius: 8,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 56,
                              height: 56,
                              borderRadius: 8,
                              background: '#1e293b',
                              display: 'grid',
                              placeItems: 'center',
                              fontSize: 10,
                              color: '#64748b',
                            }}
                          >
                            Sin foto
                          </div>
                        )}
                        <div style={{ flex: 1, minWidth: 160 }}>
                          <div style={{ fontWeight: 800, fontSize: 15 }}>{p.nombre}</div>
                          <div style={{ fontSize: 12, color: '#94a3b8' }}>
                            {p.categoria} {p.precio ? `· ${p.precio}` : ''}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => abrirEdicion(p)}
                            style={{
                              padding: '7px 12px',
                              borderRadius: 8,
                              border: 'none',
                              background: '#3b82f6',
                              color: '#fff',
                              fontWeight: 700,
                              cursor: 'pointer',
                              fontSize: 13,
                            }}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => borrarProducto(p.id)}
                            style={{
                              padding: '7px 12px',
                              borderRadius: 8,
                              border: 'none',
                              background: '#ef4444',
                              color: '#fff',
                              fontWeight: 700,
                              cursor: 'pointer',
                              fontSize: 13,
                            }}
                          >
                            Borrar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // VISTA PÚBLICA DE LA TIENDA
  return (
    <div
      style={{
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        background: '#f1f5f9',
        color: '#0f172a',
        minHeight: '100vh',
      }}
    >
      {/* PORTADA */}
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

        {cargando ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#475569', fontWeight: 700 }}>
            Cargando catálogo...
          </div>
        ) : (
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
                    height: 200,
                    background: prod.imagen_url
                      ? '#f8fafc'
                      : 'linear-gradient(135deg, #e0e7ff 0%, #f1f5f9 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    textAlign: 'center',
                  }}
                >
                  {prod.imagen_url ? (
                    <img
                      src={prod.imagen_url}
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
                      `Hola MA LU! Me interesa consultar por: ${prod.nombre} (${prod.categoria})${
                        prod.precio ? ` - ${prod.precio}` : ''
                      }.`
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
        )}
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
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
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
            <button
              type="button"
              onClick={() => setMostrarAdmin(true)}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.12)',
                color: '#dbeafe',
                border: '1px solid rgba(255,255,255,0.2)',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              Admin
            </button>
          </div>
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

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 12px',
  borderRadius: 10,
  border: '1px solid #475569',
  background: '#0f172a',
  color: '#f8fafc',
  fontSize: 14,
};
