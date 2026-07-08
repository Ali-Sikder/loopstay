type Role = string;

export const ALL_STAFF_ROLES: Role[] = ["MANAGER", "RECEPTION", "HOUSEKEEPING", "MAINTENANCE", "RESTAURANT", "CONTENT_ADMIN"];
export const ROLE_LABEL: Record<Role, string> = {
  MANAGER: "Manager", RECEPTION: "Reception", HOUSEKEEPING: "Housekeeping",
  MAINTENANCE: "Maintenance", RESTAURANT: "Restaurant", CONTENT_ADMIN: "Content Admin",
};
