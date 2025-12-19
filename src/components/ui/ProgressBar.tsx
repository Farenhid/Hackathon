interface ProgressBarProps {
  value: number; // 0 to 1 (0% to 100%)
  className?: string;
  showLabel?: boolean;
}

function ProgressBar({ value, className = '', showLabel = false }: ProgressBarProps) {
  // Clamp value between 0 and 1
  const clampedValue = Math.max(0, Math.min(1, value));
  const percentage = Math.round(clampedValue * 100);
  
  // Color based on efficiency
  // 100% = emerald, 50-100% = amber, <50% = red
  let colorClass = 'bg-emerald-500';
  if (clampedValue < 0.5) {
    colorClass = 'bg-red-500';
  } else if (clampedValue < 1) {
    colorClass = 'bg-amber-500';
  }
  
  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between mb-1">
        {showLabel && (
          <span className="text-sm font-medium text-slate-700">
            Efficiency: {percentage}%
          </span>
        )}
      </div>
      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${colorClass} transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;

