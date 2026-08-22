import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { OfficialVsLoreModal } from './components/OfficialVsLoreModal';
import { LandingPage } from './components/LandingPage';
import { ExploreLore } from './components/ExploreLore';
import { AskCampusLore } from './components/AskCampusLore';
import { MyHandover } from './components/MyHandover';
import { ShareExperience } from './components/ShareExperience';
import { WishTheyKnew } from './components/WishTheyKnew';
import { Dashboard } from './components/Dashboard';

import {
  StudentExperience,
  ConsensusPattern,
  ConflictAlert,
  OfficialNotice,
  WishTheyKnewItem,
  HandoverReport,
  HandoverRequest,
  AIChatResponse,
  ExtractedInsight,
} from './types';

import {
  INITIAL_EXPERIENCES,
  MOCK_CONSENSUS_PATTERNS,
  MOCK_CONFLICT_ALERTS,
  MOCK_OFFICIAL_NOTICES,
  MOCK_WISH_THEY_KNEW,
} from './data/mockLore';

import { getUserSessionId } from './utils/session';
import {
  answerCampusQueryWithAI,
  generateHandoverWithAI,
  extractInsightsWithAI,
} from './services/aiService';

// Base API URL for when frontend is deployed on Vercel and backend is on another service
const API_BASE_URL = (((import.meta as any).env?.VITE_API_BASE_URL as string) || '').replace(/\/$/, '');

