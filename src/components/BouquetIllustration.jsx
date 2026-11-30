export default function BouquetIllustration({
  petalColor = '#E15B7E',
  accentColor = '#F4A6B8',
  wrapColor = '#E9F2EE',
  size = 110,
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Wrap Cone */}
      <path
        d="M32 54L60 108L88 54C78 48 42 48 32 54Z"
        fill={wrapColor}
        stroke="#155F49"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M44 58L60 108L76 58"
        stroke="#155F49"
        strokeWidth="1.5"
        strokeOpacity="0.35"
      />
      {/* Ribbon */}
      <path
        d="M51 82C56 85 64 85 69 82"
        stroke="#F8C914"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Leaves */}
      <ellipse cx="42" cy="46" rx="10" ry="6" transform="rotate(-25 42 46)" fill="#6EC9AC" />
      <ellipse cx="78" cy="46" rx="10" ry="6" transform="rotate(25 78 46)" fill="#6EC9AC" />
      <ellipse cx="60" cy="36" rx="8" ry="12" fill="#155F49" fillOpacity="0.8" />

      {/* Center Flower */}
      <circle cx="60" cy="42" r="11" fill={petalColor} />
      <circle cx="52" cy="48" r="9" fill={accentColor} />
      <circle cx="68" cy="48" r="9" fill={accentColor} />
      <circle cx="60" cy="52" r="9" fill={petalColor} />
      <circle cx="60" cy="46" r="4.5" fill="#F8C914" />

      {/* Side Buds */}
      <circle cx="44" cy="53" r="6" fill={petalColor} fillOpacity="0.9" />
      <circle cx="76" cy="53" r="6" fill={petalColor} fillOpacity="0.9" />
      <circle cx="44" cy="53" r="2.2" fill="#FFFDF5" />
      <circle cx="76" cy="53" r="2.2" fill="#FFFDF5" />
    </svg>
  );
}
