export type MockUser = {
  role: "guest" | "customer" | "vendor" | "admin";
  vendorId: string | null;
};

export const mockUser: MockUser = {
  role: "guest",
  vendorId: null,
};