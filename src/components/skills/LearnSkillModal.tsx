import { useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, CheckCircle2, XCircle } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import type { SkillConfig } from '../../core/types';

interface LearnSkillModalProps {
  skill: SkillConfig;
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

type ModalStep = 'summary' | 'quiz' | 'result';

function LearnSkillModal({ skill, isOpen, onClose, onComplete }: LearnSkillModalProps) {
  const [step, setStep] = useState<ModalStep>('summary');
  const [summaryPage, setSummaryPage] = useState(0);
  const [quizQuestion, setQuizQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [quizPassed, setQuizPassed] = useState(false);
  
  const totalPages = skill.learning.pages.length;
  const totalQuestions = skill.learning.quiz.questions.length;
  
  // Reset state when modal opens
  const handleOpen = () => {
    if (isOpen) {
      setStep('summary');
      setSummaryPage(0);
      setQuizQuestion(0);
      setSelectedAnswers([]);
      setQuizPassed(false);
    }
  };
  
  // Effect to reset on open
  useState(() => {
    handleOpen();
  });
  
  const handleNextPage = () => {
    if (summaryPage < totalPages - 1) {
      setSummaryPage(summaryPage + 1);
    }
  };
  
  const handlePrevPage = () => {
    if (summaryPage > 0) {
      setSummaryPage(summaryPage - 1);
    }
  };
  
  const handleStartQuiz = () => {
    setStep('quiz');
    setQuizQuestion(0);
    setSelectedAnswers([]);
  };
  
  const handleSelectAnswer = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[quizQuestion] = answerIndex;
    setSelectedAnswers(newAnswers);
  };
  
  const handleNextQuestion = () => {
    if (quizQuestion < totalQuestions - 1) {
      setQuizQuestion(quizQuestion + 1);
    } else {
      // Check if all answers are correct
      const allCorrect = skill.learning.quiz.questions.every((q, idx) => 
        selectedAnswers[idx] === q.correctIndex
      );
      setQuizPassed(allCorrect);
      setStep('result');
    }
  };
  
  const handleRetry = () => {
    setStep('summary');
    setSummaryPage(0);
    setQuizQuestion(0);
    setSelectedAnswers([]);
    setQuizPassed(false);
  };
  
  const handleFinish = () => {
    if (quizPassed) {
      onComplete();
    }
    onClose();
  };
  
  const currentQuestion = skill.learning.quiz.questions[quizQuestion];
  const hasSelectedAnswer = selectedAnswers[quizQuestion] !== undefined;
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={skill.name}
      size="lg"
    >
      {/* Summary Step */}
      {step === 'summary' && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-sm text-slate-600 mb-4">
            <BookOpen size={16} />
            <span>Page {summaryPage + 1} of {totalPages}</span>
          </div>
          
          <div className="prose prose-sm max-w-none">
            <div className="whitespace-pre-wrap text-slate-700 leading-relaxed">
              {skill.learning.pages[summaryPage]}
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-4 border-t border-slate-200">
            <Button
              variant="secondary"
              onClick={handlePrevPage}
              disabled={summaryPage === 0}
            >
              <ChevronLeft size={16} className="mr-1" />
              Previous
            </Button>
            
            {summaryPage < totalPages - 1 ? (
              <Button
                variant="primary"
                onClick={handleNextPage}
              >
                Next
                <ChevronRight size={16} className="ml-1" />
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleStartQuiz}
              >
                Start Quiz
                <ChevronRight size={16} className="ml-1" />
              </Button>
            )}
          </div>
        </div>
      )}
      
      {/* Quiz Step */}
      {step === 'quiz' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-sm text-slate-600 mb-4">
            <span className="font-medium">Question {quizQuestion + 1} of {totalQuestions}</span>
            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
              Quiz
            </span>
          </div>
          
          <div className="mb-6">
            {currentQuestion && (
              <>
                <p className="text-lg font-semibold text-slate-900 mb-4">
                  {currentQuestion.prompt}
                </p>
                
                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectAnswer(idx)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedAnswers[quizQuestion] === idx
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                      selectedAnswers[quizQuestion] === idx
                        ? 'border-primary-500 bg-primary-500'
                        : 'border-slate-300'
                    }`}>
                      {selectedAnswers[quizQuestion] === idx && (
                        <div className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </div>
                    <span className="text-slate-700">{option}</span>
                  </div>
                </button>
              ))}
                </div>
              </>
            )}
          </div>
          
          {currentQuestion && (
          <div className="flex justify-end pt-4 border-t border-slate-200">
            <Button
              variant="primary"
              onClick={handleNextQuestion}
              disabled={!hasSelectedAnswer}
            >
              {quizQuestion < totalQuestions - 1 ? 'Next Question' : 'Submit Quiz'}
              <ChevronRight size={16} className="ml-1" />
            </Button>
          </div>
          )}
        </div>
      )}
      
      {/* Result Step */}
      {step === 'result' && (
        <div className="text-center space-y-6 py-8">
          {quizPassed ? (
            <>
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 size={40} className="text-emerald-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  Congratulations! 🎉
                </h3>
                <p className="text-slate-600">
                  You've mastered <strong>{skill.name}</strong>!
                </p>
                <p className="text-sm text-slate-500 mt-2">
                  Your businesses will now operate more efficiently.
                </p>
              </div>
              <Button
                variant="primary"
                onClick={handleFinish}
                fullWidth
              >
                Complete
              </Button>
            </>
          ) : (
            <>
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <XCircle size={40} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">
                  Not quite there yet
                </h3>
                <p className="text-slate-600">
                  You need to answer all questions correctly to master this skill.
                </p>
                <p className="text-sm text-slate-500 mt-2">
                  Review the material and try again!
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={handleFinish}
                  fullWidth
                >
                  Close
                </Button>
                <Button
                  variant="primary"
                  onClick={handleRetry}
                  fullWidth
                >
                  Try Again
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </Modal>
  );
}

export default LearnSkillModal;

