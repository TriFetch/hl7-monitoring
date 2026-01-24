#!/bin/bash

echo "================================================"
echo "  Axiom Sentinel MVP - Setup Script"
echo "================================================"
echo ""

# Check Python version
echo "Checking Python version..."
python_version=$(python3 --version 2>&1 | awk '{print $2}')
echo "✓ Python $python_version found"
echo ""

# Check Node version
echo "Checking Node.js version..."
node_version=$(node --version 2>&1)
echo "✓ Node.js $node_version found"
echo ""

# Backend setup
echo "Setting up Backend..."
cd backend
echo "Creating Python virtual environment..."
python3 -m venv venv
echo "Activating virtual environment..."
source venv/bin/activate
echo "Installing Python dependencies..."
pip install -r requirements.txt
echo "✓ Backend setup complete"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating backend .env file..."
    cat > .env << EOF
OPENAI_API_KEY=your_openai_api_key_here
NANONETS_API_KEY=your_nanonets_api_key_here
NANONETS_MODEL_ID=your_model_id_here
EOF
    echo "✓ Created .env file (uses mock data by default)"
fi

cd ..

# Frontend setup
echo "Setting up Frontend..."
cd frontend
echo "Installing Node.js dependencies..."
npm install
echo "✓ Frontend setup complete"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "Creating frontend .env file..."
    echo "VITE_API_URL=http://localhost:8000" > .env
    echo "✓ Created .env file"
fi

cd ..

echo ""
echo "================================================"
echo "  Setup Complete! 🎉"
echo "================================================"
echo ""
echo "To start the application:"
echo ""
echo "1. Backend (Terminal 1):"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   python main.py"
echo ""
echo "2. Frontend (Terminal 2):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "Then open: http://localhost:3000"
echo ""
echo "Note: The app works with mock data by default."
echo "To use real AI, add your API keys to backend/.env"
echo ""
