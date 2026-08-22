"use client";

import { useState } from "react";
import Image from "next/image";

export default function EventGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);

  if (!images || images.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[16/9] bg-panel border border-white/10">
        <Image
          src={images[active]}
          alt={alt}
          fill
          sizes="(min-width: 640px) 700px, 100vw"
          priority
          className="object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img + i}
              onClick={() => setActive(i)}
              className={`relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border transition-colors ${
                active === i ? "border-fuchsia-400" : "border-white/10 opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={img} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
