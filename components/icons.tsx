import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

export const ShieldIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
    <path d="M9 12l2 2 4-4" />
  </svg>
);

export const RadarIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 12l7-4" />
    <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const UploadIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 16V4" />
    <path d="M8 8l4-4 4 4" />
    <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
  </svg>
);

export const PlayIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M7 5l11 7-11 7V5z" />
  </svg>
);

export const BrainIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M9 4a3 3 0 00-3 3 3 3 0 00-1 5.8A3 3 0 007 18a3 3 0 005 1 3 3 0 005-1 3 3 0 002-5.2A3 3 0 0015 4a3 3 0 00-3 1.5A3 3 0 009 4z" />
    <path d="M12 5.5v13" />
  </svg>
);

export const KeyIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <circle cx="8" cy="15" r="4" />
    <path d="M10.8 12.2L20 3" />
    <path d="M16 7l3 3" />
  </svg>
);

export const FlaskIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M9 3h6" />
    <path d="M10 3v6l-5 8a2 2 0 002 3h10a2 2 0 002-3l-5-8V3" />
    <path d="M7.5 14h9" />
  </svg>
);

export const DiffIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 4v6M9 7h6" />
    <path d="M9 17h6" />
    <rect x="3" y="3" width="18" height="18" rx="3" />
  </svg>
);

export const FileIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M14 3v5h5" />
    <path d="M6 3h8l5 5v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2z" />
    <path d="M8 13h8M8 17h5" />
  </svg>
);

export const NoiseIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M3 12h3l2-5 4 14 3-9 2 4h4" />
  </svg>
);

export const RepeatIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 9a5 5 0 015-5h7" />
    <path d="M13 1l3 3-3 3" />
    <path d="M20 15a5 5 0 01-5 5H8" />
    <path d="M11 23l-3-3 3-3" />
  </svg>
);

export const ScaleIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 3v18M5 7h14" />
    <path d="M5 7l-2.5 5a3 3 0 005 0L5 7zM19 7l-2.5 5a3 3 0 005 0L19 7z" />
    <path d="M8 21h8" />
  </svg>
);

export const CheckIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 12l5 5L20 6" />
  </svg>
);

export const ArrowRightIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);

export const SpinnerIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 3a9 9 0 109 9" />
  </svg>
);

export const SparkIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
  </svg>
);

export const MenuIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const CloseIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const DocExportIcon = (p: IconProps) => (
  <svg {...base} {...p}>
    <path d="M14 3v5h5" />
    <path d="M6 3h8l5 5v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2z" />
    <path d="M12 18v-5M9.5 15.5L12 13l2.5 2.5" />
  </svg>
);
