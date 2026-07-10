# Auto TimeTable Generator

A **full‑stack web application** for generating and managing college timetables. It now supports **role‑based authentication** with three user types:

- **Super Admin** – full access to configuration, subjects, AI generation, and schedule locking.
- **Faculty** – view and edit *their own* schedule.
- **Student** – view generated timetables only.

The backend is built with **Node.js**, **Express**, and **SQLite**. The frontend is a modern, premium‑looking single‑page app using vanilla HTML, CSS (dark mode, glassmorphism) and JavaScript.

---

## Features

- ✅ Role‑based login (super‑admin, faculty, student)
- 🗂️ Subjects & faculty assignment management
- 📅 Timetable generation using AI (placeholder logic)
- 🔒 Lock/Unlock timetables to prevent accidental edits
- 🎨 Premium UI with dark mode, smooth animations, and responsive layout
- 📤 Export to PDF, search, and edit individual slots
- 🌐 Runs locally on `http://localhost:3000`

---

## Screenshots

*(Add screenshots here – you can replace the placeholders with actual images)*

![Login Screen](https://raw.githubusercontent.com/Sujal16V/Auto-TimeTable-Generator/main/screenshots/login.png)
![Dashboard](https://raw.githubusercontent.com/Sujal16V/Auto-TimeTable-Generator/main/screenshots/dashboard.png)

---

# Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy .env.example to .env and fill in your Supabase credentials
cp .env.example .env
# Edit .env and set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY

# 3. (Optional) Run locally for testing
node server.js

# 4. Deploy to Netlify
# - Ensure the repo is linked in Netlify
# - Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Netlify Environment Variables
# - Trigger a new deploy from Netlify dashboard
```

---

## License

MIT – feel free to fork, modify, and deploy.
