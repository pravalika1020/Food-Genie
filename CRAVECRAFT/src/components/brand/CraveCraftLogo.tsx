import React from "react";

export function CraveCraftLogo({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="36"
        height="36"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="40"
          height="40"
          rx="12"
          fill={light ? "#FFFFFF" : "#155EEF"}
        />
        {/* Serving Cloche Dome */}
        <path
          d="M9 25C9 18.9249 13.9249 14 20 14C26.0751 14 31 18.9249 31 25H9Z"
          fill={light ? "#155EEF" : "#FFFFFF"}
        />
        {/* Cloche Knob */}
        <circle
          cx="20"
          cy="11.5"
          r="2"
          fill={light ? "#155EEF" : "#EFF6FF"}
        />
        {/* Plate Base */}
        <rect
          x="7"
          y="27"
          width="26"
          height="3"
          rx="1.5"
          fill={light ? "#3B82F6" : "#93C5FD"}
        />
        {/* Craft Sparkle / AI Accent */}
        <path
          d="M28.5 8.5L29.3 10.7L31.5 11.5L29.3 12.3L28.5 14.5L27.7 12.3L25.5 11.5L27.7 10.7L28.5 8.5Z"
          fill="#16A34A"
        />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`text-xl font-extrabold tracking-tight ${
              light ? "text-white" : "text-[#102A56]"
            }`}
          >
            Crave<span className={light ? "text-blue-200" : "text-[#155EEF]"}>Craft</span>
          </span>
          <span
            className={`text-[10px] font-medium tracking-wide ${
              light ? "text-blue-100" : "text-slate-500"
            }`}
          >
            Good Food • Zero Hassle
          </span>
        </span>
      )}
    </span>
  );
}
