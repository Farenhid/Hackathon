import { useState, useEffect } from 'react';
import { Coins } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';

function BalanceCard() {
  // Get money from store (but don't trigger updates based on it)
  const money = useGameStore((state) => state.money);
  
  // Local state that updates every 10 seconds
  const [displayMoney, setDisplayMoney] = useState(money.toString());
  
  useEffect(() => {
    // Update display immediately on mount
    setDisplayMoney(useGameStore.getState().money.toString());
    
    // Then update every 5 seconds
    const interval = setInterval(() => {
      setDisplayMoney(useGameStore.getState().money.toString());
    }, 5000); // 5 seconds
    
    return () => clearInterval(interval);
  }, []); // Empty dependency array - only run once on mount
  
  // Format money for display
  const formatMoney = (moneyStr: string) => {
    const num = parseFloat(moneyStr);
    if (num >= 1e6) {
      return `$${(num / 1e6).toFixed(2)}M`;
    } else if (num >= 1e3) {
      return `$${(num / 1e3).toFixed(2)}K`;
    }
    return `$${num.toFixed(2)}`;
  };
  
  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 border border-amber-500/20 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center">
            <Coins className="text-amber-500" size={24} />
          </div>
          <div>
            <p className="text-slate-400 text-sm font-medium">Balance</p>
            <p className="text-white text-4xl font-bold tabular-nums">
              {formatMoney(displayMoney)}
            </p>
          </div>
        </div>
      </div>
      
      {/* Bank Card Details */}
      <div className="space-y-2 border-t border-slate-700 pt-4">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-slate-500 text-xs">Card Number</p>
            <p className="text-slate-300 text-sm font-mono tracking-wider">
              •••• •••• •••• 4829
            </p>
          </div>
          <div className="text-right">
            <p className="text-slate-500 text-xs">Expiry</p>
            <p className="text-slate-300 text-sm font-mono">12/28</p>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <div>
            <p className="text-slate-500 text-xs">IBAN</p>
            <p className="text-slate-300 text-xs font-mono tracking-wide">
              DE89 3704 0044 0532 0130 00
            </p>
          </div>
          <div className="text-right">
            <p className="text-slate-500 text-xs">CVV</p>
            <p className="text-slate-300 text-sm font-mono">•••</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BalanceCard;

