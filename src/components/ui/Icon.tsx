import type { SVGProps } from "react";

// Hand-drawn minimal line icons — no icon package dependency.
function IconBase(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="none"
      stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
      width={18} height={18} {...props}
    />
  );
}

export function DashboardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="11" y="3" width="6" height="6" rx="1" />
      <rect x="3" y="11" width="6" height="6" rx="1" />
      <rect x="11" y="11" width="6" height="6" rx="1" />
    </IconBase>
  );
}

export function BedIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M2 16v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6" />
      <path d="M2 16v1M18 16v1" />
      <path d="M2 12h16" />
      <circle cx="6" cy="9" r="1" />
    </IconBase>
  );
}

export function InboxIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M3 12h4l1.5 3h3L13 12h4" />
      <path d="M3 12 5 4h10l2 8" />
      <path d="M3 12v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" />
    </IconBase>
  );
}

export function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M10 2.5l2.2 4.6 5 .7-3.6 3.6.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.6 5-.7z" />
    </IconBase>
  );
}

export function ShoppingBagIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M4 7h12l-1 10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1L4 7z" />
      <path d="M7 7V5a3 3 0 0 1 6 0v2" />
    </IconBase>
  );
}

export function CheckSquareIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <rect x="3" y="3" width="14" height="14" rx="2" />
      <path d="M6.5 10.5l2.5 2.5 5-5.5" />
    </IconBase>
  );
}

export function ImageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <rect x="3" y="4" width="14" height="12" rx="2" />
      <circle cx="7.5" cy="8.5" r="1.25" />
      <path d="M4 14l4-4 3 3 2-2 4 4" />
    </IconBase>
  );
}

export function BookIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H10v14H5.5A1.5 1.5 0 0 0 4 18.5v-14z" />
      <path d="M16 4.5A1.5 1.5 0 0 0 14.5 3H10v14h4.5a1.5 1.5 0 0 1 1.5 1.5v-14z" />
    </IconBase>
  );
}

export function UtensilsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M5 2.5v6a1.5 1.5 0 0 0 3 0v-6M6.5 2.5v15M12.5 2.5c1.5 0 2.5 2 2.5 4.5S14 11 12.5 11M12.5 2.5v15" />
    </IconBase>
  );
}

export function LifeBuoyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <circle cx="10" cy="10" r="7" />
      <circle cx="10" cy="10" r="3" />
      <path d="M4.9 4.9l3.2 3.2M15.1 4.9l-3.2 3.2M4.9 15.1l3.2-3.2M15.1 15.1l-3.2-3.2" />
    </IconBase>
  );
}

export function BuildingIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <rect x="4" y="2.5" width="9" height="15" rx="1" />
      <path d="M7 6h.01M10 6h.01M7 9h.01M10 9h.01M7 12h.01M10 12h.01" />
      <path d="M13 8h2a1 1 0 0 1 1 1v8" />
    </IconBase>
  );
}

export function MenuIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M3 5h14M3 10h14M3 15h14" />
    </IconBase>
  );
}

export function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M5 5l10 10M15 5L5 15" />
    </IconBase>
  );
}
