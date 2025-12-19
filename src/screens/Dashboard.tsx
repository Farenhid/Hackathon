import { TrendingUp, Zap, Target } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import BalanceCard from '../components/ui/BalanceCard';
import Card from '../components/ui/Card';
import { useGameStore } from '../store/useGameStore';
import { BUSINESSES } from '../config/gameData';
import Decimal from 'decimal.js';

function Dashboard() {
  const businesses = useGameStore((state) => state.businesses);
  const unlockedSkills = useGameStore((state) => state.unlockedSkills);
  
  // Calculate stats
  const totalLevel = Object.values(businesses).reduce((sum, b) => sum + b.level, 0);
  
  const revenuePerSecond = BUSINESSES.reduce((total, biz) => {
    const state = businesses[biz.id];
    if (!state || !state.isUnlocked) return total;
    
    const revenue = useGameStore.getState().getCurrentRevenue(biz.id);
    return total.plus(revenue || new Decimal(0));
  }, new Decimal(0));
  
  const revenuePerHour = revenuePerSecond.times(3600);
  
  const ownedBusinesses = Object.values(businesses).filter(b => b.isUnlocked).length;
  
  return (
    <PageContainer>
      {/* Balance Card */}
      <BalanceCard />
      
      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Target className="text-primary-500" size={20} />
            <span className="text-slate-600 text-sm font-medium">Total Level</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">{totalLevel}</p>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="text-emerald-500" size={20} />
            <span className="text-slate-600 text-sm font-medium">$/Hour</span>
          </div>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            ${revenuePerHour.toFixed(2)}
          </p>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Zap className="text-amber-500" size={20} />
            <span className="text-slate-600 text-sm font-medium">Businesses</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {ownedBusinesses}/{BUSINESSES.length}
          </p>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-xl">📚</span>
            <span className="text-slate-600 text-sm font-medium">Skills</span>
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {unlockedSkills.length}
          </p>
        </Card>
      </div>
      
      {/* Welcome Message */}
      <Card className="bg-gradient-to-br from-primary-50 to-blue-50 border-primary-100">
        <h3 className="text-lg font-semibold text-slate-900 mb-2">
          Welcome to Jibigame 🎓
        </h3>
        <p className="text-slate-600 text-sm">
          Build your business empire while learning real-world skills. 
          Start by buying a business, then unlock skills to boost your efficiency!
        </p>
      </Card>
      
      {/* Tips */}
      {unlockedSkills.length === 0 && ownedBusinesses > 0 && (
        <Card className="bg-amber-50 border-amber-200">
          <h4 className="text-sm font-semibold text-amber-900 mb-1">💡 Tip</h4>
          <p className="text-amber-800 text-sm">
            You haven't learned any skills yet! Visit the Skills tab to boost your business efficiency.
          </p>
        </Card>
      )}
    </PageContainer>
  );
}

export default Dashboard;

