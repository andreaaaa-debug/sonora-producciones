/* Piezas de interfaz reutilizables (sin estado, válidas en servidor y cliente). */

export function Spinner({ className = "" }) {
  return (
    <span
      role="status"
      aria-label="Cargando"
      className={`inline-block size-5 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}

export function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse-soft rounded-xl bg-ink/10 ${className}`}
    />
  );
}

export function EventGridSkeleton({ count = 6 }) {
  return (
    <div
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-label="Cargando eventos"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-8 w-4/5" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function LoadingBlock({ label = "Cargando…" }) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-16 text-ink/70"
    >
      <Spinner />
      <span>{label}</span>
    </div>
  );
}

const ALERT_TONES = {
  error: "border-rosa bg-rosa/10",
  success: "border-azul bg-azul/10",
  info: "border-ink/20 bg-ink/5",
};

export function Alert({ tone = "info", title, children, className = "" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border-l-4 px-4 py-3 text-[0.95rem] ${ALERT_TONES[tone]} ${className}`}
    >
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-0.5" : ""}>{children}</div>}
    </div>
  );
}

export function EmptyState({ title, children, action, className = "" }) {
  return (
    <div
      className={`rounded-2xl border-2 border-dashed border-ink/20 px-6 py-14 text-center ${className}`}
    >
      <WaveGlyph className="mx-auto mb-4 h-8 text-ink/30" />
      <h3 className="text-3xl">{title}</h3>
      {children && (
        <p className="mx-auto mt-2 max-w-md text-ink/70">{children}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = "No pudimos cargar la información", children, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-rosa/60 bg-rosa/5 px-6 py-12 text-center"
    >
      <h3 className="text-3xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-ink/75">
        {children ||
          "Revisa tu conexión e inténtalo de nuevo. Si el servidor estaba inactivo, puede tardar hasta un minuto en responder."}
      </p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-ink mt-6">
          Reintentar
        </button>
      )}
    </div>
  );
}

/** Campo de formulario con etiqueta, ayuda y error accesibles. */
export function Field({ id, label, required, hint, error, children, className = "" }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
        {required && (
          <span className="ml-0.5 text-rosa" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-rosa">
          {error}
        </p>
      )}
    </div>
  );
}

/** Motivo visual de la marca: una onda de barras, evoca el logo. */
export function WaveGlyph({ className = "" }) {
  const bars = [0.35, 0.7, 0.5, 1, 0.6, 0.85, 0.4, 0.65, 0.3];
  return (
    <svg
      viewBox="0 0 90 40"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {bars.map((h, i) => (
        <rect
          key={i}
          x={i * 10 + 2}
          y={20 - (h * 36) / 2}
          width="6"
          height={h * 36}
          rx="3"
        />
      ))}
    </svg>
  );
}

/** Barras que "suenan": solo animadas cuando algo está activo. */
export function Equalizer({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-4 items-end gap-[3px] ${className}`}
    >
      {[0, 0.25, 0.1, 0.35].map((d, i) => (
        <span
          key={i}
          className="animate-eq h-full w-[3px] origin-bottom rounded-full bg-current"
          style={{ animationDelay: `${d}s`, animationDuration: `${0.7 + i * 0.12}s` }}
        />
      ))}
    </span>
  );
}

export function StatusBadge({ status, className = "" }) {
  const map = {
    published: ["Publicado", "bg-azul text-white"],
    soldout: ["Agotado", "bg-rosa text-ink"],
    draft: ["Borrador", "bg-ink/10 text-ink"],
    cancelled: ["Cancelado", "bg-ink text-white"],
  };
  const [label, tone] = map[status] || [status || "–", "bg-ink/10 text-ink"];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tone} ${className}`}
    >
      {label}
    </span>
  );
}

export function Icon({ name, className = "size-5" }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    className,
  };
  const paths = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" />
        <circle cx="12" cy="9.5" r="2.5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    left: <path d="m15 6-6 6 6 6" />,
    right: <path d="m9 6 6 6-6 6" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="M6 6l12 12M18 6 6 18" />,
    plus: <path d="M12 5v14M5 12h14" />,
    edit: (
      <>
        <path d="M4 20h4L19 9l-4-4L4 16v4Z" />
        <path d="m13.5 6.5 4 4" />
      </>
    ),
    trash: (
      <>
        <path d="M4 7h16M10 11v6M14 11v6" />
        <path d="M6 7l1 13h10l1-13M9 7V4h6v3" />
      </>
    ),
    pause: <path d="M8 5v14M16 5v14" />,
    play: <path d="m8 5 11 7-11 7V5Z" />,
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    warn: (
      <>
        <path d="M12 3 2.5 20h19L12 3Z" />
        <path d="M12 10v4M12 17.5v.01" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
      </>
    ),
    grid: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c0-3.6 2.9-5.5 6.5-5.5s6.5 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.5 2.2 3.5 5.2" />
      </>
    ),
    tag: (
      <>
        <path d="M3 12V4h8l10 10-8 8L3 12Z" />
        <circle cx="7.5" cy="8.5" r="1.3" />
      </>
    ),
    ticket: (
      <>
        <path d="M3 8a2 2 0 0 0 0 8v2a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-2a2 2 0 0 1 0-8V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v2Z" />
        <path d="M14 5v14" strokeDasharray="2 3" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}
