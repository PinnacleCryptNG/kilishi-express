import type { ReactNode, SVGProps } from "react";

/**
 * The Kilishi Express icon set. Solid cut-paper shapes that lean forward like
 * the lettering of the logo. The second layer is the same ink at 45%, so one
 * text colour styles the whole icon on any background.
 */
type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, upright = false, ...props }: IconProps & { upright?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" fillRule="evenodd" aria-hidden="true" {...props}>
      {upright ? children : <g transform="translate(1.05) skewX(-5)">{children}</g>}
    </svg>
  );
}

function shape(back: ReactNode, front: ReactNode, upright = false) {
  return function KilishiIcon(props: IconProps) {
    return (
      <Icon upright={upright} {...props}>
        {back ? <g opacity="0.45">{back}</g> : null}
        {front}
      </Icon>
    );
  };
}

const flame = "c.3 1.8 3 2.7 3 5.4a3.2 3.2 0 0 1-6.4 0c0-1.6 1-2.3 1.6-3.4.5.4.8.9.9 1.4.7-.9 1-2.100.9-3.400z";
/** A round paper seal with a cut edge. */
const seal = `M${Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const radius = i % 2 ? 9 : 10.4;
  return `${(12 + Math.cos(angle) * radius).toFixed(2)} ${(12 + Math.sin(angle) * radius).toFixed(2)}`;
}).join("L")}z`;

/* Places in the dashboard */
export const OrdersIcon = shape(
  null,
  <path d="M4.500 2.200h15v18.300l-2.500-1.900-2.500 2.900-2.500-2.900-2.500 2.900-2.500-2.900-2.500 1.900zM7.800 6h8.400v2.300H7.800zM7.800 10.600h5.400v2.300H7.800z" />,
);
export const PouchIcon = shape(
  <path d="M5.200 5.900V3.200l1.900-1.100 2 1.300 2.200-1.400 2.100 1.200 2.100-1.200 1.700 1.100 1.600-.7v3.500z" />,
  <path d={`M5 7.200h14l1 12.500a2 2 0 0 1-2 2.200H6a2 2 0 0 1-2-2.200zM12.300 10.100${flame}`} />,
);
export const SalesIcon = shape(
  <path d="M2.600 14.800 4.200 13.700l1.700 1 1.500-.8v7.800H2.600z" />,
  <path d="M9.500 9.500 11.200 8.300l1.700 1.100 1.500-.8v13.100H9.500zM16.400 4 18 2.600l1.800 1.200 1.500-.9v18.800h-4.900z" />,
);
export const PeopleIcon = shape(
  <path d="M14.700 7.700 15.100 4.400h4.700l.4 3.300zM14.800 8.900h5.500v1.400a2.750 2.750 0 0 1-5.500 0zM15.800 14.100c3.900-.6 6.600 2 6.600 6.400h-4.200c-.1-2.700-.9-4.900-2.400-6.400z" />,
  <path d="M5.300 6.700 5.800 2.600h6.400l.5 4.100zM5.400 8h7.200v1.900a3.600 3.600 0 0 1-7.200 0zM1.600 21.500c0-4.600 2.900-7.100 7.400-7.100s7.400 2.500 7.400 7.100z" />,
);
export const PersonIcon = shape(
  null,
  <path d="M7.800 6.900 8.400 2.300h7.200l.6 4.600zM7.900 8.300h8.200v2.100a4.100 4.100 0 0 1-8.200 0zM3.500 21.700c0-4.700 3.300-6.500 8.500-6.500s8.500 1.800 8.500 6.500z" />,
);
export const AddPersonIcon = shape(
  <path d="M17.200 8.200h2.700v3h3v2.700h-3v3h-2.700v-3h-3v-2.700h3z" />,
  <path d="M5.300 6.900 5.900 2.600h6.600l.5 4.300zM5.400 8.200h7.500v1.900a3.750 3.750 0 0 1-7.500 0zM1.600 21.500c0-4.600 2.900-6.900 7.500-6.900s7.500 2.300 7.500 6.900z" />,
);

