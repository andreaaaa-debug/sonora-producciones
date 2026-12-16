"use client";

import { ErrorState } from "@/components/ui";

export default function SiteError({ reset }) {
  return (
    <div className="container-x py-16">
      <ErrorState title="Algo salió mal" onRetry={reset} />
    </div>
  );
}
