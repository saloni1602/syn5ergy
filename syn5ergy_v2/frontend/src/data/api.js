/**
 * Syn5ergy v2 - Centralized Simulation Transport & State Management Layer
 * Features real-time state synchronization, automatic timeline logging, 
 * network request timeouts, and context-aware chat payload serialization.
 */

const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

function getToken() {
  return localStorage.getItem('syn5ergy_token');
}

// ─── CHANGE 2: CENTRALIZED INCIDENT STATE OBJECT (SOURCE OF TRUTH) ──────────
export const incidentState = {
  phase: 'detection',
  score: 0,
  timeline: [],
  metrics: {
    error_rate: 0,
    p95_latency: 0,
    db_connections: 0,
    cpu: 0
  },
  discoveries: [],
  escalations: [],
  successfulActions: [],
  failedActions: []
};

// ─── CHANGE 3: STATE MUTATION & CLEANUP ENGINE HELPERS ──────────────────────
export function updateIncidentState(updates) {
  Object.assign(incidentState, updates);
}

export function resetIncidentState() {
  incidentState.phase = 'detection';
  incidentState.score = 0;
  incidentState.timeline = [];
  incidentState.metrics = { error_rate: 0, p95_latency: 0, db_connections: 0, cpu: 0 };
  incidentState.discoveries = [];
  incidentState.escalations = [];
  incidentState.successfulActions = [];
  incidentState.failedActions = [];
}

// ─── NETWORK TRANSPORT WRAPPER WITH INCIDENT TIMEOUTS ───────────────────────
async function req(method, path, body) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  // CHANGE 1: AbortController instantiation to handle slow API requests
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000); // 12-second safety timeout limit

  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal // Bind our cancellation listener signal securely
    });

    clearTimeout(timeout); // Clear the timeout if the request completes successfully

    if (res.status === 404) {
      throw new Error(`Endpoint not found (404): ${path}. Verify API routing or service mounts.`);
    }
    if (res.status === 500) {
      throw new Error(`Internal service error (500) at ${path}. Check server telemetry logs.`);
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Simulation service tracking error.' }));
      throw new Error(err.detail || `Request execution failed with status ${res.status}.`);
    }

    // Safely parse JSON to handle invalid JSON response bodies gracefully
    const text = await res.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch (e) {
      console.warn("API returned invalid JSON response, using empty fallback:", text);
      throw new Error('API returned invalid JSON format. Telemetry stream corrupted.');
    }

  } catch (err) {
    clearTimeout(timeout);
    // CHANGE 8: Safe fallback validation tracking for deployment environments
    if (err.name === 'AbortError') {
      throw new Error('Simulation pipeline request timed out. High platform congestion detected.');
    }
    throw new Error(err.message || 'Central backend telemetry connection failed.');
  }
}

// ─── CENTRALIZED INTERFACING API DICTIONARY MAPPING ─────────────────────────
export const api = {
  // Authentication Sub-routes
  register: (data) => req('POST', '/auth/register', data),
  login: (data) => req('POST', '/auth/login', data),
  logout: () => {
    resetIncidentState(); // Automatically wipe state records on user logout
    return req('POST', '/auth/logout');
  },
  me: () => req('GET', '/auth/me'),

  // Scenarios Discovery Engine Routing
  getScenarios: (role) => req('GET', `/scenarios/${role}`),
  getScenario: (role, id) => req('GET', `/scenarios/${role}/${id}`),

  // CHANGE 4: Deep Context Serialization Injection for AI Comms Channels
  agentChat: (data) => {
    return req('POST', '/agents/chat', {
      ...data,
      // Inject global simulation snapshot arrays directly into the API payload wrapper
      incident_phase: incidentState.phase,
      incident_score: incidentState.score,
      timeline: incidentState.timeline,
      metrics: incidentState.metrics,
      discoveries: incidentState.discoveries,
      escalations: incidentState.escalations,
      successful_actions: incidentState.successfulActions,
      failed_actions: incidentState.failedActions
    });
  },

  agentBroadcast: (data) => req('POST', '/agents/broadcast', data),
  summarizeAlerts: (data) => req('POST', '/agents/summarize-alerts', data),

  // CHANGE 6: Terminal Command Interceptor with Score & State Synchronization
  evaluateCommand: async (data) => {
    const result = await req('POST', '/terminal/evaluate', data);

    // Synchronize response updates cleanly into memory
    if (result?.state_changes?.phase) {
      incidentState.phase = result.state_changes.phase;
    }
    if (typeof result?.state_changes?.score === 'number') {
      incidentState.score = result.state_changes.score;
    }

    // CHANGE 4 (Continued): Handle custom outcome classification lists inside state memory maps
    if (result?.outcome === 'good') {
      if (!incidentState.successfulActions.includes(data.command)) {
        incidentState.successfulActions.push(data.command);
      }
    } else if (result?.outcome === 'bad') {
      if (!incidentState.failedActions.includes(data.command)) {
        incidentState.failedActions.push(data.command);
        incidentState.escalations.push(`Malicious execution or terminal operational failure: ${data.command}`);
      }
    }

    // CHANGE 7: Inject structured historical time markers straight into memory cache
    incidentState.timeline.push({
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      action: data.command,
      outcome: result?.outcome || 'neutral',
      feedback: result?.feedback || result?.terminal_output || ''
    });

    return result;
  },

  // CHANGE 5: Telemetry Panel Poller with Automatic Global Phase Synchronization
  getMetrics: async (scenarioId) => {
    const data = await req('GET', `/simulation/tick/${scenarioId}`);

    // Cache the latest metric vectors as the active ground truth values
    incidentState.metrics = data;

    // Maintain synchronized state matching if backend forces phase step updates
    if (data.phase) {
      incidentState.phase = data.phase;
    }

    return data;
  },

  // Leaderboard Management
  submitScore: (data) => req('POST', '/leaderboard/submit', data),
  getLeaderboard: () => req('GET', '/leaderboard'),
};