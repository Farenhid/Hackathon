import { GraduationCap } from 'lucide-react';
import PageContainer from '../components/layout/PageContainer';
import Header from '../components/layout/Header';
import Card from '../components/ui/Card';
import SkillCard from '../components/skills/SkillCard';
import { useGameStore } from '../store/useGameStore';
import { useGameContentStore } from '../store/useGameContentStore';

function Skills() {
  const unlockedSkills = useGameStore((state) => state.unlockedSkills);
  const skills = useGameContentStore((state) => state.skills);
  
  return (
    <div>
      <Header
        title="Skills & Education"
        subtitle="Learn skills to boost your business efficiency"
      />
      
      <PageContainer>
        {/* Progress Card */}
        <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <GraduationCap className="text-purple-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-purple-700 font-medium">Skills Mastered</p>
                <p className="text-2xl font-bold text-purple-900">
                  {unlockedSkills.length} / {skills.length}
                </p>
              </div>
            </div>
          </div>
        </Card>
        
        {/* Educational Tip */}
        {unlockedSkills.length === 0 && (
          <Card className="bg-blue-50 border-blue-200">
            <h4 className="text-sm font-semibold text-blue-900 mb-1">
              💡 Why Learn Skills?
            </h4>
            <p className="text-blue-800 text-sm">
              Each business requires specific skills to operate at 100% efficiency. 
              Without the right skills, your revenue will be reduced! Learn skills 
              to maximize your profits.
            </p>
          </Card>
        )}
        
        {/* Skills List */}
        <div className="space-y-4">
          {skills.map((skill) => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      </PageContainer>
    </div>
  );
}

export default Skills;

