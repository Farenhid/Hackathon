import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { TrendingUp } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Header from '../components/layout/Header';
import Card from '../components/ui/Card';
import BusinessCard from '../components/business/BusinessCard';
import { useGameStore } from '../store/useGameStore';
import { useGameContentStore } from '../store/useGameContentStore';
import Decimal from 'decimal.js';

function Businesses() {
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/94d7ab97-8dee-46bf-bec8-7b5e7a2d53ec',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Businesses.tsx:11',message:'Component render started',data:{timestamp:Date.now()},sessionId:'debug-session',runId:'post-fix-v2',hypothesisId:'A,B,C'})}).catch(()=>{});
  // #endregion
  const businesses = useGameContentStore(useShallow((state) => state.businesses));
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/94d7ab97-8dee-46bf-bec8-7b5e7a2d53ec',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Businesses.tsx:15',message:'After businesses selector',data:{businessesLength:businesses?.length,businessesType:typeof businesses,businessesIsArray:Array.isArray(businesses),timestamp:Date.now()},sessionId:'debug-session',runId:'post-fix-v2',hypothesisId:'A,B,C,D'})}).catch(()=>{});
  // #endregion
  
  // Calculate total revenue per hour - memoized to prevent recalculation
  const revenuePerHour = useMemo(() => {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/94d7ab97-8dee-46bf-bec8-7b5e7a2d53ec',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'Businesses.tsx:20',message:'In useMemo revenue calculation',data:{businessesLength:businesses?.length,timestamp:Date.now()},sessionId:'debug-session',runId:'post-fix-v2',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    const revenuePerSecond = businesses.reduce((total, biz) => {
      const revenue = useGameStore.getState().getCurrentRevenue(biz.id);
      return total.plus(revenue || new Decimal(0));
    }, new Decimal(0));
    return revenuePerSecond.times(3600);
  }, [businesses]);
  
  return (
    <div>
      <Header
        title="Businesses"
        subtitle="Buy and upgrade businesses to generate revenue"
      />
      
      <PageContainer>
        {/* Total Revenue Card */}
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-emerald-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-emerald-700 font-medium">Total Revenue</p>
                <p className="text-2xl font-bold text-emerald-900 tabular-nums">
                  ${revenuePerHour.toFixed(2)}/hour
                </p>
              </div>
            </div>
          </div>
        </Card>
        
        {/* Business Grid */}
        <div className="grid grid-cols-1 gap-4">
          {businesses.map((business) => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </div>
      </PageContainer>
    </div>
  );
}

export default Businesses;

