import React from 'react';

interface SVGProps {
  className?: string;
}

export const WhiteHorseSVG: React.FC<{
  variant?: 'silhouette' | 'luminous' | 'sculptural';
  className?: string;
}> = ({ variant = 'luminous', className = '' }) => {
  const isSculptural = variant === 'sculptural';
  const fill =
    variant === 'silhouette'
      ? 'rgba(255, 253, 249, 0.94)'
      : isSculptural
      ? 'url(#horseSculpturalGrad)'
      : 'url(#horseDawnGrad)';

  return (
    <svg
      viewBox="0 0 420 310"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Silhouette of the beautiful white horse"
    >
      <defs>
        <linearGradient id="horseDawnGrad" x1="75" y1="45" x2="355" y2="270" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#FAF4E8" />
          <stop offset="100%" stopColor="#E4CFAF" />
        </linearGradient>
        <linearGradient id="horseSculpturalGrad" x1="65" y1="42" x2="365" y2="265" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.99" />
          <stop offset="55%" stopColor="#F5EFE6" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#D8BE95" stopOpacity="0.9" />
        </linearGradient>
        <filter id="horseWarmAura" x="-18%" y="-18%" width="136%" height="136%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Soft horizon ground shadow */}
      <ellipse cx="212" cy="272" rx="116" ry="10" fill="rgba(30, 27, 24, 0.13)" />

      {/* Main White Horse Form */}
      <g filter={isSculptural ? 'url(#horseWarmAura)' : undefined}>
        <path
          d="M 308 58
             L 314 42 L 320 56
             L 327 45 L 328 60
             C 340 72, 353 89, 360 105
             C 363 111, 357 118, 349 118
             C 342 118, 335 113, 326 105
             C 319 100, 314 103, 311 112
             C 305 130, 309 149, 312 162
             C 314 171, 307 180, 302 184
             C 315 196, 331 206, 332 213
             C 333 218, 323 233, 311 245
             L 316 252 L 304 252
             C 299 245, 313 224, 316 216
             C 317 212, 302 200, 292 192
             C 289 212, 290 241, 292 263
             L 301 269 L 284 269
             C 281 251, 278 214, 274 191
             C 254 196, 200 197, 165 186
             C 162 206, 165 236, 173 263
             L 182 269 L 165 269
             C 157 244, 151 212, 146 184
             C 141 182, 136 180, 132 178
             C 127 203, 121 236, 122 263
             L 131 269 L 113 269
             C 110 245, 112 206, 114 176
             C 103 163, 98 144, 102 126
             C 88 134, 72 152, 62 184
             C 59 193, 52 196, 51 186
             C 51 163, 68 128, 103 114
             C 116 105, 139 104, 162 111
             C 188 119, 219 116, 240 105
             C 262 93, 282 70, 308 58 Z"
          fill={fill}
          stroke="rgba(200, 138, 54, 0.48)"
          strokeWidth="1.25"
        />

        {/* Wind-Swept Mane Strands */}
        <path
          d="M 304 62 C 282 68, 268 82, 250 96 M 292 71 C 272 79, 257 91, 242 103 M 277 82 C 258 90, 245 100, 232 108"
          stroke="rgba(200, 138, 54, 0.58)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Delicate Tail Wisps */}
        <path
          d="M 96 126 C 78 139, 66 158, 59 180 M 99 135 C 84 148, 74 166, 68 184"
          stroke="rgba(200, 138, 54, 0.36)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Fine Sculptural Contour Lines for Depth -5000px Study */}
        {isSculptural && (
          <g stroke="rgba(200, 138, 54, 0.52)" strokeWidth="1" strokeLinecap="round">
            <path d="M 318 68 C 325 84, 333 95, 344 108" />
            <path d="M 294 128 C 282 148, 278 168, 284 185" />
            <path d="M 164 146 C 148 152, 132 162, 126 175" />
            <path d="M 185 130 C 212 134, 238 130, 260 120" strokeDasharray="3 5" />
            <circle cx="332" cy="79" r="1.8" fill="#C88A36" />
          </g>
        )}
      </g>
    </svg>
  );
};

