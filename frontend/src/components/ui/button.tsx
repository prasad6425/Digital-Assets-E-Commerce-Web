import React, { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline' | 'white' | 'whiteOutline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg shadow-sm active:scale-[0.98]';
  
  const variants = {
    primary: 'bg-[#0066FF] text-white hover:bg-[#0052CC] active:bg-[#0047B3] focus:ring-[#0066FF]',
    secondary: 'bg-[#F8F9FA] text-[#1A1A1A] border border-[#E9ECEF] hover:bg-[#E9ECEF] active:bg-[#DDE2E5] focus:ring-[#0066FF]',
    outline: 'bg-transparent text-[#0066FF] border-2 border-[#0066FF] hover:bg-[#0066FF] hover:text-white active:bg-[#0052CC] active:border-[#0052CC] focus:ring-[#0066FF]',
    danger: 'bg-[#FF3B30] text-white hover:bg-[#D92C23] active:bg-[#B3241C] focus:ring-[#FF3B30]',
    ghost: 'bg-transparent text-[#1A1A1A] hover:bg-[#F8F9FA] active:bg-[#E9ECEF] shadow-none focus:ring-[#0066FF]',
    white: 'bg-white text-[#0066FF] hover:bg-gray-50 active:bg-gray-100 focus:ring-white focus:ring-offset-[#0066FF]',
    whiteOutline: 'bg-transparent text-white border-2 border-white hover:bg-white hover:text-[#0066FF] active:bg-gray-50 focus:ring-white focus:ring-offset-[#0066FF]',
  };
  
  const sizes = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 py-2 text-sm',
    lg: 'h-12 px-8 text-base'
  };

  const widthClass = fullWidth ? 'w-full' : '';

  const classes = `${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`;

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
};
