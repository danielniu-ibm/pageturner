import React from "react";

/** Generated book cover: no external images, scales with its container (2:3). */
export default function Cover({ book, className = "" }) {
  const bg = `linear-gradient(160deg, hsl(${book.hue} 45% 32%), hsl(${(book.hue + 40) % 360} 50% 20%))`;
  return (
    <div
      role="img"
      aria-label={`Cover of ${book.title}`}
      className={`relative aspect-[2/3] w-full overflow-hidden rounded-md text-white shadow-md ${className}`}
      style={{ background: bg }}
    >
      <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: `hsl(${book.hue} 70% 70%)` }} />
      <div className="flex h-full flex-col justify-between p-[8%]">
        <p className="font-serif text-[clamp(0.7rem,3.2cqw,1.15rem)] font-semibold leading-tight [container-type:inline-size]">{book.title}</p>
        <p className="text-[0.6rem] uppercase tracking-widest opacity-80 sm:text-[0.65rem]">{book.author}</p>
      </div>
    </div>
  );
}
