import { useState, useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { TrendingUp, Briefcase, GraduationCap, DollarSign, BarChart3, Settings } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Header from '../components/layout/Header';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import ProgressBar from '../components/ui/ProgressBar';
import StatTile from '../components/profile/StatTile';
import AdminPanel from '../components/admin/AdminPanel';
import { useGameStore } from '../store/useGameStore';
import { useGameContentStore } from '../store/useGameContentStore';
import Decimal from 'decimal.js';

function Profile() {
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/94d7ab97-8dee-46bf-bec8-7b5e7a2d53ec',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Profile.tsx:15',message:'Component render started',data:{timestamp:Date.now()},sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C'})}).catch(()=>{});
  // #endregion
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  
  const money = useGameStore((state) => state.money);
  const businesses = useGameStore((state) => state.businesses);
  const unlockedSkills = useGameStore((state) => state.unlockedSkills);
  const resetGame = useGameStore((state) => state.resetGame);
  
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/94d7ab97-8dee-46bf-bec8-7b5e7a2d53ec',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Profile.tsx:25',message:'Before businesses selector',data:{timestamp:Date.now()},sessionId:'debug-session',runId:'post-fix',hypothesisId:'A,B'})}).catch(()=>{});
  // #endregion
  const { businesses: allBusinesses, skills: allSkills } = useGameContentStore(
    useShallow((state) => ({ businesses: state.businesses, skills: state.skills }))
  );
  // Memoize to prevent unnecessary recalculations
  const { revenuePerHour, avgEfficiency } = useMemo(() => {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/94d7ab97-8dee-46bf-bec8-7b5e7a2d53ec',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Profile.tsx:30',message:'In useMemo calculation',data:{allBusinessesLength:allBusinesses?.length,allSkillsLength:allSkills?.length,timestamp:Date.now()},sessionId:'debug-session',runId:'post-fix',hypothesisId:'E'})}).catch(()=>{});
    // #endregion
    const revPerSec = allBusinesses.reduce((total, biz) => {
      const revenue = useGameStore.getState().getCurrentRevenue(biz.id);
      return total.plus(revenue || new Decimal(0));
    }, new Decimal(0));
    const ownedBiz = allBusinesses.filter(biz => businesses[biz.id]?.isUnlocked);
    const avgEff = ownedBiz.length > 0
      ? ownedBiz.reduce((sum, biz) => {
          const eff = useGameStore.getState().getEfficiency(biz.id) || 0;
          return sum + eff;
        }, 0) / ownedBiz.length
      : 0;
    return {
      revenuePerSecond: revPerSec,
      revenuePerHour: revPerSec.times(3600),
      avgEfficiency: avgEff,
      ownedBizConfigs: ownedBiz
    };
  }, [allBusinesses, allSkills, businesses]);
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/94d7ab97-8dee-46bf-bec8-7b5e7a2d53ec',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Profile.tsx:48',message:'After useMemo',data:{revenuePerHour:revenuePerHour.toString(),avgEfficiency,timestamp:Date.now()},sessionId:'debug-session',runId:'post-fix',hypothesisId:'E'})}).catch(()=>{});
  // #endregion
  
  // Calculate stats
  const totalLevel = Object.values(businesses).reduce((sum, b) => sum + b.level, 0);
  const ownedBusinesses = Object.values(businesses).filter(b => b.isUnlocked).length;
  
  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset your game? This cannot be undone!')) {
      resetGame();
    }
  };
  
  const handleAdminClick = () => {
    const passcode = window.prompt('Enter admin passcode:');
    if (passcode === '1234') {
      setIsAdminOpen(true);
    } else if (passcode !== null) {
      alert('Incorrect passcode!');
    }
  };
  
  return (
    <div>
      <Header
        title="Profile"
        subtitle="Your stats and achievements"
      />
      
      <PageContainer>
        {/* Net Worth Card */}
        <Card className="bg-gradient-to-br from-slate-800 to-slate-900 text-white p-6">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
              <DollarSign className="text-amber-500" size={20} />
            </div>
            <div>
              <p className="text-slate-300 text-sm font-medium">Net Worth</p>
              <p className="text-3xl font-bold tabular-nums">${money.toFixed(2)}</p>
            </div>
          </div>
        </Card>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatTile
            icon={BarChart3}
            label="Total Level"
            value={totalLevel}
            color="text-primary-500"
          />
          
          <StatTile
            icon={Briefcase}
            label="Businesses"
            value={`${ownedBusinesses}/${allBusinesses.length}`}
            color="text-emerald-500"
          />
          
          <StatTile
            icon={GraduationCap}
            label="Skills"
            value={`${unlockedSkills.length}/${allSkills.length}`}
            color="text-purple-500"
          />
          
          <StatTile
            icon={TrendingUp}
            label="Revenue/hr"
            value={`$${revenuePerHour.toFixed(2)}`}
            color="text-amber-500"
          />
        </div>
        
        {/* Efficiency Card */}
        {ownedBusinesses > 0 && (
          <Card>
            <h3 className="text-lg font-semibold text-slate-900 mb-3">
              Average Efficiency
            </h3>
            <ProgressBar value={avgEfficiency} showLabel />
            <p className="text-sm text-slate-600 mt-2">
              {avgEfficiency < 1 
                ? 'Learn more skills to improve your efficiency!'
                : 'Perfect efficiency! All skills mastered! 🎉'
              }
            </p>
          </Card>
        )}
        
        {/* Game Info */}
        <Card className="bg-slate-50">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            About Edu-Tycoon
          </h3>
          <p className="text-sm text-slate-600 mb-3">
            A business simulation game where you learn real-world concepts through gameplay. 
            Build your empire, master skills, and watch your efficiency grow!
          </p>
          <div className="space-y-1 text-xs text-slate-500">
            <p>• Data-driven game engine</p>
            <p>• Skill-based efficiency system</p>
            <p>• Educational mechanics</p>
          </div>
        </Card>
        
        {/* Admin Access */}
        <Card className="bg-primary-50 border-primary-200">
          <h3 className="text-lg font-semibold text-primary-900 mb-2">
            🔧 Admin Tools
          </h3>
          <p className="text-sm text-primary-700 mb-3">
            Configure game content, edit businesses, skills, and learning materials.
          </p>
          <Button
            variant="primary"
            onClick={handleAdminClick}
            fullWidth
          >
            <Settings size={16} className="mr-2" />
            Open Admin Panel
          </Button>
        </Card>
        
        {/* Danger Zone */}
        <Card className="border-red-200 bg-red-50">
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            ⚠️ Danger Zone
          </h3>
          <p className="text-sm text-red-700 mb-3">
            Reset all game progress and start fresh. This action cannot be undone.
          </p>
          <Button
            variant="secondary"
            onClick={handleReset}
            className="border-red-300 text-red-700 hover:bg-red-100"
          >
            Reset Game
          </Button>
        </Card>
      </PageContainer>
      
      {/* Admin Panel Modal */}
      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />
    </div>
  );
}

export default Profile;

