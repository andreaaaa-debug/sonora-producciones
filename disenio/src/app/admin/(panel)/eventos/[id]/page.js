"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import EventForm from "@/components/admin/EventForm";
import { useAdmin } from "@/components/admin/useAdmin";
import { EmptyState, ErrorState, LoadingBlock } from "@/components/ui";
import { detallesDeError } from "@/lib/api";
import { getEvent, updateEvent } from "@/lib/events";
import { setFlash } from "@/lib/session";
import { useAsync } from "@/lib/useAsync";

export default function EditarEventoPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { token, handleAuthError } = useAdmin();
  const [error, setError] = useState("");
  const [details, setDetails] = useState([]);

  const state = useAsync(() => getEvent(id, { token }), [id, token]);

  useEffect(() => {
    if (state.status === "error") handleAuthError(state.error);
  }, [state.status, state.error, handleAuthError]);

  async function onSubmit(payload) {
    setError("");
    setDetails([]);
    try {
      await updateEvent(token, id, payload);
      setFlash(`Cambios guardados en “${payload.name}”.`);
      router.push("/admin/eventos");
    } catch (err) {
      if (handleAuthError(err)) return;
      setError(err.message || "No se pudieron guardar los cambios.");
      setDetails(detallesDeError(err));
    }
  }

  if (state.status === "loading") return <LoadingBlock label="Cargando evento…" />;

  if (state.status === "error") {
    if (state.error?.status === 404) {
      return (
        <EmptyState
          title="Evento no encontrado"
          action={
            <Link href="/admin/eventos" className="btn btn-ink">
              Volver a eventos
            </Link>
          }
        >
          Puede que ya haya sido eliminado.
        </EmptyState>
      );
    }
    return <ErrorState onRetry={state.reload}>{state.error?.message}</ErrorState>;
  }

  return (
    <div className="max-w-4xl">
      <h1 className="mb-6 text-[clamp(2.8rem,6vw,4.5rem)]">Editar evento</h1>
      <EventForm
        initial={state.data}
        isNew={false}
        submitLabel="Guardar cambios"
        onSubmit={onSubmit}
        serverError={error}
        serverDetails={details}
      />
    </div>
  );
}
