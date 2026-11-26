"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = "https://sonora-producciones-backend.onrender.com/api";

export default function AdminEventos() {
  const router = useRouter();

  const [eventos, setEventos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [eliminando, setEliminando] = useState(null);

  async function cargarEventos() {
    const token = sessionStorage.getItem("adminToken");

    if (!token) {
      router.push("/admin");
      return;
    }

    try {
      setCargando(true);
      setError("");

      const respuesta = await fetch(
        `${API_URL}/events?sort=date&page=1`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (respuesta.status === 401) {
        sessionStorage.removeItem("adminToken");
        router.push("/admin");
        return;
      }

      if (!respuesta.ok) {
        throw new Error("No se pudieron cargar los eventos.");
      }

      const resultado = await respuesta.json();
      setEventos(resultado.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarEventos();
  }, []);

  function cerrarSesion() {
    sessionStorage.removeItem("adminToken");
    router.push("/admin");
  }

  async function eliminarEvento(id, nombre) {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas eliminar el evento "${nombre}"? Esta acción no se puede deshacer.`
    );

    if (!confirmar) return;

    const token = sessionStorage.getItem("adminToken");

    try {
      setEliminando(id);
      setError("");

      const respuesta = await fetch(`${API_URL}/events/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (respuesta.status === 401) {
        sessionStorage.removeItem("adminToken");
        router.push("/admin");
        return;
      }

      if (!respuesta.ok) {
        const resultado = await respuesta.json().catch(() => null);
        throw new Error(
          resultado?.error?.message || "No se pudo eliminar el evento."
        );
      }

      setEventos((anteriores) =>
        anteriores.filter((evento) => evento.id !== id)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setEliminando(null);
    }
  }

  function traducirEstado(estado) {
    const estados = {
      published: "Publicado",
      draft: "Borrador",
      cancelled: "Cancelado",
      soldout: "Agotado",
    };

    return estados[estado] || estado;
  }

  if (cargando) {
    return <main style={estilos.mensaje}>Cargando eventos...</main>;
  }

  return (
    <main style={estilos.fondo}>
      <header style={estilos.header}>
        <div style={estilos.encabezadoIzquierdo}>
          <Link href="/" style={estilos.logoLink}>
            <img
              src="/logosonora.png"
              alt="Sonora Producciones"
              style={estilos.logo}
            />
          </Link>

          <div>
            <h1 style={estilos.titulo}>Panel de administración</h1>
            <p style={estilos.subtitulo}>
              Gestiona los eventos de Sonora Producciones.
            </p>
          </div>
        </div>

        <button onClick={cerrarSesion} style={estilos.cerrar}>
          Cerrar sesión
        </button>
      </header>

      <section style={estilos.contenedor}>
        <div style={estilos.barra}>
          <h2 style={estilos.seccion}>Eventos registrados</h2>

          <button
            onClick={() => router.push("/admin/nuevo")}
            style={estilos.crear}
          >
            + Crear evento
          </button>
        </div>

        {error && <p style={estilos.error}>{error}</p>}

        {eventos.length === 0 ? (
          <p style={estilos.vacio}>No hay eventos registrados.</p>
        ) : (
          <div style={estilos.tablaContenedor}>
            <table style={estilos.tabla}>
              <thead>
                <tr>
                  <th style={estilos.th}>Evento</th>
                  <th style={estilos.th}>Fecha</th>
                  <th style={estilos.th}>Ciudad</th>
                  <th style={estilos.th}>Estado</th>
                  <th style={estilos.th}>Destacado</th>
                  <th style={estilos.th}>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {eventos.map((evento) => (
                  <tr key={evento.id}>
                    <td style={estilos.td}>{evento.name}</td>
                    <td style={estilos.td}>{evento.date}</td>
                    <td style={estilos.td}>{evento.city}</td>
                    <td style={estilos.td}>
                      {traducirEstado(evento.status)}
                    </td>
                    <td style={estilos.td}>
                      {evento.featured ? "Sí" : "No"}
                    </td>
                    <td style={estilos.td}>
                      <div style={estilos.acciones}>
                        <button
                          onClick={() =>
                            router.push(`/admin/eventos/${evento.id}`)
                          }
                          style={estilos.editar}
                        >
                          Editar
                        </button>

                        <button
                          onClick={() =>
                            eliminarEvento(evento.id, evento.name)
                          }
                          disabled={eliminando === evento.id}
                          style={estilos.eliminar}
                        >
                          {eliminando === evento.id
                            ? "Eliminando..."
                            : "Eliminar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

const estilos = {
  fondo: {
    minHeight: "100vh",
    background: "#f3f6fb",
    padding: "35px",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    maxWidth: "1200px",
    margin: "0 auto 30px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
  },
  encabezadoIzquierdo: {
    display: "flex",
    alignItems: "center",
    gap: "25px",
  },
  logoLink: {
    display: "flex",
    alignItems: "center",
  },
  logo: {
    height: "55px",
    width: "auto",
    objectFit: "contain",
  },
  titulo: {
    color: "#111827",
    fontSize: "30px",
    margin: 0,
  },
  subtitulo: {
    color: "#64748b",
    marginTop: "8px",
  },
  cerrar: {
    background: "#fff",
    border: "1px solid #d1d5db",
    padding: "11px 18px",
    borderRadius: "7px",
    cursor: "pointer",
  },
  contenedor: {
    maxWidth: "1200px",
    margin: "0 auto",
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  },
  barra: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    marginBottom: "25px",
  },
  seccion: {
    color: "#111827",
    fontSize: "21px",
  },
  crear: {
    background: "#0066FF",
    color: "#fff",
    border: "none",
    padding: "12px 18px",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  tablaContenedor: {
    overflowX: "auto",
  },
  tabla: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  th: {
    background: "#f8fafc",
    color: "#374151",
    padding: "14px",
    fontSize: "13px",
    borderBottom: "1px solid #e5e7eb",
  },
  td: {
    padding: "15px 14px",
    color: "#4b5563",
    fontSize: "14px",
    borderBottom: "1px solid #e5e7eb",
  },
  acciones: {
    display: "flex",
    gap: "8px",
  },
  editar: {
    background: "#e8f1ff",
    color: "#0066FF",
    border: "none",
    padding: "8px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  eliminar: {
    background: "#fee2e2",
    color: "#dc2626",
    border: "none",
    padding: "8px 12px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "6px",
  },
  vacio: {
    color: "#64748b",
    padding: "25px 0",
    textAlign: "center",
  },
  mensaje: {
    padding: "50px",
    textAlign: "center",
  },
};