export const ValleyHillsSVG: React.FC<SVGProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 1440 440"
    preserveAspectRatio="none"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="sierraFarHill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9DA88F" stopOpacity="0.34" />
        <stop offset="100%" stopColor="#F5EFE6" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="orchardMidHill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5C6B54" stopOpacity="0.44" />
        <stop offset="100%" stopColor="#F5EFE6" stopOpacity="0.06" />
      </linearGradient>
      <linearGradient id="valleyNearFloor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3B4536" stopOpacity="0.54" />
        <stop offset="100%" stopColor="#1E1B18" stopOpacity="0.18" />
      </linearGradient>
    </defs>
    {/* Distant Sierra Foothills */}
    <path
      d="M0 245 Q 230 145 490 212 T 990 185 T 1440 225 L 1440 440 L 0 440 Z"
      fill="url(#sierraFarHill)"
    />
    {/* Mid Orchard Slope with gentle olive silhouettes */}
    <path
      d="M0 300 Q 340 228 700 280 T 1440 255 L 1440 440 L 0 440 Z"
      fill="url(#orchardMidHill)"
    />
    {/* Foreground San Joaquin Valley Floor */}
    <path
      d="M0 355 Q 390 315 760 356 T 1440 330 L 1440 440 L 0 440 Z"
      fill="url(#valleyNearFloor)"
    />
  </svg>
);

export const MistVeilsSVG: React.FC<SVGProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 1440 500"
    preserveAspectRatio="none"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="mistRibbonA" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#F5EFE6" stopOpacity="0" />
        <stop offset="32%" stopColor="#FFFBF4" stopOpacity="0.62" />
        <stop offset="68%" stopColor="#F5EFE6" stopOpacity="0.48" />
        <stop offset="100%" stopColor="#F5EFE6" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="mistRibbonB" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#EBDCC3" stopOpacity="0" />
        <stop offset="50%" stopColor="#FFF8EB" stopOpacity="0.44" />
        <stop offset="100%" stopColor="#EBDCC3" stopOpacity="0" />
      </linearGradient>
    </defs>
    <path
      d="M0 190 Q 360 110 720 175 T 1440 155 L 1440 285 Q 1080 320 720 265 T 0 300 Z"
      fill="url(#mistRibbonA)"
    />
    <path
      d="M0 315 Q 420 265 820 335 T 1440 295 L 1440 420 L 0 420 Z"
      fill="url(#mistRibbonB)"
    />
  </svg>
);

export const WindowFrameSVG: React.FC<SVGProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 680 540"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Left Open Wooden Louvered Shutter */}
    <g opacity="0.94">
      <polygon
        points="42,70 164,46 164,484 42,460"
        fill="#2A211B"
        stroke="#C88A36"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      {[106, 158, 210, 262, 314, 366, 418].map((y, idx) => (
        <line
          key={idx}
          x1="64"
          y1={y}
          x2="144"
          y2={y - 8 + idx * 1.6}
          stroke="#49392E"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      ))}
    </g>

    {/* Right Open Wooden Louvered Shutter */}
    <g opacity="0.94">
      <polygon
        points="638,70 516,46 516,484 638,460"
        fill="#2A211B"
        stroke="#C88A36"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      {[106, 158, 210, 262, 314, 366, 418].map((y, idx) => (
        <line
          key={idx}
          x1="616"
          y1={y}
          x2="536"
          y2={y - 8 + idx * 1.6}
          stroke="#49392E"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      ))}
    </g>

    {/* Outer Casing with Clear Open Portal for Camera Fly-Through */}
    <path
      d="M 164 46 H 516 V 484 H 164 Z M 192 74 V 456 H 488 V 74 Z"
      fill="#1E1B18"
      fillRule="evenodd"
    />
    <rect
      x="192"
      y="74"
      width="296"
      height="382"
      stroke="#C88A36"
      strokeOpacity="0.48"
      strokeWidth="2"
    />
    {/* Upper Transom Mullion (keeps center portal wide open) */}
    <line x1="192" y1="138" x2="488" y2="138" stroke="#2D241E" strokeWidth="6" strokeOpacity="0.85" />
    <line x1="340" y1="74" x2="340" y2="138" stroke="#2D241E" strokeWidth="5" strokeOpacity="0.8" />
    {/* Weathered Wooden Sill */}
    <rect
      x="146"
      y="478"
      width="388"
      height="20"
      rx="2"
      fill="#352921"
      stroke="#C88A36"
      strokeOpacity="0.32"
    />
  </svg>
);

