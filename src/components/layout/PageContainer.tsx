import { ReactNode } from 'react';

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

function PageContainer({ children, className = '' }: PageContainerProps) {
  return (
    <div className={`min-h-screen bg-slate-50 pb-20 ${className}`}>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {children}
      </div>
    </div>
  );
}

export default PageContainer;

