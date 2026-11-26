"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = "https://sonora-producciones-backend.onrender.com/api";

export default function EditarEvento() {
  const { id } = useParams();
  const router = useRouter();

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const [formulario, setFormulario] = useState({
    name: "",
    description: "",
    date: "",
    startTime: "",
    venue: "",
    city: "",
    imageUrl: "",
    status: "draft",
    featured: false,
    ticketTypes: [],
  });

  useEffect(() => {
    async function cargarEvento() {
      const token = sessionStorage.getItem("adminToken");

      if (!token) {
        router.push("/admin");
        return;
      }

      try {
        const respuesta = await fetch(`${API_URL}/events/${id}`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (respuesta.status === 401) {
          sessionStorage.removeItem("adminToken");
          router.push("/admin");
          return;
        }

        if (!respuesta.ok) {
          throw new Error("No se pudo cargar el evento.");
        }

        const resultado = await respuesta.json();
        const evento = resultado.data;

        setFormulario({
          name: evento.name || "",
          description: evento.description || "",
          date: evento.date || "",
          startTime: evento.startTime || "",
          venue: evento.venue || "",
          city: evento.city || "",
          imageUrl: evento.imageUrl || "",
          status: evento.status || "draft",
          featured: evento.featured || false,
          ticketTypes: evento.ticketTypes || [],
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }

    if (id) cargarEvento();
  }, [id, router]);

  function cambiarCampo(e) {
    const { name, value, type, checked } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function cambiarTicket(index, campo, valor) {
    const nuevosTickets = [...formulario.ticketTypes];

    nuevosTickets[index] = {
      ...nuevosTickets[index],
      [campo]: valor,
    };

    setFormulario((anterior) => ({
      ...anterior,
      ticketTypes: nuevosTickets,
    }));
  }

  async function guardarCambios(e) {
    e.preventDefault();
    setError("");

    const token = sessionStorage.getItem("adminToken");

    if (!token) {
      router.push("/admin");
      return;
    }

    setGuardando(true);

    try {
      const datos = {
        ...formulario,
        ticketTypes: formulario.ticketTypes.map((ticket) => ({
          name: ticket.name,
          price: Number(ticket.price),
          capacity: Number(ticket.capacity),
        })),
      };

      const respuesta = await fetch(`${API_URL}/events/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(datos),
      });

      if (respuesta.status === 401) {
        sessionStorage.removeItem("adminToken");
        router.push("/admin");
        return;
      }

      if (!respuesta.ok) {
        const resultado = await respuesta.json().catch(() => null);
        throw new Error(
          resultado?.error?.message || "No se pudieron guardar los cambios."
        );
      }

      alert("¡Evento actualizado correctamente!");
      router.push("/admin/eventos");
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return <main style={estilos.mensaje}>Cargando evento...</main>;
  }

  return (
    <main style={estilos.fondo}>
      <header style={estilos.header}>
        <Link href="/" style={estilos.logoLink}>
          <img
            src="/logosonora.png"
            alt="Sonora Producciones"
            style={estilos.logo}
          />
        </Link>

        <div>
          <h1 style={estilos.headerTitulo}>Panel de administración</h1>
          <p style={estilos.headerSubtitulo}>Gestión de eventos</p>
        </div>
      </header>

      <section style={estilos.contenedor}>
        <button
          type="button"
          onClick={() => router.push("/admin/eventos")}
          style={estilos.volver}
        >
          ← Volver a eventos
        </button>

        <h1 style={estilos.titulo}>Editar evento</h1>
        <p style={estilos.subtitulo}>Modifica la información del evento.</p>

        {error && <p style={estilos.error}>{error}</p>}

        <form onSubmit={guardarCambios}>
          <label style={estilos.label}>Nombre del evento</label>
          <input
            style={estilos.input}
            name="name"
            value={formulario.name}
            onChange={cambiarCampo}
            required
          />

          <label style={estilos.label}>Descripción</label>
          <textarea
            style={estilos.input}
            name="description"
            value={formulario.description}
            onChange={cambiarCampo}
            rows={4}
          />

          <div style={estilos.fila}>
            <div style={estilos.columna}>
              <label style={estilos.label}>Fecha</label>
              <input
                style={estilos.input}
                type="date"
                name="date"
                value={formulario.date}
                onChange={cambiarCampo}
                required
              />
            </div>

            <div style={estilos.columna}>
              <label style={estilos.label}>Hora de inicio</label>
              <input
                style={estilos.input}
                type="time"
                name="startTime"
                value={formulario.startTime}
                onChange={cambiarCampo}
                required
              />
            </div>
          </div>

          <div style={estilos.fila}>
            <div style={estilos.columna}>
              <label style={estilos.label}>Lugar</label>
              <input
                style={estilos.input}
                name="venue"
                value={formulario.venue}
                onChange={cambiarCampo}
                required
              />
            </div>

            <div style={estilos.columna}>
              <label style={estilos.label}>Ciudad</label>
              <input
                style={estilos.input}
                name="city"
                value={formulario.city}
                onChange={cambiarCampo}
                required
              />
            </div>
          </div>

          <label style={estilos.label}>URL de imagen</label>
          <input
            style={estilos.input}
            name="imageUrl"
            value={formulario.imageUrl}
            onChange={cambiarCampo}
          />

          <label style={estilos.label}>Estado del evento</label>
          <select
            style={estilos.input}
            name="status"
            value={formulario.status}
            onChange={cambiarCampo}
          >
            <option value="draft">Borrador</option>
            <option value="published">Publicado</option>
            <option value="cancelled">Cancelado</option>
            <option value="soldout">Agotado</option>
          </select>

          <label style={estilos.checkbox}>
            <input
              type="checkbox"
              name="featured"
              checked={formulario.featured}
              onChange={cambiarCampo}
            />
            Evento destacado
          </label>

          <h2 style={estilos.seccion}>Tipos de entradas</h2>

          {formulario.ticketTypes.map((ticket, index) => (
            <div key={ticket.id || index} style={estilos.ticket}>
              <label style={estilos.label}>Nombre</label>
              <input
                style={estilos.input}
                value={ticket.name || ""}
                onChange={(e) =>
                  cambiarTicket(index, "name", e.target.value)
                }
                required
              />

              <div style={estilos.fila}>
                <div style={estilos.columna}>
                  <label style={estilos.label}>Precio (CLP)</label>
                  <input
                    style={estilos.input}
                    type="number"
                    min="0"
                    value={ticket.price ?? ""}
                    onChange={(e) =>
                      cambiarTicket(index, "price", e.target.value)
                    }
                    required
                  />
                </div>

                <div style={estilos.columna}>
                  <label style={estilos.label}>Capacidad</label>
                  <input
                    style={estilos.input}
                    type="number"
                    min="1"
                    value={ticket.capacity ?? ""}
                    onChange={(e) =>
                      cambiarTicket(index, "capacity", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="submit"
            disabled={guardando}
            style={estilos.guardar}
          >
            {guardando ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>
      </section>
    </main>
  );
}

const estilos = {
  fondo: {
    minHeight: "100vh",
    background: "#f3f6fb",
    padding: "30px 20px 40px",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    maxWidth: "750px",
    margin: "0 auto 30px",
    display: "flex",
    alignItems: "center",
    gap: "22px",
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
  headerTitulo: {
    color: "#111827",
    fontSize: "22px",
    fontWeight: "bold",
    margin: 0,
  },
  headerSubtitulo: {
    color: "#64748b",
    marginTop: "5px",
    fontSize: "14px",
  },
  contenedor: {
    maxWidth: "750px",
    margin: "0 auto",
    background: "#fff",
    padding: "35px",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  },
  volver: {
    background: "none",
    border: "none",
    color: "#0066FF",
    cursor: "pointer",
    fontSize: "14px",
    marginBottom: "20px",
  },
  titulo: {
    color: "#111827",
    fontSize: "30px",
    marginBottom: "8px",
  },
  subtitulo: {
    color: "#64748b",
    marginBottom: "25px",
  },
  label: {
    display: "block",
    color: "#374151",
    fontWeight: "bold",
    fontSize: "14px",
    marginBottom: "8px",
    marginTop: "18px",
  },
  input: {
    width: "100%",
    padding: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "14px",
    boxSizing: "border-box",
  },
  fila: {
    display: "flex",
    gap: "18px",
  },
  columna: {
    flex: 1,
  },
  checkbox: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
    marginTop: "22px",
    color: "#374151",
  },
  seccion: {
    fontSize: "20px",
    color: "#111827",
    marginTop: "30px",
  },
  ticket: {
    background: "#f8fafc",
    padding: "18px",
    borderRadius: "8px",
    marginTop: "15px",
  },
  guardar: {
    width: "100%",
    background: "#0066FF",
    color: "#fff",
    border: "none",
    padding: "14px",
    borderRadius: "7px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "30px",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "12px",
    borderRadius: "6px",
  },
  mensaje: {
    padding: "50px",
    textAlign: "center",
  },
};
