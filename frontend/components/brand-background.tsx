export function ShieldPattern() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-[0.03]">
      <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="shield-pattern" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
            {/* Shield icon */}
            <path
              d="M100 20 L130 35 L130 80 Q130 110 100 130 Q70 110 70 80 L70 35 Z"
              fill="currentColor"
              className="text-blue-600"
            />
            {/* Road stripes */}
            <rect x="90" y="150" width="4" height="20" fill="currentColor" className="text-indigo-600" />
            <rect x="96" y="155" width="8" height="10" fill="currentColor" className="text-indigo-600" />
            <rect x="106" y="150" width="4" height="20" fill="currentColor" className="text-indigo-600" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" fill="url(#shield-pattern)" />
      </svg>
    </div>
  );
}

export function RoadPattern() {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-24 overflow-hidden pointer-events-none opacity-10">
      <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="road-pattern" x="0" y="0" width="120" height="24" patternUnits="userSpaceOnUse">
            <rect x="0" y="10" width="80" height="4" fill="currentColor" className="text-slate-400" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" fill="url(#road-pattern)" />
      </svg>
    </div>
  );
}

export function TruckIcon({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M1 6h14v9H1V6z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15 8h3.5L23 12v3h-8V8z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="5.5"
        cy="18.5"
        r="2.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle
        cx="18.5"
        cy="18.5"
        r="2.5"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}
