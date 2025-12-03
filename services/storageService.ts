
import { createClient } from '@supabase/supabase-js';
import { Survey, SurveyResponse } from '../types';

const SUPABASE_URL = 'https://zautsqgrkozfikgasiew.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InphdXRzcWdya296ZmlrZ2FzaWV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ2NTYwMTMsImV4cCI6MjA4MDIzMjAxM30.JNDwuDw7LnZUbt7YFL6IufjwZmOTUuTz757xJmHygRg';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const LOCAL_STORAGE_KEYS = {
  SURVEYS: 'survey_moodle_surveys',
  RESPONSES: 'survey_moodle_responses',
};

// Helper to map DB columns (snake_case) to App types (camelCase)
const mapSurveyFromDB = (data: any): Survey => ({
  id: data.id,
  title: data.title || 'Untitled Survey',
  description: data.description || '',
  questions: data.questions || [],
  settings: data.settings || { isAnonymous: false, allowMultipleResponses: false },
  createdAt: data.created_at || new Date().toISOString(),
  updatedAt: data.updated_at || new Date().toISOString(),
  status: (data.status as 'draft' | 'published' | 'closed') || 'draft',
  responsesCount: data.responses_count || 0,
});

const mapResponseFromDB = (data: any): SurveyResponse => ({
  id: data.id,
  surveyId: data.survey_id,
  submittedAt: data.submitted_at,
  answers: data.answers || [],
  respondentId: data.respondent_id
});

// --- Local Storage Helpers ---
const getLocalSurveys = (): Survey[] => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.SURVEYS) || '[]');
  } catch {
    return [];
  }
};

const saveLocalSurveys = (surveys: Survey[]) => {
  localStorage.setItem(LOCAL_STORAGE_KEYS.SURVEYS, JSON.stringify(surveys));
};

const getLocalResponses = (surveyId: string): SurveyResponse[] => {
  try {
    const all = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.RESPONSES) || '[]');
    return all.filter((r: SurveyResponse) => r.surveyId === surveyId);
  } catch {
    return [];
  }
};

const saveLocalResponse = (response: SurveyResponse) => {
  const all = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.RESPONSES) || '[]');
  all.push(response);
  localStorage.setItem(LOCAL_STORAGE_KEYS.RESPONSES, JSON.stringify(all));
  
  // Update local survey count
  const surveys = getLocalSurveys();
  const idx = surveys.findIndex(s => s.id === response.surveyId);
  if (idx !== -1) {
    surveys[idx].responsesCount = (surveys[idx].responsesCount || 0) + 1;
    saveLocalSurveys(surveys);
  }
};

export const StorageService = {
  getSurveys: async (): Promise<Survey[]> => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;

      // If logged in, get user's surveys. If not, only get local (or public ones if we wanted to support public view)
      // Note: RLS policies will enforce this automatically, but explicitly filtering ensures we don't get 401s if we try to fetch all
      
      const { data, error } = await supabase
        .from('surveys')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) {
        // console.warn('Supabase fetch failed (using local storage):', error.message);
        throw error;
      }
      return data ? data.map(mapSurveyFromDB) : [];
    } catch (e) {
      return getLocalSurveys();
    }
  },

  getPublicSurvey: async (id: string): Promise<Survey | null> => {
     try {
         const { data, error } = await supabase
            .from('surveys')
            .select('*')
            .eq('id', id)
            .single();
         
         if (error) throw error;
         return data ? mapSurveyFromDB(data) : null;
     } catch (e) {
         // Fallback to local
         return getLocalSurveys().find(s => s.id === id) || null;
     }
  },

  saveSurvey: async (survey: Survey): Promise<void> => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const user_id = sessionData?.session?.user?.id;

      const dbPayload: any = {
        id: survey.id,
        title: survey.title,
        description: survey.description,
        questions: survey.questions,
        settings: survey.settings,
        status: survey.status,
        responses_count: survey.responsesCount,
        updated_at: new Date().toISOString(),
        created_at: survey.createdAt,
      };

      if (user_id) {
          dbPayload.user_id = user_id;
      }

      const { error } = await supabase
        .from('surveys')
        .upsert(dbPayload);

      if (error) throw error;
      
      // Also sync to local for backup
      const local = getLocalSurveys();
      const existingIdx = local.findIndex(s => s.id === survey.id);
      if (existingIdx >= 0) {
        local[existingIdx] = survey;
      } else {
        local.push(survey);
      }
      saveLocalSurveys(local);

    } catch (error: any) {
      console.warn('Supabase save failed (using local storage):', error.message || error);
      // Fallback
      const local = getLocalSurveys();
      const existingIdx = local.findIndex(s => s.id === survey.id);
      if (existingIdx >= 0) {
        local[existingIdx] = survey;
      } else {
        local.push(survey);
      }
      saveLocalSurveys(local);
    }
  },

  deleteSurvey: async (id: string): Promise<void> => {
    try {
      // We rely on ON DELETE CASCADE in the database to remove responses.
      // This is safer than manually deleting responses which might trigger RLS errors if the user doesn't have explicit DELETE permission on responses table.
      
      const { error } = await supabase
        .from('surveys')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      // Local sync
      const local = getLocalSurveys().filter(s => s.id !== id);
      saveLocalSurveys(local);
    } catch (error: any) {
      console.warn('Supabase delete failed (using local storage):', error.message || error);
      const local = getLocalSurveys().filter(s => s.id !== id);
      saveLocalSurveys(local);
    }
  },

  getResponses: async (surveyId: string): Promise<SurveyResponse[]> => {
    try {
      const { data, error } = await supabase
        .from('responses')
        .select('*')
        .eq('survey_id', surveyId);

      if (error) throw error;
      return data ? data.map(mapResponseFromDB) : [];
    } catch (error: any) {
      console.warn('Supabase response fetch failed (using local storage):', error.message || error);
      return getLocalResponses(surveyId);
    }
  },

  saveResponse: async (response: SurveyResponse): Promise<void> => {
    try {
      // 1. Insert the response
      const { error: insertError } = await supabase
        .from('responses')
        .insert({
          id: response.id,
          survey_id: response.surveyId,
          answers: response.answers,
          submitted_at: response.submittedAt,
          respondent_id: response.respondentId
        });

      if (insertError) throw insertError;

      // 2. Update the survey count
      // We ignore error here as it's secondary
      const { count } = await supabase
          .from('responses')
          .select('*', { count: 'exact', head: true })
          .eq('survey_id', response.surveyId);

      if (count !== null) {
          await supabase
              .from('surveys')
              .update({ responses_count: count })
              .eq('id', response.surveyId);
      }
      
      // Local sync
      saveLocalResponse(response);

    } catch (error: any) {
      console.warn('Supabase response save failed (using local storage):', error.message || error);
      saveLocalResponse(response);
    }
  }
};
