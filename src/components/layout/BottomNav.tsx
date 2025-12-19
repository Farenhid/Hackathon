import { LayoutDashboard, Briefcase, GraduationCap, User } from 'lucide-react';
import type { Tab } from '../../App';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const navItems = [
    { id: 'dashboard' as Tab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'businesses' as Tab, label: 'Businesses', icon: Briefcase },
    { id: 'skills' as Tab, label: 'Skills', icon: GraduationCap },
    { id: 'profile' as Tab, label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 safe-bottom">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center justify-center flex-1 h-full space-y-1 transition-colors no-select ${
                isActive
                  ? 'text-primary-500'
                  : 'text-slate-400 hover:text-slate-600 active:text-slate-700'
              }`}
            >
              <Icon size={24} strokeWidth={2} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;

