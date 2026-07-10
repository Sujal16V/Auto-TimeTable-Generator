// server.js - Express backend adapted for Netlify Functions with Supabase persistence

const express = require('express');
const cors = require('cors');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

// Initialize Supabase client using environment variables (set in Netlify UI)
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Supabase configuration missing. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars.');
  process.exit(1);
}
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '.')));

// Helper: fetch or create app state row
async function getAppState() {
  const { data, error } = await supabase
    .from('app_state')
    .select('state_json')
    .eq('id', 1)
    .single();
  if (error && error.code !== 'PGRST116') { // row not found is okay
    throw error;
  }
  return data ? JSON.parse(data.state_json) : null;
}

async function upsertAppState(stateObj) {
  const stateJson = JSON.stringify(stateObj);
  const { error } = await supabase
    .from('app_state')
    .upsert({ id: 1, state_json: stateJson }, { onConflict: 'id' });
  if (error) throw error;
}

// ------------------- Login -------------------
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  console.log('Login attempt:', username);
  const { data, error } = await supabase
    .from('users')
    .select('id, username, password_hash, role, name_or_section')
    .eq('username', username)
    .single();
  if (error || !data) {
    console.error('Login error:', error ? error.message : 'User not found');
    return res.status(401).json({ success: false, error: 'Invalid username or password' });
  }
  const valid = await bcrypt.compare(password, data.password_hash);
  if (!valid) {
    console.error('Login error: password mismatch');
    return res.status(401).json({ success: false, error: 'Invalid username or password' });
  }
  const { password_hash, ...safeUser } = data;
  return res.json({ success: true, user: safeUser });
});

// ------------------- Signup -------------------
app.post('/api/signup', async (req, res) => {
  const { username, password, role, name_or_section } = req.body;
  if (!['faculty', 'student'].includes(role)) {
    return res.status(400).json({ success: false, error: 'Invalid or unauthorized role' });
  }
  // Hash password before storing
  const password_hash = await bcrypt.hash(password, 10);
  const { error } = await supabase
    .from('users')
    .insert({ username, password_hash, role, name_or_section });
  if (error) {
    if (error.message.includes('already exists')) {
      return res.status(400).json({ success: false, error: 'Username already exists' });
    }
    console.error('Signup error:', error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
  return res.json({ success: true, message: 'User registered successfully!' });
});

// ------------------- Get State -------------------
app.get('/api/state', async (req, res) => {
  try {
    const state = await getAppState();
    if (!state) {
      return res.status(404).json({ error: 'State not found' });
    }
    return res.json(state);
  } catch (err) {
    console.error('Get state error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// ------------------- Update State -------------------
app.post('/api/state', async (req, res) => {
  try {
    await upsertAppState(req.body);
    return res.json({ success: true, message: 'State updated successfully' });
  } catch (err) {
    console.error('Update state error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

// Export for Netlify Functions
module.exports = app;

// Local development server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}
