import React, { useState, useEffect } from 'react';
import { Survey, SurveyResponse } from '../types';
import { StorageService } from '../services/storageService';
import { GeminiService } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Button, Icons, Card } from './UI';

interface AnalyticsProps {
  survey: Survey;
  onBack: () => void;
}

export const Analytics: React.FC<AnalyticsProps> = ({ survey, onBack }) => {
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [summary, setSummary] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        setIsLoadingData(true);
        try {
            const data = await StorageService.getResponses(survey.id);
            setResponses(data);
        } catch (e) {
            console.error("Failed to load responses", e);
        } finally {
            setIsLoadingData(false);
        }
    };
    fetchData();
  }, [survey.id]);

  const generateReport = async () => {
    setIsLoadingAi(true);
    const result = await GeminiService.analyzeResponses(survey.questions, responses);
    setSummary(result);
    setIsLoadingAi(false);
  };

  // Helper to aggregate data for charts
  const getChartData = (questionId: string) => {
    const question = survey.questions.find(q => q.id === questionId);
    if (!question || !['MULTIPLE_CHOICE', 'DROPDOWN', 'RATING', 'CHECKBOX'].includes(question.type)) return null;

    const counts: Record<string, number> = {};
    responses.forEach(r => {
      const answer = r.answers.find(a => a.questionId === questionId)?.value;
      if (Array.isArray(answer)) {
          answer.forEach(v => counts[String(v)] = (counts[String(v)] || 0) + 1);
      } else if (answer) {
          counts[String(answer)] = (counts[String(answer)] || 0) + 1;
      }
    });

    return Object.keys(counts).map(k => ({ name: k, value: counts[k] }));
  };
  
  const COLORS = ['#135E96', '#36a8f1', '#7cc5f8', '#bae0fd', '#e0effe', '#94a3b8'];

  if (isLoadingData) {
      return (
          <div className="min-h-screen p-8 bg-surface-50 flex items-center justify-center">
              <div className="flex items-center gap-2 text-slate-500">
                  <div className="w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                  Loading data...
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen p-8 bg-surface-50 font-sans">
       <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-4">
                <Button variant="outline" onClick={onBack} className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                    <Icons.ArrowLeft className="w-5 h-5"/>
                </Button>
                <div>
                    <h1 className="text-3xl font-display font-bold text-slate-900">{survey.title}</h1>
                    <p className="text-slate-500">Analytics Dashboard &bull; {responses.length} responses</p>
                </div>
             </div>
             <Button onClick={generateReport} disabled={isLoadingAi || responses.length === 0} className="gap-2">
                 <Icons.Sparkles className="w-4 h-4" /> {isLoadingAi ? 'Analyzing...' : 'Generate AI Report'}
             </Button>
          </div>

          {/* AI Summary Card */}
          {summary && (
              <div className="bg-gradient-to-r from-brand-700 to-brand-600 p-8 rounded-2xl shadow-lg text-white relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                   <h3 className="text-xl font-bold mb-4 flex items-center gap-2 relative z-10">
                       <Icons.Sparkles className="w-5 h-5"/> AI Executive Summary
                   </h3>
                   <div className="prose prose-invert max-w-none text-brand-50 leading-relaxed whitespace-pre-wrap relative z-10 text-lg">
                      {summary}
                   </div>
              </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {survey.questions.map((q, idx) => {
                  const data = getChartData(q.id);
                  if (!data) return null;

                  return (
                      <Card key={q.id} className="p-6">
                          <div className="flex items-start gap-4 mb-6">
                              <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2 py-1 rounded">{idx+1}</span>
                              <h4 className="text-slate-800 font-bold text-lg leading-tight">{q.title}</h4>
                          </div>
                          
                          <div className="h-64 w-full">
                              <ResponsiveContainer width="100%" height="100%">
                                  {q.type === 'RATING' ? (
                                      <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                          <XAxis dataKey="name" stroke="#94a3b8" tick={{fontSize: 12}} />
                                          <YAxis stroke="#94a3b8" tick={{fontSize: 12}} allowDecimals={false} />
                                          <Tooltip 
                                            cursor={{fill: '#f1f5f9'}}
                                            contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} 
                                          />
                                          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                              {data.map((entry, index) => (
                                                  <Cell key={`cell-${index}`} fill={COLORS[0]} />
                                              ))}
                                          </Bar>
                                      </BarChart>
                                  ) : (
                                      <PieChart>
                                          <Pie
                                              data={data}
                                              innerRadius={60}
                                              outerRadius={80}
                                              paddingAngle={2}
                                              dataKey="value"
                                          >
                                              {data.map((entry, index) => (
                                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                              ))}
                                          </Pie>
                                          <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                                          <Legend verticalAlign="bottom" height={36}/>
                                      </PieChart>
                                  )}
                              </ResponsiveContainer>
                          </div>
                      </Card>
                  );
              })}
          </div>
       </div>
    </div>
  );
};