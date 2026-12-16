"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { clearAdminToken, useAdminToken } from "@/lib/session";

/** Token de administración y manejo común de sesión vencida (401). */
export function useAdmin() {
  const token = useAdminToken();
  const router = useRouter();

  /** Devuelve true si el error era de sesión y ya redirigió al acceso. */
  const handleAuthError = useCallback(
    (err) => {
      if (err?.status === 401) {
        clearAdminToken();
        router.replace("/admin/login");
        return true;
      }
      return false;
    },
    [router]
  );

  return { token, handleAuthError };
}
