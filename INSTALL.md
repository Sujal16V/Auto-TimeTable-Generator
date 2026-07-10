# Installation & Setup

## Prerequisites
- **Node.js** (v14 or later) and **npm** installed. You can download them from https://nodejs.org/.
- **Git** installed (for version control).

## Steps
1. **Clone the repository** (skip if you already have the folder locally):
   ```bash
   git clone https://github.com/Sujal16V/Auto-TimeTable-Generator.git
   cd Auto-TimeTable-Generator
   ```
2. **Install Node dependencies**:
   ```bash
   npm install
   ```
3. **Run the backend server**:
   ```bash
   node server.js
   ```
   The server will start on **http://localhost:3000** and will create a SQLite database file (`database.sqlite`) on first run.
4. **Open the application**
   Open a browser and navigate to `http://localhost:3000`. Use the demo credentials listed in the README to log in.

## Development
- The source files are under the project root (`server.js`, `index.html`, `style.css`, etc.).
- After changing any frontend code, simply refresh the browser – the app is a static SPA served by Express.
- To reset the database, delete `database.sqlite` and restart the server.

## Troubleshooting
- **Port already in use** – change the `PORT` variable in `server.js` or free the port.
- **Missing modules** – run `npm install` again.
- **CORS errors** – the server already enables CORS; ensure you are accessing via `localhost`.

---

*Happy coding!*
