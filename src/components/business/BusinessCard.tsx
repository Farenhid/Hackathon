import { Store, TrendingUp, Lock } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import ProgressBar from '../ui/ProgressBar';
import { useGameStore } from '../../store/useGameStore';
import { useGameContentStore } from '../../store/useGameContentStore';
import type { BusinessConfig } from '../../core/types';

interface BusinessCardProps {
  business: BusinessConfig;
}

function BusinessCard({ business }: BusinessCardProps) {
  const money = useGameStore((state) => state.money);
  const businessState = useGameStore((state) => state.businesses[business.id]);
  const unlockedSkills = useGameStore((state) => state.unlockedSkills);
  const buyUpgrade = useGameStore((state) => state.buyUpgrade);
  const getUpgradeCost = useGameStore((state) => state.getUpgradeCost);
  const getCurrentRevenue = useGameStore((state) => state.getCurrentRevenue);
  const getEfficiency = useGameStore((state) => state.getEfficiency);
  const getSkillById = useGameContentStore((state) => state.getSkillById);
  
  if (!businessState) return null;
  
  const upgradeCost = getUpgradeCost(business.id);
  const revenue = getCurrentRevenue(business.id);
  const efficiency = getEfficiency(business.id) || 0;
  const canAfford = upgradeCost && money.greaterThanOrEqualTo(upgradeCost);
  const isOwned = businessState.isUnlocked;
  
  const handleBuyUpgrade = () => {
    const success = buyUpgrade(business.id);
    if (success) {
      // Could add animation or sound here
    }
  };
  
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
            <Store className="text-primary-600" size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{business.name}</h3>
            {isOwned && (
              <Badge variant="info" className="mt-1">
                Level {businessState.level}
              </Badge>
            )}
          </div>
        </div>
        {!isOwned && <Lock className="text-slate-400" size={20} />}
      </div>
      
      <p className="text-sm text-slate-600 mb-3">{business.description}</p>
      
      {/* Required Skills Badges */}
      {business.reqSkills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {business.reqSkills.map((skillId) => {
            const skill = getSkillById(skillId);
            const isUnlocked = unlockedSkills.includes(skillId);
            
            if (!skill) return null;
            
            return (
              <Badge
                key={skillId}
                variant={isUnlocked ? 'success' : 'locked'}
                className="text-xs"
              >
                {skill.name}
              </Badge>
            );
          })}
        </div>
      )}
      
      {isOwned && (
        <>
          {/* Revenue Display */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <TrendingUp className="text-emerald-500" size={16} />
              <span className="text-sm text-slate-600">Revenue</span>
            </div>
            <span className="text-sm font-semibold text-slate-900 tabular-nums">
              ${revenue?.toFixed(2)}/s
            </span>
          </div>
          
          {/* Efficiency Bar */}
          <ProgressBar value={efficiency} className="mb-4" showLabel />
          
          {efficiency < 1 && (
            <p className="text-xs text-amber-600 mb-3">
              💡 Learn missing skills to improve efficiency!
            </p>
          )}
        </>
      )}
      
      {/* Buy/Upgrade Button */}
      <Button
        variant="primary"
        fullWidth
        onClick={handleBuyUpgrade}
        disabled={!canAfford}
      >
        {isOwned ? 'Upgrade' : 'Buy'} - ${upgradeCost?.toFixed(2)}
      </Button>
      
      {!canAfford && (
        <p className="text-xs text-red-500 mt-2 text-center">
          Need ${upgradeCost?.minus(money).toFixed(2)} more
        </p>
      )}
    </Card>
  );
}

export default BusinessCard;

