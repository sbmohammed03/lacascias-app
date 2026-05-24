export type Category =
  | "sandwich-trays"
  | "deli-trays"
  | "italian-entrees"
  | "pasta-trays"
  | "salads"
  | "pastry-trays"
  | "cakes-desserts"
  | "packages";

export type TraySize = "small" | "medium" | "large";

export type TrayOption = {
  size: TraySize;
  label: string;
  description: string;
  servings: string;
  price: number;
  quantity: number;
};

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  category: Category;
  emoji: string;
  popular: boolean;
  allergens: string[];
  dietary: string[];
  trays: TrayOption[];
};

export type CartItem = {
  menuItem: MenuItem;
  traySize: TraySize;
  quantity: number;
};

export type ServiceType = "pickup" | "delivery";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "in_preparation"
  | "ready"
  | "completed"
  | "cancelled";

export type EventDetails = {
  date: string;
  time: string;
  serviceType: ServiceType;
  guestCount: number;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  eventName: string;
  allergyNotes: string;
  specialNotes: string;
  deliveryAddress?: string;
};

export type OrderItem = {
  menuItemId: string;
  menuItemName: string;
  traySize: TraySize;
  trayLabel: string;
  quantity: number;
  unitPrice: number;
  servings: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  eventDetails: EventDetails;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  allergyAlerts: string[];
  prepNotes: string;
};
