import { supabase } from './supabaseClient';
import { saveSession, saveUser, clearSession } from '../utils/storage';

// Update this to your Flask backend URL
const FLASK_BASE_URL = 'http://localhost:5000';

// ─── Auth ────────────────────────────────────────────────────────────────────

export const signUp = async (email, password, fullName) => {
  try {
    // DUMMY: simulate signup
    const dummyUser = {
      id: 'dummy-user-001',
      email,
      fullName,
      avatar: null,
      joinedDate: new Date().toISOString(),
      totalScans: 0,
      gradeBreakdown: { A: 0, B: 0, C: 0, Reject: 0 },
    };
    const dummySession = { token: 'dummy-token-001', user: dummyUser };
    await saveSession(dummySession);
    await saveUser(dummyUser);
    return { success: true, user: dummyUser, session: dummySession };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const signIn = async (email, password) => {
  try {
    // DUMMY: simulate login — accept any credentials
    const dummyUser = {
      id: 'dummy-user-001',
      email,
      fullName: 'John Kamau',
      avatar: null,
      joinedDate: '2024-01-15T00:00:00Z',
      totalScans: 47,
      gradeBreakdown: { A: 22, B: 15, C: 7, Reject: 3 },
    };
    const dummySession = { token: 'dummy-token-001', user: dummyUser };
    await saveSession(dummySession);
    await saveUser(dummyUser);
    return { success: true, user: dummyUser, session: dummySession };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const signOut = async () => {
  try {
    await clearSession();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ─── Scan / Classification ────────────────────────────────────────────────────

export const classifyImage = async (imageUri) => {
  try {
    // DUMMY: simulate ML classification
    await new Promise((resolve) => setTimeout(resolve, 2000)); // simulate processing

    const grades = ['Grade A', 'Grade B', 'Grade C', 'Reject'];
    const qualities = ['Premium', 'Standard', 'Substandard', 'Rejected'];
    const randomIdx = Math.floor(Math.random() * 4);
    const moisture = (12 + Math.random() * 8).toFixed(1);
    const purity = (80 + Math.random() * 20).toFixed(1);
    const brokenKernels = (Math.random() * 15).toFixed(1);
    const foreignMatter = (Math.random() * 3).toFixed(1);
    const confidence = (75 + Math.random() * 25).toFixed(1);

    return {
      success: true,
      result: {
        id: `scan-${Date.now()}`,
        grade: grades[randomIdx],
        quality: qualities[randomIdx],
        confidence: parseFloat(confidence),
        moisture: parseFloat(moisture),
        purity: parseFloat(purity),
        brokenKernels: parseFloat(brokenKernels),
        foreignMatter: parseFloat(foreignMatter),
        timestamp: new Date().toISOString(),
        imageUri,
        recommendation:
          randomIdx === 0
            ? 'Excellent quality. Suitable for export and premium markets.'
            : randomIdx === 1
            ? 'Good quality. Suitable for domestic market sale.'
            : randomIdx === 2
            ? 'Below standard. Consider further drying or cleaning.'
            : 'Does not meet minimum standards. Not recommended for human consumption.',
      },
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// ─── History ──────────────────────────────────────────────────────────────────

export const getHistory = async (userId) => {
  try {
    // DUMMY: 6 months of scan history
    const now = new Date();
    const history = [];

    const grades = ['Grade A', 'Grade B', 'Grade C', 'Reject'];
    const gradeColors = {
      'Grade A': '#27ae60',
      'Grade B': '#2980b9',
      'Grade C': '#e67e22',
      Reject: '#c0392b',
    };

    for (let i = 0; i < 24; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - Math.floor(Math.random() * 180));
      const grade = grades[Math.floor(Math.random() * 4)];
      history.push({
        id: `hist-${i}`,
        grade,
        gradeColor: gradeColors[grade],
        confidence: parseFloat((75 + Math.random() * 25).toFixed(1)),
        moisture: parseFloat((12 + Math.random() * 8).toFixed(1)),
        purity: parseFloat((80 + Math.random() * 20).toFixed(1)),
        timestamp: date.toISOString(),
        imageUri: null,
      });
    }

    history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Monthly summary for chart
    const monthlySummary = generateMonthlySummary(history);

    return { success: true, history, monthlySummary };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const generateMonthlySummary = (history) => {
  const months = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    const monthScans = history.filter((h) => {
      const hd = new Date(h.timestamp);
      return hd.getMonth() === d.getMonth() && hd.getFullYear() === d.getFullYear();
    });
    months.push({
      month: label,
      total: monthScans.length,
      gradeA: monthScans.filter((s) => s.grade === 'Grade A').length,
      gradeB: monthScans.filter((s) => s.grade === 'Grade B').length,
      gradeC: monthScans.filter((s) => s.grade === 'Grade C').length,
      reject: monthScans.filter((s) => s.grade === 'Reject').length,
    });
  }
  return months;
};

export const getRecentScans = async (userId, limit = 3) => {
  try {
    const { success, history } = await getHistory(userId);
    if (!success) return { success: false, error: 'Failed to fetch history' };
    return { success: true, scans: history.slice(0, limit) };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
