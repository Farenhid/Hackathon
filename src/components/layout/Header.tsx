import { ReactNode } from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  gradient?: boolean;
}

function Header({ title, subtitle, children, gradient = false }: HeaderProps) {
  return (
    <header
      className={`pt-6 pb-4 px-4 ${
        gradient
          ? 'bg-gradient-to-br from-primary-500 to-primary-600 text-white'
          : 'bg-white border-b border-slate-100'
      }`}
    >
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && (
          <p className={`text-sm mt-1 ${gradient ? 'text-primary-50' : 'text-slate-600'}`}>
            {subtitle}
          </p>
        )}
        {children && <div className="mt-4">{children}</div>}
      </div>
    </header>
  );
}

export default Header;

