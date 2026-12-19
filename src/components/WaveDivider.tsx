import React from 'react';

interface WaveDividerProps {
  fill: string;
  flip?: boolean;
  className?: string;
}

export function WaveDivider({ fill, flip = false, className = '' }: WaveDividerProps) {
  return (
    <div
      className={`w-full overflow-hidden leading-none pointer-events-none select-none ${
        flip ? 'rotate-180' : ''
      } ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 84"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-10 sm:h-14 md:h-20 block"
        preserveAspectRatio="none"
      >
        <path
          d="M0 44C120 76 260 8 420 26C580 44 720 82 900 54C1080 26 1260 6 1440 38V84H0V44Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
