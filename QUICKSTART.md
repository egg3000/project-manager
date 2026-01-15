# Quick Start Guide

## Fastest Way to Get Started

### Option 1: Using the Start Script (Recommended)

**On macOS/Linux:**
```bash
chmod +x start.sh
./start.sh
```

**On Windows:**
```cmd
start.bat
```

This script will:
- Create the Python virtual environment if needed
- Install all backend dependencies
- Install all frontend dependencies  
- Start both backend and frontend servers
- Open your browser to http://localhost:3000

### Option 2: Manual Setup

**Terminal 1 - Backend:**
```bash
cd backend
python -m venv .venv

# macOS/Linux:
source .venv/bin/activate

# Windows:
.venv\Scripts\activate

pip install -r requirements.txt
cp .env.example .env  # Optional, for AI features
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm install
npm start
```

## First Steps After Starting

1. **The app will open at http://localhost:3000**
2. **Create your first project:**
   - Click on "Projects" in the navigation
   - Click "+ Add Project"
   - Fill in the project details
   - Click Save

3. **Add some tasks to your project:**
   - Click on the project to open Project View
   - In the Tasks section, click "+ Add Task"
   - Set priority, due date, and description
   - Click Save

4. **Try the Daily View:**
   - Click "Daily View" in navigation
   - See all your open tasks organized by project
   - Click "+ Add Log" to record activities

5. **(Optional) Configure AI Features:**
   - Edit `backend/.env` file
   - Add your LLM endpoint and API key
   - Restart the backend
   - Try "🤖 Generate Daily Plan" in Daily View
   - Try "🤖 AI Generate" for project status updates

## Stopping the Application

- If using start script: Close the terminal windows or press Ctrl+C
- If manual: Press Ctrl+C in each terminal window

## Need Help?

See the full [README.md](README.md) for detailed documentation.

## Common Issues

**Backend won't start:**
- Make sure Python 3.8+ is installed: `python --version`
- Make sure virtual environment is activated (you should see `(.venv)` in your prompt)

**Frontend won't start:**
- Make sure Node.js is installed: `node --version`
- Try deleting `node_modules` folder and run `npm install` again

**Can't connect to backend:**
- Make sure backend is running on http://localhost:5000
- Check if port 5000 is already in use
