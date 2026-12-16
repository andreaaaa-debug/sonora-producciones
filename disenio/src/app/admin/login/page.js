"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { Alert, Field, Spinner, WaveGlyph } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { adminLogin } from "@/lib/auth";
import { setAdminToken, useAdminToken, useHydrated } from "@/lib/session";

export default function AdminLoginPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const token = useAdminToken();
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  // Si ya hay una sesión de administración válida, entra directo al panel.
  useEffect(() => {
    if (hydrated && token) router.replace("/admin");
  }, [hydrated, token, router]);

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const username = String(f.get("username")).trim();
    const password = String(f.get("password"));

    const v = {};
    if (!username) v.username = "Escribe tu usuario.";
    if (!password) v.password = "Escribe tu contraseña.";
    setErrors(v);
    setFormError("");
    if (Object.keys(v).length) return;

    setBusy(true);
    try {
      const res = await adminLogin(username, password);
      if (!res?.data?.token) throw new Error("La API no entregó un token de administración.");
      setAdminToken(res.data.token);
      router.replace("/admin");
    } catch (err) {
      setFormError(
        err instanceof ApiError && err.status === 401
          ? "Usuario o contraseña incorrectos."
          : err.message || "No se pudo iniciar sesión."
      );
      setBusy(false);
    }
  }

  return (
    <div className="on-dark grid min-h-screen place-items-center bg-ink px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 text-ink sm:p-9">
        <div className="flex items-center justify-between">
          <Logo className="h-14" />
          <WaveGlyph className="h-6 text-rosa" />
        </div>
        <h1 className="mt-6 text-[3.2rem]">Acceso del equipo</h1>
        <p className="mt-1 text-ink/70">Panel de administración de Sonora Producciones.</p>

        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
          <Field id="username" label="Usuario" required error={errors.username}>
            <input
              id="username"
              name="username"
              autoComplete="username"
              className="input"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? "username-error" : undefined}
            />
          </Field>
          <Field id="password" label="Contraseña" required error={errors.password}>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="input"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
            />
          </Field>

          {formError && <Alert tone="error">{formError}</Alert>}

          <button type="submit" disabled={busy} className="btn btn-lg btn-ink w-full">
            {busy && <Spinner className="size-4" />}
            {busy ? "Ingresando…" : "Ingresar"}
          </button>
        </form>

        <Link href="/" className="mt-6 block text-center font-semibold text-azul hover:underline">
          Volver al sitio web
        </Link>
      </div>
    </div>
  );
}
