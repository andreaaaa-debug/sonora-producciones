"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import SafeImg from "@/components/SafeImg";
import { useAdmin } from "@/components/admin/useAdmin";
import { Alert, EmptyState, ErrorState, Icon, LoadingBlock, StatusBadge } from "@/components/ui";
import { deleteEvent, listAllEvents } from "@/lib/events";
import { byDate, eventImage, fallbackImage, formatDate, formatTime, norm } from "@/lib/format";
import { takeFlash } from "@/lib/session";
import { useAsync } from "@/lib/useAsync";

export default function AdminEventosPage() {
  const { token, handleAuthError } = useAdmin();
  const state = useAsync(async () => {
    const data = await listAllEvents({ token });
    return { events: data, flash: takeFlash() };
  }, [token]);

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState(null); // { tone, text }

  useEffect(() => {
    if (state.status === "error") handleAuthError(state.error);
  }, [state.status, state.error, handleAuthError]);

  const events = useMemo(() => (state.data?.events || []).slice().sort(byDate), [state.data]);
  const flash = state.data?.flash;

  const filtered = useMemo(() => {
    const needle = norm(q);
    return events.filter(
      (e) =>
        (!status || e.status === status) &&
        (!needle || norm([e.name, e.venue, e.city].join(" ")).includes(needle))
    );
  }, [events, q, status]);

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteEvent(token, toDelete.id);
      // Solo se quita de la lista cuando la API confirma la eliminación.
      state.mutate((d) => ({ ...d, events: d.events.filter((e) => e.id !== toDelete.id) }));
      setNotice({ tone: "success", text: `Evento “${toDelete.name}” eliminado.` });
    } catch (err) {
      if (handleAuthError(err)) return;
      setNotice({ tone: "error", text: `No se eliminó “${toDelete.name}”: ${err.message}` });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-[clamp(2.8rem,6vw,4.5rem)]">Eventos</h1>
        <Link href="/admin/eventos/nuevo" className="btn btn-lg btn-azul">
          <Icon name="plus" className="size-5" />
          Nuevo evento
        </Link>
      </header>

      <div className="mt-5 space-y-3" aria-live="polite">
        {flash && !notice && <Alert tone="success">{flash}</Alert>}
        {notice && <Alert tone={notice.tone}>{notice.text}</Alert>}
      </div>

      {state.status === "loading" && <LoadingBlock label="Cargando eventos…" />}
      {state.status === "error" && (
        <div className="mt-6">
          <ErrorState onRetry={state.reload}>{state.error?.message}</ErrorState>
        </div>
      )}

      {state.status === "ready" && (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
            <div className="relative">
              <label htmlFor="a-q" className="sr-only">Buscar evento</label>
              <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink/50" />
              <input id="a-q" type="search" className="input pl-11" placeholder="Buscar por nombre, recinto o ciudad" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div>
              <label htmlFor="a-status" className="sr-only">Estado</label>
              <select id="a-status" className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Todos los estados</option>
                <option value="published">Publicados</option>
                <option value="draft">Borradores</option>
                <option value="soldout">Agotados</option>
                <option value="cancelled">Cancelados</option>
              </select>
            </div>
          </div>

          <p className="mt-4 text-sm text-ink/65" aria-live="polite">
            {filtered.length} de {events.length} eventos
          </p>

          {events.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="Aún no hay eventos"
                action={
                  <Link href="/admin/eventos/nuevo" className="btn btn-azul">
                    Crear el primer evento
                  </Link>
                }
              >
                Los eventos que registres aparecerán aquí.
              </EmptyState>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="Sin resultados"
                action={
                  <button type="button" className="btn btn-ink" onClick={() => { setQ(""); setStatus(""); }}>
                    Limpiar filtros
                  </button>
                }
              >
                Ningún evento coincide con la búsqueda.
              </EmptyState>
            </div>
          ) : (
            <>
              {/* Tabla (≥ md) */}
              <div className="mt-3 hidden overflow-hidden rounded-3xl border border-ink/10 bg-white md:block">
                <table className="w-full text-left">
                  <caption className="sr-only">Eventos registrados</caption>
                  <thead className="bg-ink text-sm text-white">
                    <tr>
                      <th scope="col" className="px-5 py-3.5 font-semibold">Evento</th>
                      <th scope="col" className="px-5 py-3.5 font-semibold">Fecha</th>
                      <th scope="col" className="px-5 py-3.5 font-semibold">Estado</th>
                      <th scope="col" className="px-5 py-3.5 text-right font-semibold">Vendidas</th>
                      <th scope="col" className="px-5 py-3.5 text-right font-semibold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/10">
                    {filtered.map((e, i) => {
                      const sold = (e.ticketTypes || []).reduce((n, t) => n + (Number(t.sold) || 0), 0);
                      const cap = (e.ticketTypes || []).reduce((n, t) => n + (Number(t.capacity) || 0), 0);
                      return (
                        <tr key={e.id} className="hover:bg-ink/[0.03]">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <SafeImg src={eventImage(e, i)} fallback={fallbackImage(e, i)} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                              <div className="min-w-0">
                                <p className="truncate font-semibold">{e.name}</p>
                                <p className="truncate text-sm text-ink/60">{[e.venue, e.city].filter(Boolean).join(", ") || "Sin lugar"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5">
                            {formatDate(e.date)}
                            <span className="block text-sm text-ink/60">{formatTime(e.startTime)}</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={e.status} />
                            {e.featured && <span className="ml-2 text-xs font-semibold text-azul">Destacado</span>}
                          </td>
                          <td className="px-5 py-3.5 text-right tabular-nums">{cap ? `${sold} / ${cap}` : "–"}</td>
                          <td className="px-5 py-3.5">
                            <div className="flex justify-end gap-1">
                              <Link href={`/admin/eventos/${e.id}`} className="btn btn-ghost btn-sm" aria-label={`Editar ${e.name}`}>
                                <Icon name="edit" className="size-4" />
                                Editar
                              </Link>
                              <button type="button" onClick={() => setToDelete(e)} className="btn btn-ghost btn-sm text-rosa" aria-label={`Eliminar ${e.name}`}>
                                <Icon name="trash" className="size-4" />
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Tarjetas (móvil) */}
              <ul className="mt-3 space-y-3 md:hidden">
                {filtered.map((e, i) => (
                  <li key={e.id} className="rounded-2xl border border-ink/10 bg-white p-4">
                    <div className="flex gap-3">
                      <SafeImg src={eventImage(e, i)} fallback={fallbackImage(e, i)} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-2xl leading-tight">{e.name}</p>
                        <p className="text-sm text-ink/65">{formatDate(e.date)} · {e.city || "Sin ciudad"}</p>
                        <div className="mt-1.5"><StatusBadge status={e.status} /></div>
                      </div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Link href={`/admin/eventos/${e.id}`} className="btn btn-outline btn-sm">
                        <Icon name="edit" className="size-4" />
                        Editar
                      </Link>
                      <button type="button" onClick={() => setToDelete(e)} className="btn btn-outline btn-sm text-rosa">
                        <Icon name="trash" className="size-4" />
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="¿Eliminar evento?"
        confirmLabel="Sí, eliminar"
        tone="danger"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        <p>
          Vas a eliminar <strong>{toDelete?.name}</strong>. Esta acción no se puede deshacer.
        </p>
      </ConfirmDialog>
    </div>
  );
}
