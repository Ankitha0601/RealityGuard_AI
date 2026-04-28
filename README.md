# RealityGuard AI

**Media Authenticity Detection Platform**

Verify images, news articles, and web sources using AI-powered analysis. RealityGuard AI helps users identify deepfakes, misinformation, and unreliable sources.

---

## Features

- **Image Scanner** — Detect AI-generated images, deepfakes, and digital manipulation
- **Text Scanner** — Identify misinformation, bias, and manipulation tactics in text
- **URL Checker** — Evaluate the credibility of news websites and domains
- **Scan History** — Track all analyses performed in a session

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Python 3.11 + FastAPI |
| AI Analysis | Gemini API (prototype mode) |
| URL Checks | Heuristic scoring (no API required) |

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- A [Google Gemini API key](https://aistudio.google.com/) for image/text analysis

### Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r ../requirements.txt

# Create .env with your API key
cp ../.env.example ../.env
# Edit .env and add your GEMINI_API_KEY

# Start the server
cd ..
uvicorn backend.app:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze/image` | Analyze image authenticity (multipart/form-data) |
| POST | `/api/analyze/text` | Analyze text for misinformation (JSON) |
| POST | `/api/analyze/url` | Check URL/domain credibility (JSON) |
| GET | `/health` | Health check |

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Your Google Gemini API key for analysis |
| `VITE_API_URL` | Backend URL (default: `http://localhost:8000`) |

## Project Structure

```
realityguard-ai/
├── backend/
│   ├── app.py                 # FastAPI entry point
│   ├── config.py              # Constants and thresholds
│   ├── models/
│   │   ├── image_detector.py  # Image analysis (Gemini Vision)
│   │   ├── text_detector.py   # Text analysis (Gemini + heuristics)
│   │   └── url_checker.py     # URL heuristic scoring
│   ├── routes/                # API route handlers
│   ├── utils/                 # Validators, preprocessors, formatters
│   └── data/                  # Blocklists
├── frontend/
│   └── src/
│       ├── App.jsx            # Main app shell
│       ├── components/        # UI components
│       └── api/               # API client
└── requirements.txt
```

## License

MIT