export const VineyardTrailSVG: React.FC<SVGProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 1100 640"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="goldenBridlePath" x1="550" y1="630" x2="550" y2="170" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C88A36" stopOpacity="0.96" />
        <stop offset="55%" stopColor="#E4B364" stopOpacity="0.65" />
        <stop offset="100%" stopColor="#F5EFE6" stopOpacity="0.06" />
      </linearGradient>
    </defs>

    {/* Left Vineyard Trellis Posts & Receding Wires */}
    <g stroke="#5C6B54" strokeOpacity="0.58">
      <line x1="78" y1="600" x2="78" y2="205" strokeWidth="8" />
      <line x1="205" y1="530" x2="205" y2="232" strokeWidth="5.5" />
      <line x1="312" y1="468" x2="312" y2="255" strokeWidth="4" />
      <line x1="398" y1="416" x2="398" y2="272" strokeWidth="2.8" />
      <line x1="462" y1="376" x2="462" y2="284" strokeWidth="1.8" />
      {/* Receding Trellis Wires */}
      <line x1="24" y1="255" x2="502" y2="294" strokeWidth="1.5" strokeOpacity="0.46" />
      <line x1="24" y1="342" x2="502" y2="309" strokeWidth="1.5" strokeOpacity="0.42" />
      <line x1="24" y1="432" x2="502" y2="324" strokeWidth="1.5" strokeOpacity="0.34" />
      {/* Organic Vine Foliage Silhouettes */}
      <path
        d="M 55 245 Q 115 215 170 250 T 290 264 T 405 282"
        stroke="#5C6B54"
        strokeWidth="3"
        strokeOpacity="0.38"
        strokeLinecap="round"
      />
    </g>

    {/* Right Vineyard Trellis Posts & Receding Wires */}
    <g stroke="#5C6B54" strokeOpacity="0.58">
      <line x1="1022" y1="600" x2="1022" y2="205" strokeWidth="8" />
      <line x1="895" y1="530" x2="895" y2="232" strokeWidth="5.5" />
      <line x1="788" y1="468" x2="788" y2="255" strokeWidth="4" />
      <line x1="702" y1="416" x2="702" y2="272" strokeWidth="2.8" />
      <line x1="638" y1="376" x2="638" y2="284" strokeWidth="1.8" />
      {/* Receding Trellis Wires */}
      <line x1="1076" y1="255" x2="598" y2="294" strokeWidth="1.5" strokeOpacity="0.46" />
      <line x1="1076" y1="342" x2="598" y2="309" strokeWidth="1.5" strokeOpacity="0.42" />
      <line x1="1076" y1="432" x2="598" y2="324" strokeWidth="1.5" strokeOpacity="0.34" />
      <path
        d="M 1045 245 Q 985 215 930 250 T 810 264 T 695 282"
        stroke="#5C6B54"
        strokeWidth="3"
        strokeOpacity="0.38"
        strokeLinecap="round"
      />
    </g>

    {/* Continuous Golden Bridle / Dirt Trail Line Converging Along Z */}
    <path
      d="M 465 630 Q 528 430 547 265"
      stroke="url(#goldenBridlePath)"
      strokeWidth="3"
      strokeDasharray="10 8"
    />
    <path
      d="M 635 630 Q 572 430 553 265"
      stroke="url(#goldenBridlePath)"
      strokeWidth="3"
      strokeDasharray="10 8"
    />
    <path
      d="M 550 630 C 528 490, 574 375, 550 225"
      stroke="#C88A36"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeOpacity="0.88"
    />
  </svg>
);

