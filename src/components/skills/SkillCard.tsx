import { useState } from 'react';
import { BookOpen, CheckCircle2, Lock } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import LearnSkillModal from './LearnSkillModal';
import { useGameStore } from '../../store/useGameStore';
import { useGameContentStore } from '../../store/useGameContentStore';
import type { SkillConfig } from '../../core/types';

interface SkillCardProps {
  skill: SkillConfig;
}

function SkillCard({ skill }: SkillCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const unlockedSkills = useGameStore((state) => state.unlockedSkills);
  const businesses = useGameStore((state) => state.businesses);
  const unlockSkill = useGameStore((state) => state.unlockSkill);
  const allBusinesses = useGameContentStore((state) => state.businesses);
  
  const isUnlocked = unlockedSkills.includes(skill.id);
  
  // Find businesses that need this skill
  const affectedBusinesses = allBusinesses.filter(biz => 
    biz.reqSkills.includes(skill.id) && businesses[biz.id]?.isUnlocked
  );
  
  // Calculate impact
  const impactPercentage = Math.round(skill.penaltyWeight * 100);
  
  const handleLearnClick = () => {
    setIsModalOpen(true);
  };
  
  const handleComplete = () => {
    unlockSkill(skill.id);
    setIsModalOpen(false);
  };
  
  return (
    <Card className={isUnlocked ? 'border-emerald-200 bg-emerald-50/30' : ''}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isUnlocked ? 'bg-emerald-100' : 'bg-slate-100'
          }`}>
            <BookOpen className={isUnlocked ? 'text-emerald-600' : 'text-slate-500'} size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{skill.name}</h3>
            <Badge variant={isUnlocked ? 'success' : 'locked'}>
              {isUnlocked ? (
                <span className="flex items-center space-x-1">
                  <CheckCircle2 size={12} />
                  <span>Unlocked</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1">
                  <Lock size={12} />
                  <span>Locked</span>
                </span>
              )}
            </Badge>
          </div>
        </div>
      </div>
      
      {/* Book Info */}
      <div className="mb-4">
        <p className="text-sm font-medium text-slate-700 mb-1">
          📖 {skill.bookInfo.title}
        </p>
        <p className="text-xs text-slate-600 mb-2">
          by {skill.bookInfo.author}
        </p>
        <p className="text-sm text-slate-600">
          {skill.bookInfo.summary}
        </p>
      </div>
      
      {/* Impact */}
      <div className="bg-slate-50 rounded-lg p-3 mb-4">
        <p className="text-xs font-semibold text-slate-700 mb-2">
          📈 Impact: +{impactPercentage}% efficiency
        </p>
        {affectedBusinesses.length > 0 ? (
          <div className="space-y-1">
            <p className="text-xs text-slate-600">Affects {affectedBusinesses.length} business(es):</p>
            {affectedBusinesses.map(biz => (
              <p key={biz.id} className="text-xs text-slate-600">
                • {biz.name}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            {isUnlocked 
              ? 'No active businesses use this skill yet'
              : 'Buy businesses that need this skill to see impact'
            }
          </p>
        )}
      </div>
      
      {/* Action Button */}
      {!isUnlocked && (
        <Button
          variant="primary"
          fullWidth
          onClick={handleLearnClick}
        >
          Learn Skill
        </Button>
      )}
      
      {isUnlocked && (
        <div className="text-center py-2">
          <span className="text-sm text-emerald-600 font-medium">✓ Mastered</span>
        </div>
      )}
      
      {/* Learn Modal */}
      <LearnSkillModal
        skill={skill}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onComplete={handleComplete}
      />
    </Card>
  );
}

export default SkillCard;

