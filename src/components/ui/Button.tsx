import { ReactNode, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: ReactNode;
  fullWidth?: boolean;
}

function Button({ 
  variant = 'primary', 
  children, 
  fullWidth = false,
  className = '',
  disabled,
  ...props 
}: ButtonProps) {
  const baseClasses = 'flex items-center justify-center px-6 py-3 rounded-xl font-semibold transition-all duration-200 no-select active:scale-98';
  
  const variantClasses = {
    primary: 'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed',
    secondary: 'bg-white text-slate-700 border-2 border-slate-200 hover:border-slate-300 active:border-slate-400 disabled:opacity-50',
    ghost: 'text-primary-500 hover:bg-primary-50 active:bg-primary-100 disabled:opacity-50',
  };
  
  const widthClass = fullWidth ? 'w-full' : '';
  
  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${widthClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;

