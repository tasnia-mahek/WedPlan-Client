"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera } from "lucide-react";
import type { Service } from "@/lib/service-types";

const galleryLooks = ["", "saturate-[0.82] brightness-[0.92]", "sepia-[0.12] contrast-[0.96]"];

export function ServiceGallery({ service }: { service: Service }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const images = service.images.length ? service.images : ["", "", ""];
  const activeImage = images[activeIndex];

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-gold/40 bg-secondary sm:aspect-[16/10]">
        {activeImage ? (
          <Image src={activeImage} alt={`${service.name} service photo ${activeIndex + 1}`} fill priority unoptimized sizes="(max-width: 1024px) 100vw, 60vw" className={`object-cover ${galleryLooks[activeIndex % galleryLooks.length]}`} />
        ) : (
          <div className="flex h-full items-center justify-center text-gold/70"><Camera aria-hidden="true" className="size-12" /></div>
        )}
      </div>
      <div aria-label="Service photos" className="mt-3 grid grid-cols-3 gap-3">
        {images.slice(0, Math.max(images.length, 3)).map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            aria-label={`Show service photo ${index + 1}`}
            aria-pressed={activeIndex === index}
            onClick={() => setActiveIndex(index)}
            className={`relative aspect-[4/3] overflow-hidden rounded-2xl border-2 bg-secondary transition ${activeIndex === index ? "border-primary" : "border-transparent hover:border-gold"}`}
          >
            {image ? (
              <Image src={image} alt="" fill unoptimized sizes="(max-width: 640px) 33vw, 20vw" className={`object-cover ${galleryLooks[index % galleryLooks.length]}`} />
            ) : (
              <span className="flex h-full items-center justify-center text-gold/70"><Camera aria-hidden="true" className="size-6" /></span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}