type Role = string;

export const ALL_STAFF_ROLES: Role[] = ["MANAGER", "RECEPTION", "HOUSEKEEPING", "MAINTENANCE", "CONTENT_ADMIN", "PLATFORM_ADMIN"];
export const ROLE_LABEL: Record<Role, string> = {
  MANAGER: "Manager", RECEPTION: "Reception", HOUSEKEEPING: "Housekeeping",
  MAINTENANCE: "Maintenance", CONTENT_ADMIN: "Content Admin", PLATFORM_ADMIN: "Platform Admin",
};