export function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [targetQuery, setTargetQuery] = useState<string>('');
  const [isOfficialModalOpen, setIsOfficialModalOpen] = useState<boolean>(false);

  // Core Data States with SWR Local Caching for 0ms initial render
  const [experiences, setExperiences] = useState<StudentExperience[]>(() => {
    try {
      const cached = localStorage.getItem('campuslore_cached_experiences');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_EXPERIENCES;
  });

  const [consensusPatterns, setConsensusPatterns] = useState<ConsensusPattern[]>(() => {
    try {
      const cached = localStorage.getItem('campuslore_cached_consensus');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return MOCK_CONSENSUS_PATTERNS;
  });

  const [conflictAlerts, setConflictAlerts] = useState<ConflictAlert[]>(() => {
    try {
      const cached = localStorage.getItem('campuslore_cached_conflicts');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return MOCK_CONFLICT_ALERTS;
  });

  const [officialNotices, setOfficialNotices] = useState<OfficialNotice[]>(() => {
    try {
      const cached = localStorage.getItem('campuslore_cached_notices');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return MOCK_OFFICIAL_NOTICES;
  });

  const [wishItems, setWishItems] = useState<WishTheyKnewItem[]>(() => {
    try {
      const cached = localStorage.getItem('campuslore_cached_wish');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return MOCK_WISH_THEY_KNEW;
  });

  // User Local Storage Persistence (Saved Items)
  const [savedExperienceIds, setSavedExperienceIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('campuslore_saved_exp_ids');
      return stored ? JSON.parse(stored) : ['exp-dbms-1', 'exp-dsa-1'];
    } catch {
      return ['exp-dbms-1', 'exp-dsa-1'];
    }
  });

  const [savedHandovers, setSavedHandovers] = useState<HandoverReport[]>(() => {
    try {
      const stored = localStorage.getItem('campuslore_saved_handovers');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Fetch initial data from Express backend
  useEffect(() => {
    async function loadData() {
      try {
        const [expRes, consensusRes, noticesRes, wishRes] = await Promise.allSettled([
          fetch(`${API_BASE_URL}/api/experiences`).then(r => r.ok ? r.json() : Promise.reject(r.status)),
          fetch(`${API_BASE_URL}/api/consensus`).then(r => r.ok ? r.json() : Promise.reject(r.status)),
          fetch(`${API_BASE_URL}/api/official-notices`).then(r => r.ok ? r.json() : Promise.reject(r.status)),
          fetch(`${API_BASE_URL}/api/wish-they-knew`).then(r => r.ok ? r.json() : Promise.reject(r.status)),
        ]);

        if (expRes.status === 'fulfilled' && Array.isArray(expRes.value)) {
          setExperiences(expRes.value);
          try { localStorage.setItem('campuslore_cached_experiences', JSON.stringify(expRes.value)); } catch {}
        }
        if (consensusRes.status === 'fulfilled' && consensusRes.value) {
          if (consensusRes.value.patterns) {
            setConsensusPatterns(consensusRes.value.patterns);
            try { localStorage.setItem('campuslore_cached_consensus', JSON.stringify(consensusRes.value.patterns)); } catch {}
          }
          if (consensusRes.value.conflicts) {
            setConflictAlerts(consensusRes.value.conflicts);
            try { localStorage.setItem('campuslore_cached_conflicts', JSON.stringify(consensusRes.value.conflicts)); } catch {}
          }
        }
        if (noticesRes.status === 'fulfilled' && Array.isArray(noticesRes.value)) {
          setOfficialNotices(noticesRes.value);
          try { localStorage.setItem('campuslore_cached_notices', JSON.stringify(noticesRes.value)); } catch {}
        }
        if (wishRes.status === 'fulfilled' && Array.isArray(wishRes.value)) {
          setWishItems(wishRes.value);
          try { localStorage.setItem('campuslore_cached_wish', JSON.stringify(wishRes.value)); } catch {}
        }
      } catch (e) {
        console.warn('Backend fetch fallback to seed data', e);
      }
    }
    loadData();
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('campuslore_saved_exp_ids', JSON.stringify(savedExperienceIds));
    } catch (e) {
      console.error(e);
    }
  }, [savedExperienceIds]);

  useEffect(() => {
    try {
      localStorage.setItem('campuslore_saved_handovers', JSON.stringify(savedHandovers));
    } catch (e) {
      console.error(e);
    }
  }, [savedHandovers]);

  // Handler for navigation with query
  const handleNavigate = (tab: string, queryOrSubject?: string) => {
    if (queryOrSubject) {
      setTargetQuery(queryOrSubject);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Voting handler with toggle (add/remove)
  const handleVote = async (id: string, type: 'upvote' | 'helpful', action: 'add' | 'remove') => {
    const delta = action === 'add' ? 1 : -1;
    // Optimistic UI update
    setExperiences(prev => prev.map(exp => {
      if (exp.id === id) {
        return {
          ...exp,
          upvotes: type === 'upvote' ? Math.max(0, (exp.upvotes || 0) + delta) : exp.upvotes,
          helpfulCount: type === 'helpful' ? Math.max(0, (exp.helpfulCount || 0) + delta) : exp.helpfulCount,
        };
      }
      return exp;
    }));

    try {
      await fetch(`${API_BASE_URL}/api/experiences/${id}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, action }),
      });
    } catch (err) {
      console.error('Vote sync failed:', err);
    }
  };

  // Toggle bookmark save
  const handleToggleSaveExp = (id: string) => {
    setSavedExperienceIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Save generated handover
  const handleSaveHandover = (report: HandoverReport) => {
    setSavedHandovers(prev => {
      const exists = prev.some(h => h.id === report.id);
      if (exists) return prev;
      return [report, ...prev];
    });
  };

  // Remove saved handover
  const handleRemoveSavedHandover = (id: string) => {
    setSavedHandovers(prev => prev.filter(h => h.id !== id));
  };

  // Ask AI endpoint client with instant grounded local fallback
  const handleAskAI = async (query: string): Promise<AIChatResponse> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Backend API /api/ask unavailable, using grounded synthesis engine:', e);
    }
    // Instant, reliable grounded synthesis from live experiences dataset
    return answerCampusQueryWithAI(query, experiences);
  };

  // Live extract endpoint client with grounded fallback
  const handleLiveExtract = async (content: string, subject: string, category: string, situation?: string): Promise<ExtractedInsight> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, subject, category, situation }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Backend API /api/extract unavailable, using local extractor:', e);
    }
    return extractInsightsWithAI(content, subject, category, situation);
  };

  // Submit new experience (with stable contributorSessionId)
  const handleSubmitExperience = async (expData: Partial<StudentExperience>): Promise<StudentExperience> => {
    const sessionId = getUserSessionId();
    const payload = {
      ...expData,
      contributorSessionId: sessionId,
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/experiences`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        setExperiences(prev => [created, ...prev]);
        return created;
      }
    } catch (e) {
      console.warn('Backend experience submission fallback to local state', e);
    }

    // Local client fallback if backend is offline
    const localNew: StudentExperience = {
      id: `exp-${Date.now()}`,
      subject: payload.subject || 'General',
      category: (payload.category as any) || 'Academics',
      situation: payload.situation || '',
      content: payload.content || '',
      advice: payload.advice || '',
      wishKnewEarlier: payload.wishKnewEarlier,
      authorCourse: payload.authorCourse || 'MCA',
      authorYear: payload.authorYear || 1,
      authorSemester: payload.authorSemester || 1,
      authorName: payload.authorName,
      isAnonymous: payload.isAnonymous ?? true,
      contributorSessionId: sessionId,
      upvotes: 0,
      helpfulCount: 0,
      qualityScore: 100,
      dateSubmitted: new Date().toISOString().split('T')[0],
      extractedInsights: payload.extractedInsights || {
        subject: payload.subject || 'General',
        difficulty: 'Medium',
        commonChallenge: 'Managing semester timeline',
        recommendedPrep: 'Review past syllabus and notes',
        commonMistake: 'Starting preparation late',
        keyAdvice: payload.advice || 'Follow course syllabus systematically',
        usefulResources: ['Course syllabus', 'Senior notes'],
        experienceType: payload.category || 'General',
        tags: [payload.subject || 'General', payload.category || 'Academics'],
      },
    };
    setExperiences(prev => [localNew, ...prev]);
    return localNew;
  };

  // Generate handover client with grounded fallback
  const handleGenerateHandover = async (req: HandoverRequest): Promise<HandoverReport> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/handover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Backend API /api/handover unavailable, using local handover generator:', e);
    }
    return generateHandoverWithAI(req, experiences);
  };

  const sessionId = getUserSessionId();
  const myContributions = experiences.filter(e => e.contributorSessionId === sessionId);
  const savedExperiencesList = experiences.filter(e => savedExperienceIds.includes(e.id));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-100 selection:text-slate-900">
      
      {/* Official vs Lore Educational Modal */}
      <OfficialVsLoreModal
        isOpen={isOfficialModalOpen}
        onClose={() => setIsOfficialModalOpen(false)}
      />

      {/* Main Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenOfficialGuide={() => setIsOfficialModalOpen(true)}
        totalExperiences={experiences.length}
      />

      {/* Main App Content Viewport */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <LandingPage
            onNavigate={handleNavigate}
            consensusPatterns={consensusPatterns}
            totalExperiencesCount={experiences.length}
            onOpenOfficialGuide={() => setIsOfficialModalOpen(true)}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreLore
            experiences={experiences}
            consensusPatterns={consensusPatterns}
            conflictAlerts={conflictAlerts}
            officialNotices={officialNotices}
            onVote={handleVote}
            savedExperienceIds={savedExperienceIds}
            onToggleSave={handleToggleSaveExp}
            onAskAboutSubject={(subj) => handleNavigate('ask', `What should I know before starting ${subj}?`)}
          />
        )}

        {activeTab === 'ask' && (
          <AskCampusLore
            initialQuery={targetQuery}
            onAsk={handleAskAI}
            allExperiences={experiences}
          />
        )}

        {activeTab === 'handover' && (
          <MyHandover
            onGenerate={handleGenerateHandover}
            savedHandovers={savedHandovers}
            onSaveHandover={handleSaveHandover}
          />
        )}

        {activeTab === 'wish' && (
          <WishTheyKnew
            items={wishItems}
            onNavigateToAsk={(subj) => handleNavigate('ask', subj)}
          />
        )}

        {activeTab === 'share' && (
          <ShareExperience
            onSubmit={handleSubmitExperience}
            onLiveExtract={handleLiveExtract}
            onSuccess={(newExp) => {
              // experience is added and will show in Dashboard and Explore
            }}
          />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            savedExperiences={savedExperiencesList}
            savedHandovers={savedHandovers}
            myContributions={myContributions}
            totalExperiences={experiences.length}
            onRemoveSavedExp={handleToggleSaveExp}
            onRemoveSavedHandover={handleRemoveSavedHandover}
            onNavigate={handleNavigate}
            consensusPatterns={consensusPatterns}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10 mt-auto">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-xs">
                CL
              </div>
              <span className="font-bold text-slate-900">CampusLore</span>
              <span className="text-xs text-slate-500">— "What seniors learned the hard way, juniors don't have to."</span>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
              <button onClick={() => setIsOfficialModalOpen(true)} className="hover:text-slate-900">
                Official vs Lore Policy
              </button>
              <button onClick={() => handleNavigate('explore')} className="hover:text-slate-900">
                Browse Knowledge
              </button>
              <button onClick={() => handleNavigate('handover')} className="hover:text-slate-900">
                Generate Handover
              </button>
              <button onClick={() => handleNavigate('share')} className="hover:text-slate-900">
                Contribute Lore
              </button>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <p>
              CampusLore AI Institutional Memory Engine. Student experiences are peer guidance and do not replace authoritative college notices.
            </p>
            <p>
              Built with Google Gemini & Express.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
