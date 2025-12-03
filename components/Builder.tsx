import React, { useState, useEffect } from 'react';
import { Question, QuestionType, Survey, QuestionOption } from '../types';
import { Button, Input, Select, Switch, Icons, Textarea, Label } from './UI';
import { GeminiService } from '../services/geminiService';

interface BuilderProps {
  survey: Survey;
  onUpdate: (survey: Survey) => void;
  onPreview: () => void;
  onBack: () => void;
  onShare: () => void;
}

export const Builder: React.FC<BuilderProps> = ({ survey, onUpdate, onPreview, onBack, onShare }) => {
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'design' | 'logic'>('content');

  useEffect(() => {
    if (survey.questions.length > 0 && !activeQuestionId) {
      setActiveQuestionId(survey.questions[0].id);
    }
  }, [survey.questions]);

  const addQuestion = (type: QuestionType) => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      type,
      title: 'Untitled Question',
      required: false,
      options: [QuestionType.MULTIPLE_CHOICE, QuestionType.CHECKBOX, QuestionType.DROPDOWN].includes(type) 
        ? [{ id: crypto.randomUUID(), label: 'Option 1' }] 
        : undefined
    };
    
    onUpdate({
      ...survey,
      questions: [...survey.questions, newQuestion]
    });
    setActiveQuestionId(newQuestion.id);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    const updatedQuestions = survey.questions.map(q => 
      q.id === id ? { ...q, ...updates } : q
    );
    onUpdate({ ...survey, questions: updatedQuestions });
  };

  const deleteQuestion = (id: string) => {
    const updatedQuestions = survey.questions.filter(q => q.id !== id);
    onUpdate({ ...survey, questions: updatedQuestions });
    if (activeQuestionId === id) setActiveQuestionId(null);
  };

  const handleGenerateAI = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const generatedQuestions = await GeminiService.generateSurveyQuestions(aiPrompt);
      onUpdate({
        ...survey,
        questions: [...survey.questions, ...generatedQuestions]
      });
      setAiPrompt('');
    } catch (e) {
      alert("AI Generation failed. Check API Key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const activeQuestion = survey.questions.find(q => q.id === activeQuestionId);

  // --- Helper Components ---

  const QuestionIcon = ({ type }: { type: QuestionType }) => {
      switch(type) {
          case QuestionType.SHORT_TEXT: return <span className="font-serif font-bold text-xs">Aa</span>;
          case QuestionType.LONG_TEXT: return <span className="font-serif font-bold text-xs">¶</span>;
          case QuestionType.MULTIPLE_CHOICE: return <div className="w-3 h-3 rounded-full border-2 border-current"></div>;
          case QuestionType.CHECKBOX: return <div className="w-3 h-3 rounded border-2 border-current"></div>;
          case QuestionType.DROPDOWN: return <Icons.ChevronDown className="w-3 h-3"/>;
          case QuestionType.RATING: return <Icons.Star className="w-3 h-3"/>;
          default: return <span className="text-xs">?</span>;
      }
  };

  const DraggableBlock = ({ type, label, icon: IconComponent }: { type: QuestionType, label: string, icon: any }) => (
      <button 
        onClick={() => addQuestion(type)}
        className="flex flex-col items-center justify-center p-3 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-brand-500 hover:shadow-md hover:-translate-y-0.5 transition-all text-slate-600 hover:text-brand-600 group"
      >
          <div className="w-8 h-8 rounded-lg bg-slate-50 text-slate-500 flex items-center justify-center mb-2 group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
              {IconComponent}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      </button>
  );

  return (
    <div className="flex h-screen bg-surface-50 overflow-hidden font-sans text-slate-800">
      
      {/* 1. Left Sidebar: Toolbox */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col z-30 shadow-sm">
        {/* Nav Header */}
        <div className="p-4 border-b border-slate-100">
            <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-brand-600 transition-colors text-sm font-medium">
                <Icons.ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-8">
            {/* AI Builder */}
            <div>
                 <Label className="mb-3 flex items-center gap-2 text-brand-600"><Icons.Sparkles className="w-3 h-3"/> AI Generation</Label>
                 <div className="bg-gradient-to-br from-brand-50 to-blue-50 rounded-xl p-4 border border-brand-100 shadow-sm">
                    <Textarea 
                        className="bg-white border-brand-200 text-xs mb-3 min-h-[80px]"
                        placeholder="e.g. A feedback survey for a coffee shop..."
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                    />
                    <Button variant="glow" onClick={handleGenerateAI} disabled={isGenerating} className="w-full py-2 text-xs h-9">
                        {isGenerating ? 'Generating...' : 'Generate with AI'}
                    </Button>
                 </div>
            </div>

            {/* Block Library */}
            <div>
                 <Label className="mb-3">Building Blocks</Label>
                 <div className="grid grid-cols-2 gap-3">
                     <DraggableBlock type={QuestionType.SHORT_TEXT} label="Short Text" icon={<span className="font-serif text-lg">Aa</span>} />
                     <DraggableBlock type={QuestionType.LONG_TEXT} label="Long Text" icon={<span className="font-serif text-lg">¶</span>} />
                     <DraggableBlock type={QuestionType.MULTIPLE_CHOICE} label="Choice" icon={<div className="w-4 h-4 rounded-full border-2 border-current"></div>} />
                     <DraggableBlock type={QuestionType.CHECKBOX} label="Checkbox" icon={<div className="w-4 h-4 rounded border-2 border-current"></div>} />
                     <DraggableBlock type={QuestionType.DROPDOWN} label="Dropdown" icon={<Icons.ChevronDown className="w-4 h-4"/>} />
                     <DraggableBlock type={QuestionType.RATING} label="Rating" icon={<Icons.Star className="w-4 h-4"/>} />
                 </div>
            </div>

            {/* Outline (Simplified) */}
            <div>
                <Label className="mb-3">Structure</Label>
                <div className="space-y-1">
                    {survey.questions.map((q, idx) => (
                        <div 
                            key={q.id}
                            onClick={() => setActiveQuestionId(q.id)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm transition-all group ${
                                activeQuestionId === q.id 
                                ? 'bg-slate-100 text-slate-900 font-medium' 
                                : 'text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            <span className="text-xs font-mono text-slate-400 w-4">{idx + 1}</span>
                            <span className="truncate flex-1">{q.title || 'Untitled'}</span>
                            <div className={`w-1.5 h-1.5 rounded-full ${activeQuestionId === q.id ? 'bg-brand-500' : 'bg-transparent group-hover:bg-slate-200'}`}></div>
                        </div>
                    ))}
                    {survey.questions.length === 0 && (
                        <div className="text-xs text-slate-400 italic px-3">No questions yet.</div>
                    )}
                </div>
            </div>
        </div>
      </aside>

      {/* 2. Main Canvas */}
      <main className="flex-1 flex flex-col relative bg-slate-100/50 bg-grid-pattern h-full overflow-hidden">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-white/90 backdrop-blur-sm border-b border-slate-200 z-20 shadow-sm">
             <div className="flex-1 max-w-xl flex items-center gap-4">
                 <input 
                    value={survey.title}
                    onChange={(e) => onUpdate({...survey, title: e.target.value})}
                    className="text-lg font-bold bg-transparent border border-transparent hover:border-slate-200 focus:border-brand-300 focus:bg-white rounded px-2 py-1 -ml-2 text-slate-900 placeholder-slate-400 w-full transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    placeholder="Untitled Survey"
                 />
                 <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border whitespace-nowrap shadow-sm ${
                    survey.status === 'published' 
                    ? 'bg-green-50 text-green-700 border-green-200' 
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${survey.status === 'published' ? 'bg-green-500' : 'bg-slate-400'}`}></div>
                    {survey.status}
                </div>
             </div>
             
             <div className="flex items-center gap-4">
                 <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                     <button className="px-3 py-1.5 rounded-md text-xs font-bold bg-white shadow-sm text-slate-900 border border-slate-200">Editor</button>
                     <button onClick={onPreview} className="px-3 py-1.5 rounded-md text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-white/50 transition-colors">Preview</button>
                 </div>
                 <div className="h-6 w-px bg-slate-200"></div>
                 <Button 
                    onClick={onShare} 
                    variant={survey.status === 'published' ? "white" : "primary"} 
                    className="h-9 px-4 text-xs font-bold"
                 >
                    {survey.status === 'published' ? (
                        <>
                            <Icons.Share className="w-4 h-4 text-brand-600"/> 
                            <span className="text-slate-700">Share Link</span>
                        </>
                    ) : (
                        'Publish & Share'
                    )}
                 </Button>
             </div>
        </header>

        {/* Scrollable Canvas Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-10 flex justify-center pb-32">
            <div className="w-full max-w-3xl space-y-6 animate-fade-in-up">
                 
                 {/* Intro Card */}
                 <div className="bg-white rounded-xl border-t-4 border-brand-600 p-8 shadow-sm border border-slate-200 group hover:shadow-md transition-all">
                     <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">{survey.title || 'Untitled Survey'}</h1>
                     <Textarea 
                        value={survey.description}
                        onChange={(e) => onUpdate({...survey, description: e.target.value})}
                        className="w-full text-slate-600 border-transparent hover:border-slate-200 focus:border-brand-500 bg-transparent hover:bg-slate-50 focus:bg-white text-base resize-none"
                        placeholder="Add a welcoming description to your survey..."
                        rows={2}
                     />
                 </div>

                 {/* Questions List */}
                 {survey.questions.map((q, idx) => (
                     <div 
                        key={q.id}
                        id={`question-${q.id}`}
                        onClick={() => setActiveQuestionId(q.id)}
                        className={`bg-white rounded-xl transition-all duration-300 relative group overflow-hidden ${
                            activeQuestionId === q.id 
                            ? 'shadow-xl ring-1 ring-brand-500/20 translate-y-[-2px] border border-brand-200' 
                            : 'shadow-sm border border-slate-200 hover:shadow-md opacity-80 hover:opacity-100'
                        }`}
                     >
                         {activeQuestionId === q.id && (
                             <div className="absolute top-0 left-0 w-1 h-full bg-brand-500"></div>
                         )}

                         <div className="p-8 pl-10">
                             {/* Question Header */}
                             <div className="flex items-start gap-4 mb-6">
                                 <span className="bg-slate-100 text-slate-500 font-bold text-xs px-2 py-1 rounded h-fit mt-1 border border-slate-200">
                                    {idx + 1}
                                 </span>
                                 <div className="flex-1">
                                     <Input 
                                        value={q.title}
                                        onChange={(e) => updateQuestion(q.id, { title: e.target.value })}
                                        className={`w-full text-lg font-medium border-transparent hover:border-slate-200 focus:border-brand-500 px-3 py-2 transition-colors ${activeQuestionId === q.id ? 'bg-slate-50 focus:bg-white' : 'bg-transparent'}`}
                                        placeholder="Type your question here..."
                                     />
                                 </div>
                             </div>

                             {/* Answer Preview (Visual Only) */}
                             <div className="pl-12 opacity-50 pointer-events-none grayscale select-none">
                                 {q.type === QuestionType.SHORT_TEXT && (
                                     <div className="border-b-2 border-slate-200 py-2 text-slate-400 font-medium text-lg w-2/3">Short answer text</div>
                                 )}
                                 {q.type === QuestionType.LONG_TEXT && (
                                     <div className="border border-slate-200 rounded-lg p-4 h-24 text-slate-400 bg-slate-50 w-full">Long answer text</div>
                                 )}
                                 {(q.type === QuestionType.MULTIPLE_CHOICE || q.type === QuestionType.CHECKBOX || q.type === QuestionType.DROPDOWN) && (
                                     <div className="space-y-3">
                                         {q.options?.map(opt => (
                                             <div key={opt.id} className="flex items-center gap-3">
                                                 <div className={`w-5 h-5 border-2 border-slate-300 bg-white ${q.type === QuestionType.MULTIPLE_CHOICE ? 'rounded-full' : 'rounded'}`}></div>
                                                 <span className="text-slate-600 font-medium">{opt.label}</span>
                                             </div>
                                         ))}
                                     </div>
                                 )}
                                 {q.type === QuestionType.RATING && (
                                     <div className="flex gap-4">
                                         {[1,2,3,4,5].map(i => (
                                            <div key={i} className="flex flex-col items-center gap-1">
                                                <Icons.Star className="w-8 h-8 text-slate-300"/>
                                                <span className="text-xs font-bold text-slate-300">{i}</span>
                                            </div>
                                         ))}
                                     </div>
                                 )}
                             </div>
                         </div>
                         
                         {/* Quick Actions Footer */}
                         {activeQuestionId === q.id && (
                             <div className="bg-slate-50 border-t border-slate-100 p-3 flex justify-between items-center px-6">
                                 <div className="flex items-center gap-4">
                                     <div className="flex items-center gap-2">
                                        <Switch checked={q.required} onChange={(c) => updateQuestion(q.id, { required: c })} />
                                        <span className="text-xs font-bold text-slate-500 uppercase">Required</span>
                                     </div>
                                 </div>
                                 <button onClick={() => deleteQuestion(q.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Delete Question">
                                     <Icons.Trash className="w-4 h-4"/>
                                 </button>
                             </div>
                         )}
                     </div>
                 ))}

                 {/* Empty State */}
                 {survey.questions.length === 0 && (
                     <div className="text-center py-24 bg-white rounded-xl border border-dashed border-slate-300">
                         <div className="w-16 h-16 bg-brand-50 rounded-full mx-auto mb-4 flex items-center justify-center">
                             <Icons.Plus className="w-8 h-8 text-brand-400"/>
                         </div>
                         <h3 className="text-slate-800 font-bold text-lg">Your survey is empty</h3>
                         <p className="text-sm text-slate-500 mb-6">Add questions from the sidebar to get started.</p>
                         <Button onClick={() => addQuestion(QuestionType.MULTIPLE_CHOICE)} variant="outline">Add First Question</Button>
                     </div>
                 )}
                 
                 {/* End Screen Placeholder */}
                 <div className="bg-slate-50 rounded-xl border border-slate-200 p-8 text-center opacity-60">
                     <h3 className="text-slate-800 font-bold mb-1">Thank You Screen</h3>
                     <p className="text-sm text-slate-500">Displayed after submission</p>
                 </div>
            </div>
        </div>
      </main>

      {/* 3. Right Sidebar: Properties */}
      <aside className="w-80 bg-white border-l border-slate-200 z-30 flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
          {activeQuestion ? (
              <>
                <div className="flex border-b border-slate-100">
                    <button 
                        onClick={() => setActiveTab('content')}
                        className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'content' ? 'border-brand-600 text-brand-700 bg-brand-50/50' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                    >
                        Properties
                    </button>
                    <button 
                        onClick={() => setActiveTab('logic')}
                        className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'logic' ? 'border-brand-600 text-brand-700 bg-brand-50/50' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                    >
                        Logic
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                    {activeTab === 'content' && (
                        <div className="space-y-8">
                            <div>
                                <Label>Question Text</Label>
                                <Textarea 
                                    value={activeQuestion.title}
                                    onChange={(e) => updateQuestion(activeQuestion.id, { title: e.target.value })}
                                    rows={3}
                                />
                            </div>
                            
                            {activeQuestion.options && (
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <Label className="mb-0">Choices</Label>
                                        <button 
                                            onClick={() => {
                                                const newOptions = [...activeQuestion.options!, { id: crypto.randomUUID(), label: `Option ${activeQuestion.options!.length + 1}` }];
                                                updateQuestion(activeQuestion.id, { options: newOptions });
                                            }}
                                            className="text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 px-2 py-1 rounded hover:bg-brand-100 transition-colors"
                                        >
                                            + Add Choice
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        {activeQuestion.options.map((opt, idx) => (
                                            <div key={opt.id} className="flex gap-2 items-center">
                                                <div className="cursor-move text-slate-300 hover:text-slate-500"><Icons.Grip className="w-4 h-4"/></div>
                                                <Input 
                                                    value={opt.label}
                                                    onChange={(e) => {
                                                        const newOptions = [...activeQuestion.options!];
                                                        newOptions[idx].label = e.target.value;
                                                        updateQuestion(activeQuestion.id, { options: newOptions });
                                                    }}
                                                    className="py-1.5 text-sm h-9"
                                                />
                                                <button 
                                                    onClick={() => {
                                                        const newOptions = activeQuestion.options!.filter(o => o.id !== opt.id);
                                                        updateQuestion(activeQuestion.id, { options: newOptions });
                                                    }}
                                                    className="text-slate-300 hover:text-red-500 transition-colors"
                                                >
                                                    <Icons.Close className="w-4 h-4"/>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <Label className="mb-3">Configuration</Label>
                                <div className="bg-slate-50 rounded-xl p-4 space-y-4 border border-slate-100">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-sm font-medium text-slate-700 block">Required</span>
                                            <span className="text-xs text-slate-400">Must be answered</span>
                                        </div>
                                        <Switch checked={activeQuestion.required} onChange={(c) => updateQuestion(activeQuestion.id, { required: c })} />
                                    </div>
                                    <div className="h-px bg-slate-200"></div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-sm font-medium text-slate-700 block">Description</span>
                                            <span className="text-xs text-slate-400">Add extra context</span>
                                        </div>
                                        <Switch checked={!!activeQuestion.description} onChange={(c) => updateQuestion(activeQuestion.id, { description: c ? 'Add context here...' : '' })} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'logic' && (
                        <div className="space-y-6">
                            <div className="bg-brand-50 border border-brand-100 rounded-lg p-4 flex gap-3">
                                <div className="mt-1 text-brand-600"><Icons.Workflow className="w-5 h-5"/></div>
                                <div>
                                    <h4 className="text-sm font-bold text-brand-800 mb-1">Branching Logic</h4>
                                    <p className="text-xs text-brand-700 leading-relaxed">
                                        Show this question only when specific conditions are met in previous questions.
                                    </p>
                                </div>
                            </div>
                            
                            <div>
                                <Label>Show this question if...</Label>
                                <Select 
                                    className="text-sm mb-3"
                                    value={activeQuestion.logic?.dependsOnQuestionId || ''}
                                    onChange={(e) => {
                                        const qId = e.target.value;
                                        updateQuestion(activeQuestion.id, { 
                                            logic: qId ? { dependsOnQuestionId: qId, dependsOnOptionId: '' } : undefined 
                                        });
                                    }}
                                >
                                    <option value="">-- Always Visible --</option>
                                    {survey.questions.filter(q => q.id !== activeQuestion.id && q.options).map(q => (
                                        <option key={q.id} value={q.id}>{q.title}</option>
                                    ))}
                                </Select>

                                {activeQuestion.logic?.dependsOnQuestionId && (
                                    <div className="animate-fade-in pl-4 border-l-2 border-brand-200">
                                        <Label>Answer equals...</Label>
                                        <Select
                                            className="text-sm"
                                            value={activeQuestion.logic.dependsOnOptionId}
                                            onChange={(e) => {
                                                updateQuestion(activeQuestion.id, {
                                                    logic: { ...activeQuestion.logic!, dependsOnOptionId: e.target.value }
                                                });
                                            }}
                                        >
                                            <option value="">Select Choice</option>
                                            {survey.questions.find(q => q.id === activeQuestion.logic?.dependsOnQuestionId)?.options?.map(opt => (
                                                <option key={opt.id} value={opt.id}>{opt.label}</option>
                                            ))}
                                        </Select>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
              </>
          ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 bg-slate-50/50">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                      <Icons.Settings className="w-8 h-8 text-slate-300"/>
                  </div>
                  <h3 className="text-slate-600 font-bold mb-1">No Question Selected</h3>
                  <p className="text-sm">Click a question on the canvas to edit properties.</p>
              </div>
          )}
      </aside>
    </div>
  );
};