"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, Field, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { signin } from "@/lib/auth";
import { clearAuthNotice, setCustomerSession, useAuthNotice } from "@/lib/session";

export default function LoginPage() {
  const notice = useAuthNotice();
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));

    const v = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) v.email = "Escribe un correo válido.";
    if (!password) v.password = "Escribe tu contraseña.";
    setErrors(v);
    setFormError("");
    if (Object.keys(v).length) return;

    setBusy(true);
    try {
      const res = await signin(email, password);
      setCustomerSession(res.data.token, res.data.user);
      clearAuthNotice();
      const next = new URLSearchParams(window.location.search).get("next");
      window.location.assign(next && next.startsWith("/") && !next.startsWith("//") ? next : "/events");
    } catch (err) {
      setFormError(
        err instanceof ApiError && err.status === 401
          ? "Correo o contraseña incorrectos."
          : err.message || "No se pudo iniciar sesión."
      );
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="text-[3.5rem]">Ingresar</h1>
      <p className="mt-2 text-ink/70">Accede con tu cuenta de cliente.</p>

      {notice && (
        <Alert tone="success" className="mt-5" title="Cuenta creada">
          {notice}
        </Alert>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        <Field id="email" label="Correo electrónico" required error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="input"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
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

        <button type="submit" disabled={busy} className="btn btn-lg btn-azul w-full">
          {busy && <Spinner className="size-4" />}
          {busy ? "Ingresando…" : "Ingresar"}
        </button>
        {busy && (
          <p className="text-center text-sm text-ink/60">
            Si el servidor estaba dormido, puede tardar hasta un minuto.
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-ink/75">
        ¿No tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-azul underline underline-offset-4">
          Regístrate
        </Link>
      </p>
    </>
  );
}
