export type Service = {
  id: string;
  name: string;
  category: string;
  price: number;
  location: string;
  vendorName: string;
  image?: string;
};

// TODO: Replace this sample content with approved services from the API.
export const featuredServices: Service[] = [
  { id: "veil-lens-studio", name: "Veil & Lens Studio", category: "Photography & Videography", price: 55000, location: "Dhaka", vendorName: "Studio Veil" },
  { id: "garden-court-hall", name: "Garden Court Hall", category: "Wedding Venues", price: 120000, location: "Gulshan", vendorName: "Garden Court" },
  { id: "bloom-petal", name: "Bloom & Petal", category: "Decoration & Florist", price: 40000, location: "Dhanmondi", vendorName: "Bloom Co." },
  { id: "saffron-table", name: "Saffron Table", category: "Catering Services", price: 900, location: "Uttara", vendorName: "Saffron Events" },
  { id: "glow-by-nila", name: "Glow by Nila", category: "Makeup & Styling", price: 16000, location: "Banani", vendorName: "Nila Beauty" },
  { id: "heirloom-atelier", name: "Heirloom Atelier", category: "Wedding Fashion", price: 25000, location: "Dhaka", vendorName: "Heirloom" },
];