export const BarnRaftersSVG: React.FC<SVGProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 1280 780"
    preserveAspectRatio="none"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Heavy Weathered Barn Timbers Framing Viewport Edges */}
    <g fill="#0D0F13" stroke="rgba(200, 138, 54, 0.2)" strokeWidth="1.5">
      <rect x="0" y="0" width="98" height="780" />
      <rect x="1182" y="0" width="98" height="780" />
      <polygon points="0,0 640,0 640,76 0,256" />
      <polygon points="1280,0 640,0 640,76 1280,256" />
      <rect x="78" y="142" width="1124" height="32" />
      {/* Angled Knee Braces */}
      <polygon points="98,174 268,174 98,356" />
      <polygon points="1182,174 1012,174 1182,356" />
    </g>

    {/* Subtle Timber Grain & Nail Line Accents */}
    <g stroke="rgba(245, 239, 230, 0.08)" strokeWidth="1">
      <line x1="98" y1="158" x2="1182" y2="158" />
      <line x1="48" y1="0" x2="48" y2="780" />
      <line x1="1232" y1="0" x2="1232" y2="780" />
    </g>

    {/* Pale Twilight Dust Shafts Slanting Across Barn Interior */}
    <polygon points="220,174 328,174 520,780 286,780" fill="rgba(232, 220, 198, 0.045)" />
    <polygon points="920,174 1004,174 880,780 712,780" fill="rgba(232, 220, 198, 0.038)" />
  </svg>
);

export const JohnByroSVG: React.FC<SVGProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 320 430"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Silhouette of Assyrian farmer John Byro on the country road"
  >
    {/* Farmer Silhouette with Wide-Brimmed Hat & Gentle Outstretched Hand */}
    <path
      d="M 142 64
         C 118 66, 98 68, 92 73
         C 106 76, 122 76, 132 76
         C 132 89, 138 100, 148 104
         C 122 115, 108 142, 104 185
         L 96 278
         L 124 282
         L 130 392
         L 152 392
         L 158 292
         L 172 292
         L 178 392
         L 200 392
         L 206 275
         L 222 272
         C 220 220, 215 162, 204 134
         C 218 146, 236 164, 255 169
         C 262 171, 267 164, 261 157
         C 242 138, 224 114, 192 103
         C 199 95, 202 84, 200 75
         C 212 75, 226 73, 234 69
         C 220 65, 204 63, 196 63
         C 194 46, 184 36, 168 36
         C 150 36, 143 47, 142 64 Z"
      fill="#1E1B18"
      stroke="rgba(200, 138, 54, 0.58)"
      strokeWidth="1.5"
    />
    {/* Subtle Rim Light Along Hat & Mustache */}
    <path
      d="M 188 86 C 194 88, 200 88, 205 85"
      stroke="#C88A36"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    {/* Dusty Country Road Horizon Grounding */}
    <path
      d="M 16 394 Q 160 387 304 396"
      stroke="rgba(200, 138, 54, 0.48)"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

export const DawnBarnDoorSVG: React.FC<SVGProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 540 340"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Subtle Open Barn Portal Archway Framing the Returned Horse */}
    <path
      d="M 70 330 V 110 L 270 24 L 470 110 V 330"
      stroke="#C88A36"
      strokeOpacity="0.34"
      strokeWidth="1.5"
    />
    <path
      d="M 110 330 V 130 H 430 V 330"
      stroke="#5C6B54"
      strokeOpacity="0.28"
      strokeWidth="1.5"
      strokeDasharray="6 6"
    />
    {/* Sunburst Rays Behind Open Barn Door */}
    <line x1="270" y1="68" x2="270" y2="18" stroke="#C88A36" strokeOpacity="0.4" strokeWidth="1.2" />
    <line x1="210" y1="86" x2="184" y2="46" stroke="#C88A36" strokeOpacity="0.3" strokeWidth="1.2" />
    <line x1="330" y1="86" x2="356" y2="46" stroke="#C88A36" strokeOpacity="0.3" strokeWidth="1.2" />
  </svg>
);
