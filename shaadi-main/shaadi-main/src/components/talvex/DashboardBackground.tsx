/**
 * Fixed full-screen ambient background — a light gray canvas with one large,
 * heavily blurred yellow blob diffusing warmth across the lower portion.
 * Talvex-style ambience, tuned to ShadiVyaha's celebratory gold.
 */
export default function DashboardBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <svg
        className="h-full w-full"
        viewBox="0 0 1280 832"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter
            id="sv-yellow-glow"
            x="-727"
            y="-383"
            width="2603"
            height="1976.5"
            colorInterpolation="sRGB"
          >
            <feFlood floodOpacity="0" result="bg" />
            <feBlend in="SourceGraphic" in2="bg" mode="normal" result="shape" />
            <feGaussianBlur in="shape" stdDeviation="250" />
          </filter>
        </defs>
        <rect width="1280" height="832" fill="#E3E5E6" />
        <path
          d="M904 404C942.8 189.6 1234.83 123.333 1376 117V1093.5H-227V792.5C-161.5 706.167 0.5 556.6 124.5 649C248.5 741.4 473.833 727.5 571 709C665.833 696.667 865.2 618.4 904 404Z"
          fill="#FFD85F"
          filter="url(#sv-yellow-glow)"
        />
      </svg>
    </div>
  )
}
