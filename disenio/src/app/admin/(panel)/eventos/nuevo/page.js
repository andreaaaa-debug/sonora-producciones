"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import EventForm from "@/components/admin/EventForm";
import { useAdmin } from "@/components/admin/useAdmin";
import { detallesDeError } from "@/lib/api";
import { createEvent } from "@/lib/events";
import { setFlash } from "@/lib/session";

export default function NuevoEventoPage() {
  const router = useRouter();
  const { token, handleAuthError } = useAdmin();
  const [error, setError] = useState("");
  const [details, setDetails] = useState([]);

  async function onSubmit(payload) {
    setError("");
    setDetails([]);
    try {
      await createEvent(token, payload);
      setFlash(`Evento “${payload.name}” creado correctamente.`);
      router.push("/admin/eventos");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(err.message || "No se pudo crear el evento.");
      setDetails(detallesDeError(err));
    }
  }

  return (
    <div className="max-w-4xl">
      <h1 className="mb-6 text-[clamp(2.8rem,6vw,4.5rem)]">Nuevo evento</h1>
      <EventForm isNew submitLabel="Crear evento" onSubmit={onSubmit} serverError={error} serverDetails={details} />
    </div>
  );
}
