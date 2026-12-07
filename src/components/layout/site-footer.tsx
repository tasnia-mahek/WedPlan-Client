import Link from "next/link";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";

const footerCategories = [
  { name: "Photography & Videography", slug: "photography-videography" },
  { name: "Wedding Venues", slug: "wedding-venues" },
  { name: "Decoration & Florist", slug: "decoration-florist" },
  { name: "Catering Services", slug: "catering-services" },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#2b2b2b] text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-10 lg:py-16">
        <div>
          <Link href="/" className="font-serif text-2xl font-bold">WedPlan</Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/65">Find, compare and book trusted wedding services, all in one place.</p>
          <div className="mt-5 flex gap-2">
            {/* TODO: Replace placeholder social URLs with WedPlan profiles. */}
            <Link aria-label="WedPlan on Facebook" href="#" className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:bg-white/10"><ExternalLink aria-hidden="true" className="size-4" /></Link>
            <Link aria-label="WedPlan on Instagram" href="#" className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:bg-white/10"><ExternalLink aria-hidden="true" className="size-4" /></Link>
            <Link aria-label="WedPlan on LinkedIn" href="#" className="flex size-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:bg-white/10"><ExternalLink aria-hidden="true" className="size-4" /></Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/65">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/services" className="hover:text-white">Browse Services</Link></li>
            <li><Link href="/sign-in" className="hover:text-white">Sign In</Link></li>
            <li><Link href="/sign-up" className="hover:text-white">Sign Up</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Categories</h2>
          <ul className="mt-4 space-y-3 text-sm text-white/65">
            {footerCategories.map(({ name, slug }) => <li key={slug}><Link href={`/services?category=${slug}`} className="hover:text-white">{name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="mt-4 space-y-4 text-sm text-white/65">
            <li className="flex items-center gap-3"><Mail aria-hidden="true" className="size-4 shrink-0 text-champagne" /><a href="mailto:hello@wedplan.example" className="hover:text-white">hello@wedplan.example</a></li>
            <li className="flex items-center gap-3"><Phone aria-hidden="true" className="size-4 shrink-0 text-champagne" /><a href="tel:+8801" className="hover:text-white">+880 1XXX-XXXXXX</a></li>
            <li className="flex items-center gap-3"><MapPin aria-hidden="true" className="size-4 shrink-0 text-champagne" /><span>Dhaka, Bangladesh</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-white/55 sm:px-6 lg:px-10">© 2026 WedPlan. All rights reserved.</div>
      </div>
    </footer>
  );
}