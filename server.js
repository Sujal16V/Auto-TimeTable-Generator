const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '.')));

// Database setup
const db = new sqlite3.Database('./database.sqlite', (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        // Create table for storing app state
        db.run(`CREATE TABLE IF NOT EXISTS app_state (
            id INTEGER PRIMARY KEY,
            state_json TEXT
        )`, (err) => {
            if (err) {
                console.error('Error creating app_state table', err.message);
            } else {
                // Initialize state if empty
                db.get(`SELECT * FROM app_state WHERE id = 1`, (err, row) => {
                    if (!row) {
                        const initialState = JSON.stringify({
                            subjects: {},
                            timetables: {},
                            locked: {},
                            settings: {
                                startTime: '09:00', endTime: '16:00',
                                periods: [
                                    {type:'period', label:'Period 1', start:'9:00', end:'10:00'},
                                    {type:'period', label:'Period 2', start:'10:00', end:'11:00'},
                                    {type:'break', label:'Short Break', start:'11:00', end:'11:15'},
                                    {type:'period', label:'Period 3', start:'11:15', end:'12:15'},
                                    {type:'lunch', label:'Lunch Break', start:'12:15', end:'14:00'},
                                    {type:'period', label:'Period 4', start:'14:00', end:'15:00'},
                                    {type:'period', label:'Period 5', start:'15:00', end:'16:00'},
                                ],
                                sections: ['A','B','C']
                            }
                        });
                        db.run(`INSERT INTO app_state (id, state_json) VALUES (1, ?)`, [initialState]);
                    }
                });
            }
        });

        // Create table for users with name_or_section (for faculty name or student section)
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT,
            role TEXT,
            name_or_section TEXT
        )`, (err) => {
            if (err) {
                console.error('Error creating users table', err.message);
            } else {
                // Seed default users if empty
                db.get(`SELECT count(*) as count FROM users`, (err, row) => {
                    if (row && row.count === 0) {
                        const stmt = db.prepare(`INSERT INTO users (username, password, role, name_or_section) VALUES (?, ?, ?, ?)`);
                        stmt.run('admin', 'bdt2026', 'super_admin', '');
                        stmt.run('faculty', 'password', 'faculty', 'Prof. Ramesh Kumar');
                        stmt.run('student', 'password', 'student', 'A');
                        stmt.finalize();
                    }
                });
            }
        });
    }
});

// API endpoints

// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT id, username, role, name_or_section FROM users WHERE username = ? AND password = ?`, [username, password], (err, row) => {
        if (err) {
            res.status(500).json({ success: false, error: err.message });
            return;
        }
        if (row) {
            res.json({ success: true, user: row });
        } else {
            res.status(401).json({ success: false, error: "Invalid username or password" });
        }
    });
});

// Signup
app.post('/api/signup', (req, res) => {
    const { username, password, role, name_or_section } = req.body;
    
    // Check if role is valid and prevent super_admin creation via signup
    if (!['faculty', 'student'].includes(role)) {
        res.status(400).json({ success: false, error: "Invalid or unauthorized role" });
        return;
    }

    db.run(
        `INSERT INTO users (username, password, role, name_or_section) VALUES (?, ?, ?, ?)`,
        [username, password, role, name_or_section],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    res.status(400).json({ success: false, error: "Username already exists" });
                } else {
                    res.status(500).json({ success: false, error: err.message });
                }
                return;
            }
            res.json({ success: true, message: "User registered successfully!" });
        }
    );
});

// Get state
app.get('/api/state', (req, res) => {
    db.get(`SELECT state_json FROM app_state WHERE id = 1`, (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (row) {
            res.json(JSON.parse(row.state_json));
        } else {
            res.status(404).json({ error: "State not found" });
        }
    });
});

// Update state
app.post('/api/state', (req, res) => {
    const newState = JSON.stringify(req.body);
    db.run(`UPDATE app_state SET state_json = ? WHERE id = 1`, [newState], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, message: "State updated successfully" });
    });
});

// Start server
// Export the Express app for Netlify Functions
module.exports = app;

// If this file is executed directly (local dev), start the server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}
