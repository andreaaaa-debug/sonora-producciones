"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Carga asíncrona con estados { loading | ready | error }.
 * Se vuelve a ejecutar cuando cambian `deps` o se llama a `reload()`.
 */
export function useAsync(fn, deps = []) {
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState({ key: null, status: "loading" });
  const key = `${JSON.stringify(deps)}#${nonce}`;

  useEffect(() => {
    let alive = true;
    fn().then(
      (data) => alive && setState({ key, status: "ready", data }),
      (error) => alive && setState({ key, status: "error", error })
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const mutate = useCallback(
    (updater) =>
      setState((s) => (s.status === "ready" ? { ...s, data: updater(s.data) } : s)),
    []
  );

  const view = state.key === key ? state : { status: "loading" };
  return { ...view, reload, mutate };
}
