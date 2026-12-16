"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Field, Spinner } from "@/components/ui";
import { ApiError, detallesDeError } from "@/lib/api";
import { register } from "@/lib/auth";
import { setAuthNotice } from "@/lib/session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function RegistroPage() {
  const router = useRouter();
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [details, setDetails] = useState([]);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name")).trim();
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    const confirm = String(f.get("confirm"));

    const v = {};
    if (name.length < 3) v.name = "Escribe tu nombre completo (mínimo 3 letras).";
    if (!EMAIL_RE.test(email)) v.email = "Escribe un correo válido, por ejemplo nombre@correo.cl.";
    if (password.length < 8) v.password = "La contraseña debe tener al menos 8 caracteres.";
    if (confirm !== password) v.confirm = "Las contraseñas no coinciden.";
    setErrors(v);
    setFormError("");
    setDetails([]);
    if (Object.keys(v).length) return;

    setBusy(true);
    try {
      await register(name, email, password);
      setAuthNotice("Ya puedes iniciar sesión con tu correo y contraseña.");
      router.push("/login");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setErrors({ email: "Ese correo ya está registrado. Prueba iniciando sesión." });
      } else {
        setFormError(err.message || "No se pudo crear la cuenta.");
        setDetails(detallesDeError(err));
      }
      setBusy(false);
    }
  }

  const aria = (k) => ({
    "aria-invalid": Boolean(errors[k]),
    "aria-describedby": errors[k] ? `${k}-error` : undefined,
  });

  return (
    <>
      <h1 className="text-[3.5rem]">Crear cuenta</h1>
      <p className="mt-2 text-ink/70">Regístrate para comprar entradas más rápido.</p>

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        <Field id="name" label="Nombre completo" required error={errors.name}>
          <input id="name" name="name" autoComplete="name" className="input" {...aria("name")} />
        </Field>
        <Field id="email" label="Correo electrónico" required error={errors.email}>
          <input id="email" name="email" type="email" autoComplete="email" className="input" {...aria("email")} />
        </Field>
        <Field id="password" label="Contraseña" required hint="Mínimo 8 caracteres." error={errors.password}>
          <input id="password" name="password" type="password" autoComplete="new-password" className="input" {...aria("password")} />
        </Field>
        <Field id="confirm" label="Repite la contraseña" required error={errors.confirm}>
          <input id="confirm" name="confirm" type="password" autoComplete="new-password" className="input" {...aria("confirm")} />
        </Field>

        {formError && (
          <Alert tone="error">
            {formError}
            {details.length > 0 && (
              <ul className="mt-1 list-disc pl-5">
                {details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </Alert>
        )}

        <button type="submit" disabled={busy} className="btn btn-lg btn-azul w-full">
          {busy && <Spinner className="size-4" />}
          {busy ? "Creando cuenta…" : "Crear cuenta"}
        </button>
      </form>

      <p className="mt-6 text-center text-ink/75">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-azul underline underline-offset-4">
          Ingresa
        </Link>
      </p>
    </>
  );
}
