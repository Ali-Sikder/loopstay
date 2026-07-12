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

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M4 10.5l4 4L16 6" />
    </IconBase>
  );
}

export function WifiIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M3 8.5a10 10 0 0 1 14 0" />
      <path d="M5.5 11.5a6.5 6.5 0 0 1 9 0" />
      <path d="M8 14.2a3 3 0 0 1 4 0" />
      <circle cx="10" cy="16.5" r="0.6" fill="currentColor" />
    </IconBase>
  );
}

export function SparklesIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M10 3l1.6 3.9L15.5 8.5l-3.9 1.6L10 14l-1.6-3.9L4.5 8.5l3.9-1.6L10 3z" />
      <path d="M15.5 13.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z" />
    </IconBase>
  );
}

export function WrenchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M13.5 3.2a4.2 4.2 0 0 0-5.6 5.2L3.4 12.9a1.8 1.8 0 0 0 2.6 2.6l4.5-4.5a4.2 4.2 0 0 0 5.2-5.6l-2.4 2.4-2.3-.6-.6-2.3 3.1-1.7z" />
    </IconBase>
  );
}

export function BellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M10 3a4.5 4.5 0 0 0-4.5 4.5c0 4-1.7 5.3-1.7 5.3h12.4s-1.7-1.3-1.7-5.3A4.5 4.5 0 0 0 10 3z" />
      <path d="M8.5 15.8a1.7 1.7 0 0 0 3 0" />
    </IconBase>
  );
}

export function ConciergeBellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M3 14.5h14" />
      <path d="M4.5 14.5a5.5 5.5 0 0 1 11 0" />
      <path d="M10 9V7.5M8.7 7.5h2.6" />
    </IconBase>
  );
}

export function MapPinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M10 17.5s-5.5-4.7-5.5-9a5.5 5.5 0 0 1 11 0c0 4.3-5.5 9-5.5 9z" />
      <circle cx="10" cy="8.5" r="2" />
    </IconBase>
  );
}

export function CoffeeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M4 8h9v4.5a3.5 3.5 0 0 1-3.5 3.5h-2A3.5 3.5 0 0 1 4 12.5V8z" />
      <path d="M13 9h1.5a2 2 0 0 1 0 4H13" />
      <path d="M6.5 3.5v2M9.5 3.5v2" />
    </IconBase>
  );
}

export function MessageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M3.5 5.5A1.5 1.5 0 0 1 5 4h10a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 15 14H8l-3.5 3v-3H5a1.5 1.5 0 0 1-1.5-1.5v-7z" />
    </IconBase>
  );
}

export function ClockIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6.5V10l2.5 1.5" />
    </IconBase>
  );
}

export function ChevronRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M7.5 5l5 5-5 5" />
    </IconBase>
  );
}

export function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M3.5 10h13M11.5 5l5 5-5 5" />
    </IconBase>
  );
}

export function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M3.5 9.5 10 3.5l6.5 6v6.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V9.5z" />
      <path d="M8 17v-4.5h4V17" />
    </IconBase>
  );
}

export function DoorOpenIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d="M3.5 17h13" />
      <path d="M6 17V4.5A1.5 1.5 0 0 1 7.5 3h5A1.5 1.5 0 0 1 14 4.5V17" />
      <circle cx="11.5" cy="10.5" r="0.6" fill="currentColor" />
    </IconBase>
  );
}
