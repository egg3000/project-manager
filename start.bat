@echo off
REM Project Manager Setup and Start Script for Windows

echo ==========================================
echo Project Manager - Setup and Start
echo ==========================================
echo.

REM Check if virtual environment exists
if not exist "backend\.venv\" (
    echo Creating Python virtual environment...
    cd backend
    python -m venv .venv
    cd ..
)

REM Activate virtual environment and install backend dependencies
echo Installing backend dependencies...
cd backend
call .venv\Scripts\activate.bat
pip install -r requirements.txt

REM Check if .env exists
if not exist ".env" (
    echo Creating .env file from template...
    copy .env.example .env
    echo WARNING: Please edit backend\.env to configure your LLM endpoint if you want AI features
)

echo.
echo Starting Flask backend on port 5000...
start cmd /k "call .venv\Scripts\activate.bat && python app.py"
cd ..

REM Install frontend dependencies if needed
if not exist "frontend\node_modules\" (
    echo.
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

REM Start frontend
echo.
echo Starting React frontend on port 3000...
cd frontend
start cmd /k "npm start"
cd ..

echo.
echo ==========================================
echo Application started!
echo ==========================================
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Close the command windows to stop the servers
echo.
pause