/* An order's journey */
export const PackIcon = shape(
  <path d="M3.400 9 1.600 5.200 7.800 2.700 11 9zM20.600 9l1.800-3.800-6.200-2.500L13 9z" />,
  <path d="M3 10.300h18v10a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 20.300zM9.700 13.200h4.600v2.300H9.700z" />,
);
export const ShopIcon = shape(
  <path d="M3.900 12.700c1.300.1 2.300-.3 3.100-1 1.400 1.300 3.600 1.300 5 0 1.400 1.300 3.600 1.300 5 0 .8.7 1.800 1.100 3.100 1v9h-5.400v-5.500H9.300v5.500H3.900z" />,
  <path d="M3.500 2.700h17l1.700 5.900c0 1.500-1.200 2.600-2.600 2.600S17 10.100 17 8.600c0 1.500-1.100 2.600-2.500 2.600S12 10.100 12 8.600c0 1.500-1.100 2.600-2.500 2.600S7 10.100 7 8.600c0 1.500-1.200 2.600-2.600 2.600S1.800 10.100 1.800 8.600z" />,
);
export const BikeIcon = shape(
  <path d="M1.800 4.300h7.600v6.900H1.800z" />,
  <path d="M5.300 14.300a3.700 3.700 0 1 1 0 7.400 3.700 3.700 0 0 1 0-7.400zm0 2.500a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zM18.700 14.300a3.700 3.700 0 1 1 0 7.400 3.700 3.700 0 0 1 0-7.400zm0 2.500a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zM13 3.200h4.200l3.100 10.500a5.200 5.200 0 0 0-2.500.300L15.200 5.900H13zM1.800 12.400h9.800v2.500l2.300 1.700h1a5.300 5.300 0 0 0-.7 2.700h-3.700a5.300 5.300 0 0 0-8.700-4.800z" />,
);
export const sealPath = `${seal}M6.900 12.300l2-1.900 2 2.100 4.500-5 2 1.800-6.400 7.200z`;
export const SealIcon = shape(null, <path d={sealPath} />, true);
export const CancelledIcon = shape(
  null,
  <path d={`${seal}M8.900 7.300 12 10.400l3.100-3.100 1.600 1.600L13.600 12l3.100 3.100-1.600 1.600L12 13.600l-3.100 3.100-1.600-1.600L10.400 12 7.300 8.900z`} />,
  true,
);
export const BankIcon = shape(
  <path d="M4 11.300h3.100v5.900H4zM10.400 11.300h3.100v5.900h-3.100zM16.800 11.300h3.100v5.900h-3.100z" />,
  <path d="M12 2 1.800 7.600V10h20.400V7.600zM12 4.900a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM1.800 18.500h20.400v3.200H1.800z" />,
);
export const CashIcon = shape(
  <path d="M4.600 3h18v11.600h-1.900V7.300H4.600z" />,
  <path d="M1.500 8.600h17.900v11.900H1.500zM7.300 11v1.700H6v1.200h1.300v.9H6V16h1.300v2h1.600v-2h1.300l1.100 2h1.500v-2H14v-1.200h-1.200v-.9H14v-1.200h-1.200V11h-1.600v1.700H9.900L8.800 11z" />,
);

