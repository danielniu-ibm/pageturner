import React from "react";

export default function Stars({ value }) {
  const full = Math.round(value);
  return (
    <span className="inline-flex items-center gap-1 text-sm" aria-label={`Rated ${value} out of 5`}>
      <span aria-hidden="true" className="text-amber-500">{"★".repeat(full)}{"☆".repeat(5 - full)}</span>
      <span className="text-ink/70">{value.toFixed(1)}</span>
    </span>
  );
}
