import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function BrandEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <rect width="48" height="48" rx="12" fill="#15803D" />
      <path
        d="M16 13.5h4.2v21H16v-21Zm4.2 9.2 10.4-9.2H36L24.8 24 36.4 34.5h-5.6L20.2 24.8v-2.1Z"
        fill="#fff"
      />
      <ellipse cx="34.2" cy="13.2" rx="2.1" ry="4.2" fill="#DCFCE7" transform="rotate(-28 34.2 13.2)" />
      <ellipse cx="38.2" cy="15.4" rx="1.8" ry="3.6" fill="#DCFCE7" transform="rotate(18 38.2 15.4)" />
      <ellipse cx="36.6" cy="19.2" rx="1.6" ry="3.1" fill="#86EFAC" transform="rotate(48 36.6 19.2)" />
    </svg>
  );
}

export function HalalLeafShieldIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M12 3.2 19.2 6v5.4c0 4.4-2.9 7.5-7.2 9.4-4.3-1.9-7.2-5-7.2-9.4V6L12 3.2Z"
        fill="#DCFCE7"
        stroke="#15803D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 16.4c2.6-1.7 4-3.6 4-5.8-2.2.2-3.6 1.2-4 2.8-.4-1.6-1.8-2.6-4-2.8 0 2.2 1.4 4.1 4 5.8Z"
        fill="#15803D"
      />
    </Svg>
  );
}

export function ExpressClockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.2" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.6" />
      <path d="M12 7.6v4.6l3.1 1.8" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  );
}

export function KadunaStoreIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M4.4 10.2 12 4.6l7.6 5.6v9.2H4.4v-9.2Z"
        fill="#DCFCE7"
        stroke="#15803D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9.2 19.4v-5.2h5.6v5.2" stroke="#15803D" strokeWidth="1.6" />
    </Svg>
  );
}

export function WorldwideGlobeIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.2" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.6" />
      <path
        d="M4.2 12h15.6M12 3.8c2.2 2.4 3.3 5.1 3.3 8.2S14.2 17.8 12 20.2C9.8 17.8 8.7 15.1 8.7 12S9.8 6.2 12 3.8Z"
        stroke="#15803D"
        strokeWidth="1.5"
      />
    </Svg>
  );
}

export function BeefPackIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="4.2" width="14" height="15.6" rx="2.2" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.6" />
      <path d="M8.2 9.2h7.6M8.2 12.2h7.6M8.2 15.2h4.8" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  );
}

export function BulkCrateIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M4.4 8.2 12 4.6l7.6 3.6v8.8L12 20.6 4.4 17V8.2Z"
        fill="#DCFCE7"
        stroke="#15803D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 4.6v16M4.4 8.2 12 12l7.6-3.8" stroke="#15803D" strokeWidth="1.5" />
    </Svg>
  );
}

export function ResellerBundleIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="4.2" y="7.2" width="10.4" height="12.2" rx="1.8" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.6" />
      <rect x="9.4" y="4.6" width="10.4" height="12.2" rx="1.8" fill="#ECFDF5" stroke="#15803D" strokeWidth="1.6" />
    </Svg>
  );
}

export function MuttonCutIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M7.2 15.8c-1.8-1.8-1.6-4.8.4-6.6 1.6-1.5 4-1.6 5.7-.4l3.8-3.8 2.1 2.1-3.8 3.8c1.2 1.7 1.1 4.1-.4 5.7-1.8 2-4.8 2.2-6.6.4Z"
        fill="#DCFCE7"
        stroke="#15803D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="9.4" cy="14.4" r="1.1" fill="#15803D" />
    </Svg>
  );
}

export function FlossJarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8 4.6h8v2.2H8V4.6Z" fill="#15803D" />
      <rect x="6.2" y="6.8" width="11.6" height="12.6" rx="2.2" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.6" />
      <path d="M8.4 12.4c1.2-.8 2.2.8 3.6 0s2.4.8 3.6 0" stroke="#15803D" strokeWidth="1.5" strokeLinecap="round" />
    </Svg>
  );
}

export function SpiceMortarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M5.2 11.2h13.6c-.4 4.4-3.2 7.4-6.8 7.4s-6.4-3-6.8-7.4Z"
        fill="#DCFCE7"
        stroke="#15803D"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M14.8 5.2 11 11.2" stroke="#15803D" strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M12 3.6c.4 2.6-.8 3.8-1.8 5.1C9 10.2 8.2 11.4 8.2 13.2A3.8 3.8 0 0 0 12 17a3.8 3.8 0 0 0 3.8-3.8c0-2.4-1.6-3.7-2.4-5.2-.5 1.4-1.4 2.1-1.4 2.1S13.4 7.4 12 3.6Z"
        fill="currentColor"
      />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M5.2 12.4 9.6 16.6 18.8 7.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="4.1" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="17.1" cy="6.9" r="1.05" fill="currentColor" />
    </Svg>
  );
}

export function TikTokIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M14.2 4.2c.4 2.4 1.8 4 4.2 4.4v2.7c-1.5 0-2.9-.5-4.1-1.3v5.7A5.5 5.5 0 1 1 8.6 10v2.8a2.7 2.7 0 1 0 2.8 2.7V4.2h2.8Z"
        fill="currentColor"
      />
    </Svg>
  );
}

export function WhatsAppIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M12 3.6A8.3 8.3 0 0 0 5.1 16.3L4 20.4l4.2-1.1A8.3 8.3 0 1 0 12 3.6Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.1 8.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2 0 .4-.1.6l-.4.5c-.1.1-.1.3 0 .5.4.7 1.1 1.4 1.9 1.8.2.1.4.1.5 0l.6-.5c.2-.1.4-.2.6-.1l1.6.8c.3.1.4.3.4.5v.5c0 .3-.1.6-.4.8-.5.4-1.2.6-1.9.5-2.3-.4-4.4-2.1-5.4-4.2-.5-1-.5-2.1 0-2.9Z"
        fill="currentColor"
      />
    </Svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M7.2 3.8h2.4l1.2 3.1-1.6 1.1a11.4 11.4 0 0 0 5.8 5.8l1.1-1.6 3.1 1.2v2.4c0 .8-.6 1.5-1.4 1.6A14.6 14.6 0 0 1 4.6 5.2c.1-.8.8-1.4 1.6-1.4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function EmailIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.4" y="5.4" width="17.2" height="13.2" rx="2.2" stroke="currentColor" strokeWidth="1.6" />
      <path d="m4.4 7.2 7.6 5.4 7.6-5.4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </Svg>
  );
}
