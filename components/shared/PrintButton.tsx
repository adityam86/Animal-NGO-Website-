"use client";

import { Printer } from "lucide-react";

export default function PrintButton({
  label = "Print",
  className = "btn btn-terracotta btn-sm no-print",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={className}
      style={{ gap: "0.4rem" }}
    >
      <Printer size={15} /> {label}
    </button>
  );
}
