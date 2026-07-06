type GuideCategory = string;

export const GUIDE_CATEGORIES: GuideCategory[] = [
  "HOTEL_INFO", "FACILITIES", "POLICIES", "TRANSPORT", "LOCAL_AREA", "FAQ", "EMERGENCY", "OTHER",
];

export const GUIDE_CATEGORY_LABEL: Record<GuideCategory, string> = {
  HOTEL_INFO: "Hotel info",
  FACILITIES: "Facilities",
  POLICIES: "Policies",
  TRANSPORT: "Transport",
  LOCAL_AREA: "Local area",
  FAQ: "FAQ",
  EMERGENCY: "Emergency",
  OTHER: "Other",
};