/* Things to do */
export const BagIcon = shape(
  <path d="M7.300 7V6.200a4.700 4.700 0 0 1 9.400 0V7h-2.500v-.8a2.200 2.200 0 0 0-4.400 0V7z" />,
  <path d={`M3.900 8.200h16.200l1 11.600a2 2 0 0 1-2 2.100H4.900a2 2 0 0 1-2-2.100zM12.300 10.600${flame}`} />,
);
export const MenuIcon = shape(
  null,
  <path d="M2.500 4.700c3.200-1 6.300.8 9.500.2s6.300-1 9.500-.2v3c-3.200-.8-6.300 0-9.500.3s-6.300-1.200-9.500-.3zM2.500 10.700c2.600-.8 5.200.6 7.800.2s5.200-.8 7.700-.2v3c-2.500-.6-5.100 0-7.700.2s-5.200-1-7.800-.2zM2.500 16.700c3.200-1 6.300.8 9.500.2s6.300-1 9.500-.2v3c-3.200-.8-6.300 0-9.500.3s-6.300-1.200-9.500-.3z" />,
  true,
);
export const SearchIcon = shape(
  null,
  <path d="M10.200 2.300a7.900 7.900 0 1 1 0 15.800 7.900 7.900 0 0 1 0-15.800zm0 3a4.900 4.900 0 1 0 0 9.800 4.900 4.900 0 0 0 0-9.800zM16.700 14.400l5.500 5.200-2.500 2.600-5.300-5.500z" />,
  true,
);
export const CloseIcon = shape(null, <path d="M4.200 6.500 6.600 4 12 9.500 17.500 3.800 20 6.300 14.500 12l5.300 5.500-2.400 2.500L12 14.500 6.500 20.200 4 17.700 9.500 12z" />, true);
export const PlusIcon = shape(null, <path d="M10.300 3.600 13.600 3.300l.1 7 7-.1.1 3.300-7 .2-.1 6.900-3.300.2-.1-7-7 .1-.1-3.300 7-.1z" />, true);
export const MinusIcon = shape(null, <path d="M3.300 10.500 20.700 10.200l.1 3.300-17.500.3z" />, true);
export const CheckIcon = shape(null, <path d="M2.900 12.700l2.700-2.600 4.100 4.300 8.700-9.900 2.800 2.500L9.900 19.600z" />, true);
export const ChevronIcon = shape(null, <path d="M3.700 8.900l2.500-2.400 5.900 5.900 5.700-6 2.500 2.300-8.200 8.700z" />, true);
export const BackIcon = shape(null, <path d="M11.300 3.600 2.700 12l8.600 8.500 2.200-2.300-4.500-4.600 12.300.2v-3.500L9 10.400l4.600-4.500z" />, true);
export const BinIcon = shape(
  <path d="M3.300 4.900h5.300l.8-2.200h5.200l.8 2.200h5.300v2.700H3.300z" />,
  <path d="M4.900 9h14.200l-1 11.200a1.800 1.800 0 0 1-1.800 1.600H7.700a1.800 1.800 0 0 1-1.800-1.600zM8.800 11.700h2.100v7H8.800zM13.100 11.700h2.100v7h-2.100z" />,
);
export const ShareIcon = shape(
  <path d="M2.800 9.600h4.900v2.900H5.600v6.300h12.700v-2.500h2.800v5.400H2.800z" />,
  <path d="M14.300 2.300 22 8.900l-7.700 6.600v-4.100c-2.900.1-4.700 1.200-5.900 4.200-.5-5.600 2-9 5.900-9.300z" />,
);
export const DownloadIcon = shape(
  <path d="M2.700 15.200h3v3.300h12.600v-3.300h3v6.300H2.700z" />,
  <path d="M10.300 2.300h3.400v8.400l3-2.900 2.200 2.300L12 16.800 5.100 10.100l2.200-2.300 3 2.900z" />,
  true,
);
export const CameraIcon = shape(
  <path d="M12 10.800a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z" />,
  <path d="M8.300 3.700h7.400l1.500 2.600h3.600a1.400 1.400 0 0 1 1.400 1.400v11.200a1.400 1.400 0 0 1-1.400 1.400H3.200a1.400 1.400 0 0 1-1.400-1.400V7.700a1.400 1.400 0 0 1 1.400-1.400h3.600zM12 8.700a4.400 4.400 0 1 0 0 8.800 4.400 4.400 0 0 0 0-8.800z" />,
);
export const ReviewIcon = shape(
  null,
  <path d="M2.300 3h19.400v13.800h-9.200L7 21.600v-4.800H2.300zM6.300 6.800h11.400v2.300H6.300zM6.300 10.900h7.600v2.300H6.300z" />,
);
export const KeyIcon = shape(
  null,
  <path d="M7.300 6.300a5.700 5.700 0 1 1 0 11.400 5.700 5.700 0 0 1 0-11.400zm-.6 3.900a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM12.900 10.400h9.700v6.100h-3v-2.800h-1.800v2.800h-3v-2.800h-1.900z" />,
);
export const CopyIcon = shape(<path d="M2.800 2.800h12.400V7H8.300v8.700H2.800z" />, <path d="M9.700 8.400h11.500v12.900H9.700z" />);
export const SignOutIcon = shape(
  <path d="M2.700 2.700h10v5.500h-2.900v7.600h2.900v5.500h-10z" />,
  <path d="M11.200 10.300h5.300l-2.400-2.500 2.200-2.200 6.200 6.400-6.200 6.400-2.200-2.200 2.400-2.500h-5.300z" />,
  true,
);
export const FlameIcon = shape(
  null,
  <path d="M12.700 1.800c.6 4.300 6.500 6.500 6.500 12.700a7.200 7.200 0 0 1-14.400 0c0-3.700 2.200-5.300 3.500-7.800 1.200.9 1.900 2 2.100 3.300 1.700-2.100 2.500-4.900 2.300-8.200z" />,
);

