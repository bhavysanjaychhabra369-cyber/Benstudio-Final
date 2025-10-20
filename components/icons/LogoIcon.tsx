import React from 'react';

interface LogoIconProps {
  hideText?: boolean;
}

const LogoIcon: React.FC<LogoIconProps> = ({ hideText = false }) => {
  return (
    <div className="flex items-center space-x-3 cursor-pointer">
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-gray-900 dark:text-white"
      >
        <path
          d="M12 2L2 7L12 12L22 7L12 2Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 17L12 22L22 17"
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M2 12L12 17L22 12"
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!hideText && <span className="text-xl font-semibold tracking-wider text-gray-900 dark:text-white whitespace-nowrap">BENT STUDIO</span>}
    </div>
  );
};

export default LogoIcon;
