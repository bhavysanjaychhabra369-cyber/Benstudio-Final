import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ variant = 'primary', children, className, ...props }) => {
  const baseClasses = 'px-6 py-3 rounded-lg font-semibold text-base transition-all duration-300 transform focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-95';
  
  const variantClasses = {
    primary: 'bg-gray-900 text-white hover:bg-gray-700 focus:ring-gray-900 focus:ring-offset-white dark:bg-white dark:text-black dark:hover:bg-gray-200 dark:focus:ring-white dark:focus:ring-offset-black hover:shadow-md hover:shadow-gray-900/20 dark:hover:shadow-white/20 shadow-lg',
    secondary: 'border border-gray-300 bg-transparent text-gray-700 hover:bg-gray-100 hover:border-gray-400 focus:ring-gray-500 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-900/50 dark:hover:border-gray-600',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-200/80 dark:text-gray-400 dark:hover:bg-gray-800/80 shadow-none focus:ring-indigo-500'
  };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${className || ''}`} {...props}>
      {children}
    </button>
  );
};

export default Button;