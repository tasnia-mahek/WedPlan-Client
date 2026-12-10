import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";

const planningBenefits = [
  "Discover trusted local wedding services",
  "Keep plans and booking requests together",
  "Connect with vendors on your schedule",
];

export function AuthPageShell({
  eyebrow,
  tagline,
  children,
}: {
  eyebrow: string;
  tagline: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-2">
      <aside className="relative isolate flex min-h-40 overflow-hidden bg-wine sm:min-h-48 lg:min-h-screen lg:items-center">
        <Image
          src="/images/hero.jpeg"
          alt="A bride in traditional wedding attire"
          fill
          priority
          sizes="(max-width: 1023px) 100vw, 50vw"
          className="-z-20 object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-wine/90 via-wine/75 to-wine/60" />
        <div className="mx-auto flex w-full max-w-2xl flex-col justify-center px-6 py-7 sm:px-10 lg:px-14 lg:py-16">
          <Link href="/" className="font-serif text-xl font-bold text-white lg:text-2xl">WedPlan</Link>
          <div className="mt-5 lg:mt-auto">
            <p className="text-[0.68rem] font-bold uppercase text-champagne">{eyebrow}</p>
            <p className="mt-2 font-serif text-2xl italic leading-tight text-champagne sm:text-3xl lg:mt-4 lg:text-5xl">{tagline}</p>
          </div>
          <ul className="mt-8 hidden space-y-4 lg:mb-auto lg:mt-10 lg:block">
            {planningBenefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-3 text-sm text-white/85">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-olive/25 text-olive">
                  <Check aria-hidden="true" className="size-3.5" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="flex min-h-[calc(100svh-10rem)] items-center justify-center px-4 py-8 sm:px-6 lg:min-h-screen lg:px-8 lg:py-12">
        <div className="w-full max-w-[440px]">{children}</div>
      </main>
    </div>
  );
}