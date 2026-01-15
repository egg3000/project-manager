#!/bin/bash

# Project Manager Setup and Start Script

echo "=========================================="
echo "Project Manager - Setup and Start"
echo "=========================================="
echo ""

# Check if virtual environment exists
if [ ! -d "backend/.venv" ]; then
    echo "Creating Python virtual environment..."
    cd backend
    python3 -m venv .venv
    cd ..
fi

# Activate virtual environment and install backend dependencies
echo "Installing backend dependencies..."
cd backend
source .venv/bin/activate
pip install -r requirements.txt

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please edit backend/.env to configure your LLM endpoint if you want AI features"
fi

echo ""
echo "Starting Flask backend on port 5000..."
python app.py &
BACKEND_PID=$!
cd ..

# Install frontend dependencies if needed
if [ ! -d "frontend/node_modules" ]; then
    echo ""
    echo "Installing frontend dependencies..."
    cd frontend
    npm install
    cd ..
fi

# Start frontend
echo ""
echo "Starting React frontend on port 3000..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "=========================================="
echo "✅ Application started!"
echo "=========================================="
echo "Backend:  http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
