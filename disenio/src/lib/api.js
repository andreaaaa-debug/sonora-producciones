const API_URL = "https://sonora-producciones-backend.onrender.com/api";

export async function obtenerEventos() {
  const respuesta = await fetch(`${API_URL}/events`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (!respuesta.ok) {
    throw new Error("No se pudieron cargar los eventos.");
  }

  const resultado = await respuesta.json();

  return resultado.data;
}

export async function obtenerEventoPorId(id) {
  const respuesta = await fetch(`${API_URL}/events/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  if (respuesta.status === 404) {
    return null;
  }

  if (!respuesta.ok) {
    throw new Error("No se pudo cargar el evento.");
  }

  const resultado = await respuesta.json();

  return resultado.data;
}
