type OrderStatus = string;
type PaymentMethod = string;
type MenuCategory = string;
type OrderDepartment = string;

export const ORDER_STATUSES: OrderStatus[] = ["NEW", "ACCEPTED", "PREPARING", "ON_THE_WAY", "COMPLETED", "CANCELLED"];
export const ORDER_OPEN_STATUSES: OrderStatus[] = ["NEW", "ACCEPTED", "PREPARING", "ON_THE_WAY"];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "New", ACCEPTED: "Accepted", PREPARING: "Preparing", ON_THE_WAY: "On the way",
  COMPLETED: "Completed", CANCELLED: "Cancelled",
};
export const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  NEW: "bg-terracotta-50 text-terracotta-700 border-terracotta-200",
  ACCEPTED: "bg-sky-50 text-sky-700 border-sky-200",
  PREPARING: "bg-sky-50 text-sky-700 border-sky-200",
  ON_THE_WAY: "bg-violet-50 text-violet-700 border-violet-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
};

export const PAYMENT_METHODS: PaymentMethod[] = ["CHARGE_TO_ROOM", "PAY_AT_RECEPTION", "CASH_CARD_MANUAL", "COMPLIMENTARY"];
export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  CHARGE_TO_ROOM: "Charge to room", PAY_AT_RECEPTION: "Pay at reception",
  CASH_CARD_MANUAL: "Cash/card (manual)", COMPLIMENTARY: "Complimentary",
};

export const MENU_CATEGORIES: MenuCategory[] = [
  "ROOM_SERVICE", "MINIBAR", "DRINKS", "SNACKS", "AMENITIES",
  "HOUSEKEEPING_ITEMS", "TOILETRIES", "PILLOWS_BLANKETS", "OTHER",
];
export const MENU_CATEGORY_LABEL: Record<MenuCategory, string> = {
  ROOM_SERVICE: "Room service", MINIBAR: "Minibar", DRINKS: "Drinks", SNACKS: "Snacks",
  AMENITIES: "Amenities", HOUSEKEEPING_ITEMS: "Housekeeping items", TOILETRIES: "Toiletries",
  PILLOWS_BLANKETS: "Pillows/blankets", OTHER: "Other",
};

// Distinct from Stage 8's request/feedback DEPARTMENTS in tasks.ts (which
// has MANAGEMENT instead of RESTAURANT) — this set routes menu items/
// orders to the staff role that fulfils them, not task assignment.
export const ORDER_DEPARTMENTS: OrderDepartment[] = ["RESTAURANT", "HOUSEKEEPING", "RECEPTION", "MAINTENANCE", "OTHER"];
export const ORDER_DEPARTMENT_LABEL: Record<OrderDepartment, string> = {
  RESTAURANT: "Restaurant", HOUSEKEEPING: "Housekeeping", RECEPTION: "Reception",
  MAINTENANCE: "Maintenance", OTHER: "Other",
};
