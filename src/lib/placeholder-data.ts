export type Service = {
  id: string;
  name: string;
  category: string;
  price: number;
  location: string;
  vendorName: string;
  description: string;
  images: string[];
  vendorId: string;
  isApproved: boolean;
  isActive: boolean;
  isPremium: boolean;
  createdAt: string;
};

const galleryPlaceholder = ["/images/hero.jpeg", "/images/hero.jpeg", "/images/hero.jpeg"];

// TODO: Replace this sample data with approved services from the Express API.
export const services: Service[] = [
  {
    id: "veil-lens-studio",
    name: "Veil & Lens Studio",
    category: "Photography & Videography",
    price: 55000,
    location: "Dhaka",
    vendorName: "Studio Veil",
    description: "Thoughtful wedding photography that captures the people, details and unscripted moments that make your day yours.",
    images: galleryPlaceholder,
    vendorId: "vendor-studio-veil",
    isApproved: true,
    isActive: true,
    isPremium: true,
    createdAt: "2026-11-18T10:00:00.000Z",
  },
  {
    id: "garden-court-hall",
    name: "Garden Court Hall",
    category: "Wedding Venues",
    price: 120000,
    location: "Gulshan",
    vendorName: "Garden Court",
    description: "A light-filled event hall with a garden setting, flexible seating and space for an intimate celebration or a grand reception.",
    images: galleryPlaceholder,
    vendorId: "vendor-garden-court",
    isApproved: true,
    isActive: true,
    isPremium: false,
    createdAt: "2026-11-16T10:00:00.000Z",
  },
  {
    id: "bloom-petal",
    name: "Bloom & Petal",
    category: "Decoration & Florist",
    price: 40000,
    location: "Dhanmondi",
    vendorName: "Bloom Co.",
    description: "Personalized floral styling and ceremony decor designed around your palette, venue and favorite seasonal blooms.",
    images: galleryPlaceholder,
    vendorId: "vendor-bloom-co",
    isApproved: true,
    isActive: true,
    isPremium: true,
    createdAt: "2026-11-13T10:00:00.000Z",
  },
  {
    id: "saffron-table",
    name: "Saffron Table",
    category: "Catering Services",
    price: 900,
    location: "Uttara",
    vendorName: "Saffron Events",
    description: "A seasonal menu of Bengali favorites and contemporary dishes, prepared for your guest count and celebration style.",
    images: galleryPlaceholder,
    vendorId: "vendor-saffron-events",
    isApproved: true,
    isActive: true,
    isPremium: false,
    createdAt: "2026-11-10T10:00:00.000Z",
  },
  {
    id: "glow-by-nila",
    name: "Glow by Nila",
    category: "Makeup & Styling",
    price: 16000,
    location: "Banani",
    vendorName: "Nila Beauty",
    description: "Bridal makeup and styling tailored to your features, outfit and event, with a calm on-location preparation experience.",
    images: galleryPlaceholder,
    vendorId: "vendor-nila-beauty",
    isApproved: true,
    isActive: true,
    isPremium: false,
    createdAt: "2026-11-08T10:00:00.000Z",
  },
  {
    id: "heirloom-atelier",
    name: "Heirloom Atelier",
    category: "Wedding Fashion",
    price: 25000,
    location: "Dhaka",
    vendorName: "Heirloom",
    description: "Made-to-measure wedding looks that bring traditional craft together with a considered, modern fit.",
    images: galleryPlaceholder,
    vendorId: "vendor-heirloom",
    isApproved: true,
    isActive: true,
    isPremium: true,
    createdAt: "2026-11-05T10:00:00.000Z",
  },
  {
    id: "marigold-moments",
    name: "Marigold Moments",
    category: "Decoration & Florist",
    price: 32000,
    location: "Uttara",
    vendorName: "Marigold House",
    description: "Warm, flower-led ceremony styling with a practical setup plan for your venue and timeline.",
    images: galleryPlaceholder,
    vendorId: "vendor-marigold-house",
    isApproved: false,
    isActive: true,
    isPremium: false,
    createdAt: "2026-11-22T10:00:00.000Z",
  },
  {
    id: "riverstone-banquet",
    name: "Riverstone Banquet",
    category: "Wedding Venues",
    price: 98000,
    location: "Gulshan",
    vendorName: "Riverstone Events",
    description: "A flexible banquet venue with a dedicated event team and configurable dining layouts.",
    images: galleryPlaceholder,
    vendorId: "vendor-riverstone",
    isApproved: true,
    isActive: false,
    isPremium: false,
    createdAt: "2026-11-20T10:00:00.000Z",
  },
  {
    id: "noor-frame-films",
    name: "Noor Frame Films",
    category: "Photography & Videography",
    price: 68000,
    location: "Dhanmondi",
    vendorName: "Noor Frame",
    description: "A documentary-style photo and film team focused on candid celebrations and family stories.",
    images: galleryPlaceholder,
    vendorId: "vendor-noor-frame",
    isApproved: false,
    isActive: false,
    isPremium: true,
    createdAt: "2026-11-24T10:00:00.000Z",
  },
];

export const featuredServices = services.filter((service) => service.isApproved && service.isActive).slice(0, 6);

export function isPublicService(service: Service | undefined): service is Service {
  return Boolean(service?.isApproved && service.isActive);
}