import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { INITIAL_EXPERIENCES, MOCK_CONSENSUS_PATTERNS, MOCK_CONFLICT_ALERTS, MOCK_WISH_THEY_KNEW, MOCK_OFFICIAL_NOTICES } from './src/data/mockLore';
import { extractInsightsWithAI, answerCampusQueryWithAI, generateHandoverWithAI } from './server/geminiService';
import { StudentExperience, HandoverRequest } from './src/types';

dotenv.config();

// In-memory persistent database for the applet session
let experiencesDatabase: StudentExperience[] = [...INITIAL_EXPERIENCES];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // CORS middleware for separate frontend deployment (e.g. Vercel)
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  app.use(express.json());

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), totalExperiences: experiencesDatabase.length });
  });

  // Get statistics
  app.get('/api/stats', (req, res) => {
    const totalReports = experiencesDatabase.length;
    const subjectsCount = new Set(experiencesDatabase.map(e => e.subject)).size;
    const totalConsensus = MOCK_CONSENSUS_PATTERNS.length;
    const totalConflicts = MOCK_CONFLICT_ALERTS.length;
    const totalHelpfulVotes = experiencesDatabase.reduce((acc, curr) => acc + (curr.helpfulCount || 0), 0);
    const totalUpvotes = experiencesDatabase.reduce((acc, curr) => acc + (curr.upvotes || 0), 0);

    res.json({
      totalReports,
      subjectsCount,
      totalConsensus,
      totalConflicts,
      totalHelpfulVotes,
      totalUpvotes,
    });
  });

  // Get student experiences with filtering & search
  app.get('/api/experiences', (req, res) => {
    const { subject, category, search, course, sort } = req.query;

    let filtered = [...experiencesDatabase];

    if (subject && typeof subject === 'string' && subject !== 'All') {
      filtered = filtered.filter(e => e.subject.toLowerCase() === subject.toLowerCase());
    }

    if (category && typeof category === 'string' && category !== 'All') {
      filtered = filtered.filter(e => e.category.toLowerCase() === category.toLowerCase());
    }

    if (course && typeof course === 'string' && course !== 'All') {
      filtered = filtered.filter(e => e.authorCourse.toLowerCase().includes(course.toLowerCase()));
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      filtered = filtered.filter(e =>
        e.subject.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.advice.toLowerCase().includes(q) ||
        e.situation.toLowerCase().includes(q) ||
        e.extractedInsights.commonChallenge.toLowerCase().includes(q) ||
        e.extractedInsights.commonMistake.toLowerCase().includes(q)
      );
    }

    if (sort === 'upvotes') {
      filtered.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
    } else if (sort === 'helpful') {
      filtered.sort((a, b) => (b.helpfulCount || 0) - (a.helpfulCount || 0));
    } else {
      // default newest
      filtered.sort((a, b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime());
    }

    res.json(filtered);
  });

  // Add new student experience
  app.post('/api/experiences', async (req, res) => {
    try {
      const {
        authorName,
        isAnonymous,
        authorCourse,
        authorYear,
        authorSemester,
        subject,
        situation,
        content,
        whatWentWell,
        whatWentWrong,
        wishKnewEarlier,
        advice,
        resourceLinks,
        category,
        contributorSessionId,
      } = req.body;

      if (!subject || !content || !advice) {
        return res.status(400).json({ error: 'Subject, experience content, and advice are required.' });
      }

      // Automatically extract insights with AI
      const extractedInsights = await extractInsightsWithAI(
        content + (whatWentWrong ? ` What went wrong: ${whatWentWrong}.` : '') + (advice ? ` Advice: ${advice}` : ''),
        subject,
        category || 'Academics',
        situation
      );

      const newExperience: StudentExperience = {
        id: `exp-${Date.now()}`,
        authorName: isAnonymous ? undefined : (authorName || 'Campus Contributor'),
        isAnonymous: !!isAnonymous,
        authorCourse: authorCourse || 'MCA',
        authorYear: Number(authorYear) || 2,
        authorSemester: Number(authorSemester) || 2,
        subject,
        situation: situation || 'Coursework & semester learning',
        content,
        whatWentWell,
        whatWentWrong,
        wishKnewEarlier,
        advice,
        resourceLinks: resourceLinks || [],
        category: category || 'Academics',
        dateSubmitted: new Date().toISOString().split('T')[0],
        upvotes: 1,
        helpfulCount: 1,
        qualityScore: 90,
        contributorSessionId: contributorSessionId || undefined,
        extractedInsights,
      };

      experiencesDatabase.unshift(newExperience);
      res.status(201).json(newExperience);
    } catch (err: any) {
      console.error('Error creating experience:', err);
      res.status(500).json({ error: 'Failed to record student experience.' });
    }
  });

  // Upvote or mark helpful (toggle support with action add/remove)
  app.post('/api/experiences/:id/vote', (req, res) => {
    const { id } = req.params;
    const { type, action } = req.body; // type: 'upvote' | 'helpful', action?: 'add' | 'remove'

    const exp = experiencesDatabase.find(e => e.id === id);
    if (!exp) {
      return res.status(404).json({ error: 'Experience not found' });
    }

    const delta = action === 'remove' ? -1 : 1;

    if (type === 'helpful') {
      exp.helpfulCount = Math.max(0, (exp.helpfulCount || 0) + delta);
    } else {
      exp.upvotes = Math.max(0, (exp.upvotes || 0) + delta);
    }

    res.json({ id: exp.id, upvotes: exp.upvotes, helpfulCount: exp.helpfulCount });
  });

  // Live AI Experience Extraction endpoint
  app.post('/api/extract', async (req, res) => {
    try {
      const { content, subject, category, situation } = req.body;
      if (!content) {
        return res.status(400).json({ error: 'Content is required for AI extraction.' });
      }

      const insights = await extractInsightsWithAI(content, subject || 'General', category || 'Academics', situation);
      res.json(insights);
    } catch (err: any) {
      res.status(500).json({ error: 'Extraction failed', details: err.message });
    }
  });

  // Consensus Patterns & Conflict Alerts
  app.get('/api/consensus', (req, res) => {
    const { subject } = req.query;
    let patterns = [...MOCK_CONSENSUS_PATTERNS];
    let conflicts = [...MOCK_CONFLICT_ALERTS];

    if (subject && typeof subject === 'string' && subject !== 'All') {
      patterns = patterns.filter(p => p.subject.toLowerCase() === subject.toLowerCase());
      conflicts = conflicts.filter(c => c.subject.toLowerCase() === subject.toLowerCase());
    }

    res.json({ patterns, conflicts });
  });

  // Ask CampusLore (AI Question Answering & Knowledge Synthesis)
  app.post('/api/ask', async (req, res) => {
    try {
      const { query } = req.body;
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: 'Query is required.' });
      }

      const response = await answerCampusQueryWithAI(query, experiencesDatabase);
      res.json(response);
    } catch (err: any) {
      console.error('Ask error:', err);
      res.status(500).json({ error: 'Failed to process question with AI' });
    }
  });

  // Personalized Campus Handover
  app.post('/api/handover', async (req, res) => {
    try {
      const handoverReq: HandoverRequest = req.body;
      if (!handoverReq.course || !handoverReq.subjects || handoverReq.subjects.length === 0) {
        return res.status(400).json({ error: 'Course and at least one subject are required.' });
      }

      const handoverReport = await generateHandoverWithAI(handoverReq, experiencesDatabase);
      res.json(handoverReport);
    } catch (err: any) {
      console.error('Handover generation error:', err);
      res.status(500).json({ error: 'Failed to generate personalized campus handover' });
    }
  });

  // What Seniors Wish They Knew
  app.get('/api/wish-they-knew', (req, res) => {
    const { category } = req.query;
    let list = [...MOCK_WISH_THEY_KNEW];
    if (category && typeof category === 'string' && category !== 'All') {
      list = list.filter(item => item.category.toLowerCase() === category.toLowerCase());
    }
    res.json(list);
  });

  // Official College Notices
  app.get('/api/official-notices', (req, res) => {
    res.json(MOCK_OFFICIAL_NOTICES);
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusLore server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
