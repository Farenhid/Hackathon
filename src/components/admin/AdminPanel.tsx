import { useState } from 'react';
import { Book, Briefcase, RotateCcw, Save } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { useGameContentStore } from '../../store/useGameContentStore';
import { useGameStore } from '../../store/useGameStore';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'businesses' | 'skills';

function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('businesses');
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>('');
  const [selectedSkillId, setSelectedSkillId] = useState<string>('');
  
  const businesses = useGameContentStore((state) => state.businesses);
  const skills = useGameContentStore((state) => state.skills);
  const updateBusiness = useGameContentStore((state) => state.updateBusiness);
  const updateSkill = useGameContentStore((state) => state.updateSkill);
  const resetContent = useGameContentStore((state) => state.resetContent);
  const syncBusinesses = useGameStore((state) => state.syncBusinessesWithContent);
  
  const selectedBusiness = businesses.find(b => b.id === selectedBusinessId);
  const selectedSkill = skills.find(s => s.id === selectedSkillId);
  
  // Business form state
  const [bizName, setBizName] = useState('');
  const [bizDescription, setBizDescription] = useState('');
  const [bizBaseCost, setBizBaseCost] = useState('');
  const [bizBaseRevenue, setBizBaseRevenue] = useState('');
  const [bizGrowthFactor, setBizGrowthFactor] = useState('');
  
  // Skill form state
  const [skillName, setSkillName] = useState('');
  const [skillPenalty, setSkillPenalty] = useState('');
  const [skillPage, setSkillPage] = useState(0);
  const [skillPageContent, setSkillPageContent] = useState('');
  
  // Load business data when selected
  const handleSelectBusiness = (bizId: string) => {
    setSelectedBusinessId(bizId);
    const biz = businesses.find(b => b.id === bizId);
    if (biz) {
      setBizName(biz.name);
      setBizDescription(biz.description);
      setBizBaseCost(biz.params.baseCost.toString());
      setBizBaseRevenue(biz.params.baseRevenue.toString());
      setBizGrowthFactor(biz.params.growthFactor.toString());
    }
  };
  
  // Load skill data when selected
  const handleSelectSkill = (skillId: string) => {
    setSelectedSkillId(skillId);
    const skill = skills.find(s => s.id === skillId);
    if (skill) {
      setSkillName(skill.name);
      setSkillPenalty(skill.penaltyWeight.toString());
      setSkillPage(0);
      setSkillPageContent(skill.learning.pages[0] || '');
    }
  };
  
  // Update business
  const handleSaveBusiness = () => {
    if (!selectedBusinessId) return;
    
    updateBusiness(selectedBusinessId, {
      name: bizName,
      description: bizDescription,
      params: {
        baseCost: parseFloat(bizBaseCost) || 10,
        baseRevenue: parseFloat(bizBaseRevenue) || 1,
        growthFactor: parseFloat(bizGrowthFactor) || 1.07
      }
    });
    
    alert('Business updated successfully!');
  };
  
  // Update skill
  const handleSaveSkill = () => {
    if (!selectedSkillId || !selectedSkill) return;
    
    const updatedPages = [...selectedSkill.learning.pages];
    updatedPages[skillPage] = skillPageContent;
    
    updateSkill(selectedSkillId, {
      name: skillName,
      penaltyWeight: parseFloat(skillPenalty) || 0.2,
      learning: {
        pages: updatedPages,
        quiz: selectedSkill.learning.quiz
      }
    });
    
    alert('Skill updated successfully!');
  };
  
  // Change skill page
  const handleSkillPageChange = (newPage: number) => {
    if (!selectedSkill) return;
    
    // Save current page content first
    const updatedPages = [...selectedSkill.learning.pages];
    updatedPages[skillPage] = skillPageContent;
    
    updateSkill(selectedSkillId, {
      learning: {
        pages: updatedPages,
        quiz: selectedSkill.learning.quiz
      }
    });
    
    setSkillPage(newPage);
    setSkillPageContent(selectedSkill.learning.pages[newPage] || '');
  };
  
  // Reset all content
  const handleResetContent = () => {
    if (window.confirm('Are you sure you want to reset all content to defaults? This cannot be undone!')) {
      resetContent();
      syncBusinesses();
      setSelectedBusinessId('');
      setSelectedSkillId('');
      alert('Content reset to defaults!');
    }
  };
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Admin Panel"
      size="lg"
    >
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex space-x-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('businesses')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'businesses'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase size={16} className="inline mr-2" />
            Businesses
          </button>
          <button
            onClick={() => setActiveTab('skills')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'skills'
                ? 'text-primary-600 border-b-2 border-primary-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Book size={16} className="inline mr-2" />
            Skills
          </button>
        </div>
        
        {/* Business Editor */}
        {activeTab === 'businesses' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Select Business
              </label>
              <select
                value={selectedBusinessId}
                onChange={(e) => handleSelectBusiness(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">-- Choose a business --</option>
                {businesses.map(biz => (
                  <option key={biz.id} value={biz.id}>{biz.name}</option>
                ))}
              </select>
            </div>
            
            {selectedBusiness && (
              <Card className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={bizName}
                    onChange={(e) => setBizName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={bizDescription}
                    onChange={(e) => setBizDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Base Cost
                    </label>
                    <input
                      type="number"
                      value={bizBaseCost}
                      onChange={(e) => setBizBaseCost(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Base Revenue
                    </label>
                    <input
                      type="number"
                      value={bizBaseRevenue}
                      onChange={(e) => setBizBaseRevenue(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Growth Factor
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={bizGrowthFactor}
                      onChange={(e) => setBizGrowthFactor(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                </div>
                
                <Button
                  variant="primary"
                  onClick={handleSaveBusiness}
                  fullWidth
                >
                  <Save size={16} className="mr-2" />
                  Save Business
                </Button>
              </Card>
            )}
          </div>
        )}
        
        {/* Skill Editor */}
        {activeTab === 'skills' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Select Skill
              </label>
              <select
                value={selectedSkillId}
                onChange={(e) => handleSelectSkill(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">-- Choose a skill --</option>
                {skills.map(skill => (
                  <option key={skill.id} value={skill.id}>{skill.name}</option>
                ))}
              </select>
            </div>
            
            {selectedSkill && (
              <Card className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={skillName}
                    onChange={(e) => setSkillName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Penalty Weight (0-1)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    value={skillPenalty}
                    onChange={(e) => setSkillPenalty(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Learning Page {skillPage + 1} of {selectedSkill.learning.pages.length}
                    </label>
                    <div className="flex space-x-2">
                      {selectedSkill.learning.pages.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSkillPageChange(idx)}
                          className={`w-8 h-8 rounded ${
                            skillPage === idx
                              ? 'bg-primary-500 text-white'
                              : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    value={skillPageContent}
                    onChange={(e) => setSkillPageContent(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
                    placeholder="Enter page content..."
                  />
                </div>
                
                <Button
                  variant="primary"
                  onClick={handleSaveSkill}
                  fullWidth
                >
                  <Save size={16} className="mr-2" />
                  Save Skill
                </Button>
              </Card>
            )}
          </div>
        )}
        
        {/* Reset Button */}
        <div className="pt-4 border-t border-slate-200">
          <Button
            variant="secondary"
            onClick={handleResetContent}
            fullWidth
            className="border-red-300 text-red-700 hover:bg-red-50"
          >
            <RotateCcw size={16} className="mr-2" />
            Reset All Content to Defaults
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default AdminPanel;

