import { LucideIcon } from 'lucide-react';
import Card from '../ui/Card';

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color?: string;
}

function StatTile({ icon: Icon, label, value, color = 'text-primary-500' }: StatTileProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center space-x-2 mb-2">
        <Icon className={color} size={20} />
        <span className="text-slate-600 text-sm font-medium">{label}</span>
      </div>
      <p className="text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
    </Card>
  );
}

export default StatTile;