/* Ways to reach the shop. The three app marks keep their familiar outlines. */
export const PhoneIcon = shape(
  null,
  <path d="M6.300 2.300 10.100 2.700l1.500 5-2.500 2.100c1.100 2.200 2.800 4 5 5.100l2.200-2.500 5 1.500.4 3.800c0 2.200-1.700 4-3.900 4C9.300 21.700 2.600 15 2.300 6.200c0-2.200 1.800-3.900 4-3.900z" />,
  true,
);
export const EmailIcon = shape(
  <path d="M2 4.200h20v2.100l-10 6.200L2 6.300z" />,
  <path d="M2 8.400l10 6.200 10-6.200v11.400H2z" />,
);
export const WhatsAppIcon = shape(
  null,
  <path d="M12 2a10 10 0 0 0-8.600 15L2 22l5.100-1.300A10 10 0 1 0 12 2zM8.500 7.500c.2-.4.500-.5.900-.5h.6c.3 0 .5.200.6.500l.8 2c.1.300.1.500-.1.800l-.6.7c-.2.200-.2.400 0 .6.500.900 1.400 1.700 2.400 2.200.2.100.5.100.6-.1l.8-.8c.2-.2.500-.3.8-.1l1.900.9c.3.200.5.400.5.700v.6c0 .4-.2.800-.5 1-.6.500-1.500.8-2.400.6-2.800-.5-5.400-2.600-6.600-5.200-.6-1.300-.6-2.800.3-3.900z" />,
  true,
);
export const InstagramIcon = shape(
  null,
  <path d="M7.500 2h9A5.500 5.500 0 0 1 22 7.500v9a5.500 5.500 0 0 1-5.500 5.500h-9A5.500 5.500 0 0 1 2 16.500v-9A5.500 5.500 0 0 1 7.500 2zM12 6.800a5.200 5.200 0 1 0 0 10.400 5.200 5.200 0 0 0 0-10.400zm0 2.500a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400zM17.400 5.200a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800z" />,
  true,
);
export const TikTokIcon = shape(
  null,
  <path d="M12.600 2h3.500c.3 2.700 1.900 4.500 4.600 4.800v3.500c-1.700 0-3.200-.5-4.500-1.400v6.400A6.700 6.700 0 1 1 9.500 8.700h.8v3.600a3.200 3.200 0 1 0 2.300 3z" />,
  true,
);
