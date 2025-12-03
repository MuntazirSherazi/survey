import React, { useState } from 'react';
import { Survey, SurveyResponse, Answer, QuestionType } from '../types';
import { Button, Icons } from './UI';

interface RendererProps {
  survey: Survey;
  onSubmit: (response: SurveyResponse) => Promise<void> | void;
  onClose?: () => void;
  isPreview?: boolean;
}

export const Renderer: React.FC<RendererProps> = ({ survey, onSubmit, onClose, isPreview = false }) => {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAnswer = (questionId: string, value: any) => {
    setAnswers(prev => {
      const filtered = prev.filter(a => a.questionId !== questionId);
      return [...filtered, { questionId, value }];
    });
  };

  const getAnswer = (qId: string) => answers.find(a => a.questionId === qId)?.value;

  const isVisible = (questionId: string) => {
    const question = survey.questions.find(q => q.id === questionId);
    if (!question?.logic) return true;
    
    const dependency = question.logic;
    const parentAnswer = getAnswer(dependency.dependsOnQuestionId);
    const parentQ = survey.questions.find(q => q.id === dependency.dependsOnQuestionId);
    const requiredOptionLabel = parentQ?.options?.find(o => o.id === dependency.dependsOnOptionId)?.label;
    
    return parentAnswer === requiredOptionLabel; 
  };

  const visibleQuestions = survey.questions.filter(q => isVisible(q.id));
  
  if (visibleQuestions.length === 0) return (
      <div className="min-h-screen flex items-center justify-center bg-surface-50">
          <div className="text-center p-10 text-slate-500 bg-white rounded-xl shadow-sm border border-slate-200">
              <Icons.Sparkles className="w-10 h-10 mx-auto mb-4 text-slate-300"/>
              <p>This survey has no visible questions.</p>
          </div>
      </div>
  );

  // Ensure step is valid
  if (currentStep >= visibleQuestions.length && visibleQuestions.length > 0) {
      setCurrentStep(visibleQuestions.length - 1);
  }

  const currentQuestion = visibleQuestions[currentStep];
  const isLastQuestion = currentStep === visibleQuestions.length - 1;

  const handleSubmit = async () => {
    if (currentQuestion.required && !getAnswer(currentQuestion.id)) {
        alert("Please answer this question to finish.");
        return;
    }
    
    setIsSubmitting(true);
    const response: SurveyResponse = {
      id: crypto.randomUUID(),
      surveyId: survey.id,
      submittedAt: new Date().toISOString(),
      answers
    };
    
    try {
        await onSubmit(response);
    } catch(e) {
        console.error(e);
        alert("Failed to submit survey. Please try again.");
        setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentQuestion.required && !getAnswer(currentQuestion.id)) {
        alert("This question is required");
        return;
    }
    if (currentStep < visibleQuestions.length - 1) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-64 bg-brand-600"></div>
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
           <div className="absolute top-10 left-10 w-64 h-64 bg-white opacity-10 rounded-full blur-3xl"></div>
           <div className="absolute top-20 right-20 w-96 h-96 bg-blue-300 opacity-20 rounded-full blur-3xl mix-blend-overlay"></div>
      </div>

      {/* Top Bar */}
      {isPreview && (
        <div className="relative z-50 w-full bg-yellow-100/90 backdrop-blur text-yellow-800 text-center py-2 text-sm font-bold border-b border-yellow-200 shadow-sm">
          Preview Mode
        </div>
      )}
      
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
        <div className="w-full max-w-2xl">
            {/* Header / Brand */}
            <div className="mb-6 flex items-center justify-between text-white/90">
                <div className="flex items-center gap-2">
                     <Icons.Chart className="w-5 h-5"/>
                     <span className="font-bold tracking-tight">Survey Moodle</span>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                        <Icons.Close className="w-6 h-6" />
                    </button>
                )}
            </div>

            <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-brand-900/10 border border-white/50 overflow-hidden relative min-h-[500px] flex flex-col animate-fade-in-up">
                {/* Progress Bar */}
                <div className="h-1 w-full bg-slate-100">
                    <div 
                    className="h-full bg-brand-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(12,141,228,0.5)]"
                    style={{ width: `${((currentStep + 1) / visibleQuestions.length) * 100}%` }}
                    />
                </div>

                <div className="p-8 md:p-12 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-8 opacity-60">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                            Question {currentStep + 1} of {visibleQuestions.length}
                        </span>
                        {currentQuestion.required && (
                            <span className="bg-red-50 text-red-600 text-[10px] uppercase px-2 py-1 rounded font-bold border border-red-100">Required</span>
                        )}
                    </div>
                    
                    <div className="flex-1">
                        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-3 leading-tight animate-fade-in">
                            {currentQuestion.title}
                        </h1>
                        {currentQuestion.description && (
                            <p className="text-slate-500 mb-10 text-lg leading-relaxed animate-fade-in animation-delay-2000">{currentQuestion.description}</p>
                        )}
                        
                        <div className="mt-8 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {currentQuestion.type === QuestionType.SHORT_TEXT && (
                                <input 
                                    type="text" 
                                    className="w-full text-2xl border-b-2 border-slate-200 focus:border-brand-600 bg-transparent py-3 text-slate-800 focus:outline-none transition-colors placeholder-slate-300 font-medium"
                                    placeholder="Type your answer..."
                                    value={getAnswer(currentQuestion.id) as string || ''}
                                    onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                                    autoFocus
                                />
                            )}

                            {currentQuestion.type === QuestionType.LONG_TEXT && (
                                <textarea 
                                    className="w-full text-xl border border-slate-200 rounded-xl p-5 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 bg-slate-50 focus:bg-white text-slate-800 focus:outline-none transition-all placeholder-slate-400 min-h-[180px] resize-none shadow-inner"
                                    placeholder="Type your answer here..."
                                    value={getAnswer(currentQuestion.id) as string || ''}
                                    onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                                    autoFocus
                                />
                            )}

                            {(currentQuestion.type === QuestionType.MULTIPLE_CHOICE || currentQuestion.type === QuestionType.DROPDOWN) && (
                                <div className="grid gap-3">
                                    {currentQuestion.options?.map((opt, idx) => {
                                        const isSelected = getAnswer(currentQuestion.id) === opt.label;
                                        return (
                                            <button
                                                key={opt.id}
                                                onClick={() => {
                                                    handleAnswer(currentQuestion.id, opt.label);
                                                }}
                                                className={`w-full text-left p-4 md:p-5 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group relative overflow-hidden ${
                                                    isSelected
                                                    ? 'border-brand-500 bg-brand-50/50 text-brand-900 shadow-sm'
                                                    : 'border-slate-100 bg-white text-slate-600 hover:border-brand-200 hover:bg-slate-50 hover:shadow-md hover:-translate-y-0.5'
                                                }`}
                                            >
                                                <div className="flex items-center gap-4 relative z-10">
                                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                                                        isSelected ? 'border-brand-600 bg-brand-600' : 'border-slate-300 group-hover:border-brand-400'
                                                    }`}>
                                                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-white shadow-sm" />}
                                                    </div>
                                                    <span className="text-lg font-medium">{opt.label}</span>
                                                </div>
                                                <span className="text-xs font-mono font-bold text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity relative z-10">
                                                    {String.fromCharCode(65 + idx)}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                            
                            {currentQuestion.type === QuestionType.CHECKBOX && (
                                <div className="grid gap-3">
                                    {currentQuestion.options?.map((opt) => {
                                        const currVal = (getAnswer(currentQuestion.id) as string[]) || [];
                                        const isSelected = currVal.includes(opt.label);
                                        return (
                                            <button
                                                key={opt.id}
                                                onClick={() => {
                                                    const newVal = isSelected ? currVal.filter(v => v !== opt.label) : [...currVal, opt.label];
                                                    handleAnswer(currentQuestion.id, newVal);
                                                }}
                                                className={`w-full text-left p-4 md:p-5 rounded-xl border-2 transition-all duration-200 flex items-center justify-between ${
                                                    isSelected
                                                    ? 'border-brand-500 bg-brand-50/50 text-brand-900 shadow-sm'
                                                    : 'border-slate-100 bg-white text-slate-600 hover:border-brand-200 hover:bg-slate-50 hover:shadow-md'
                                                }`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                                                        isSelected ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300'
                                                    }`}>
                                                        {isSelected && <Icons.Check className="w-4 h-4 stroke-[3]" />}
                                                    </div>
                                                    <span className="text-lg font-medium">{opt.label}</span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}

                            {currentQuestion.type === QuestionType.RATING && (
                                <div className="flex justify-center gap-3 md:gap-6 py-10">
                                    {[1, 2, 3, 4, 5].map(star => {
                                        const currentVal = (getAnswer(currentQuestion.id) as number) || 0;
                                        const isActive = currentVal >= star;
                                        return (
                                            <button
                                                key={star}
                                                onClick={() => handleAnswer(currentQuestion.id, star)}
                                                className="group relative transition-all duration-300 hover:scale-110 focus:outline-none"
                                            >
                                                <svg 
                                                    className={`w-12 h-12 md:w-16 md:h-16 transition-colors duration-300 ${isActive ? 'text-yellow-400 fill-current drop-shadow-md' : 'text-slate-200 fill-transparent stroke-current hover:text-yellow-200'}`}
                                                    viewBox="0 0 24 24" 
                                                    strokeWidth="1.5"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                                                </svg>
                                                <span className={`absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-bold ${isActive ? 'text-yellow-600' : 'text-slate-300'}`}>{star}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-8 bg-slate-50/80 border-t border-slate-100 flex justify-between items-center backdrop-blur-md">
                    <Button 
                        variant="ghost" 
                        onClick={prevStep} 
                        disabled={currentStep === 0} 
                        className={`text-slate-500 hover:text-slate-800 ${currentStep === 0 ? 'invisible' : ''}`}
                    >
                        <Icons.ArrowLeft className="w-4 h-4" /> Back
                    </Button>
                    
                    <div className="flex gap-2">
                        {isLastQuestion ? (
                            <Button 
                                onClick={handleSubmit} 
                                variant="glow" 
                                disabled={isSubmitting}
                                className="px-8 py-3 rounded-xl text-lg shadow-brand-500/40"
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Survey'}
                            </Button>
                        ) : (
                            <Button onClick={nextStep} variant="primary" className="px-6 py-3 rounded-xl text-base">
                                Continue <Icons.ArrowRight className="w-4 h-4 ml-2"/>
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </div>
      
      {/* Branding Footer */}
      <div className="p-6 text-center text-white/40 text-sm font-medium relative z-10">
        Powered by <span className="text-white/80 font-bold">Survey Moodle</span>
      </div>
    </div>
  );
};