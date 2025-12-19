import { useState } from 'react';
import GameLoop from './components/GameLoop';
import BottomNav from './components/layout/BottomNav';
import Dashboard from './screens/Dashboard';
import Businesses from './screens/Businesses';
import Skills from './screens/Skills';
import Profile from './screens/Profile';

export type Tab = 'dashboard' | 'businesses' | 'skills' | 'profile';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Game Loop - invisible component that runs game logic */}
      <GameLoop />
      
      {/* Main Content */}
      <main className="pb-20">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'businesses' && <Businesses />}
        {activeTab === 'skills' && <Skills />}
        {activeTab === 'profile' && <Profile />}
      </main>
      
      {/* Bottom Navigation */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default App;

