# 🏥 HealthGuard AI
### AI-Driven Public Health Chatbot — Smart India Hackathon (SIH)

> An AI-powered public health awareness platform providing disease information, symptom checking, misinformation detection, and nearby health facility lookup — with multilingual support and voice I/O.

---

## 📸 Features

- 🤖 **AI Health Chatbot** — GPT-4o-mini powered with rule-based fallback (works offline)
- 🔍 **Symptom Checker** — suggests possible conditions with medical disclaimer
- ⚠️ **Misinformation Detection** — flags health myths, links to WHO/MoHFW
- 🗣️ **Voice Input/Output** — Web Speech API (STT) + gTTS (TTS)
- 🌐 **Multilingual** — English, Hindi + 7 regional Indian languages
- 📍 **Nearby Facilities** — hospitals, pharmacies, clinics via Google Maps
- 🚨 **Emergency Contacts** — 112, 108, 104, 1075 always visible
- 📊 **User Dashboard** — chat history, health resource links
- 🛡️ **Admin Panel** — manage diseases, articles, view platform stats
- 🔐 **JWT Authentication** — secure login/register with bcrypt

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Tailwind CSS + Vite |
| Backend | FastAPI (Python 3.13) |
| Database | SQLite (aiosqlite — zero config) |
| AI | OpenAI GPT-4o-mini + rule-based fallback |
| Auth | JWT (python-jose) + bcrypt |
| Maps | Leaflet.js + Google Places API |
| TTS | gTTS (Google Text-to-Speech) |
| STT | Web Speech API (browser-native) |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.11 or 3.13
- Node.js 18+

### 1. Clone the repo

```bash
git clone https://github.com/your-username/healthguard-ai.git
cd healthguard-ai
```

### 2. Backend setup

```bash
cd backend

# Create virtual environment
py -3.13 -m venv venv          # Windows
python3.13 -m venv venv        # Mac/Linux

# Activate it
.\venv\Scripts\activate        # Windows
source venv/bin/activate       # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — add your OPENAI_API_KEY (optional)

# Start the server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The database (`healthguard.db`) and admin account are created automatically on first run.

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

---

## 🌐 Access

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Frontend app |
| http://localhost:8000 | Backend API |
| http://localhost:8000/docs | Swagger UI (interactive API docs) |

---

## 🔑 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@healthguard.ai | Admin@123 |

Register a new user account at `/register`.

---

## ⚙️ Environment Variables

Create `backend/.env` from the example:

```bash
cp backend/.env.example backend/.env
```

| Variable | Required | Description |
|----------|----------|-------------|
| `JWT_SECRET` | Yes | Secret key for JWT signing |
| `OPENAI_API_KEY` | No | GPT-4o-mini access — falls back to rule-based AI if missing |
| `GOOGLE_MAPS_API_KEY` | No | Nearby facilities — shows mock data if missing |

> The app is **fully functional without any API keys**.

---

## 🏗️ Project Structure

```
healthguard-ai/
├── backend/
│   ├── app/
│   │   ├── auth/            # JWT + bcrypt authentication
│   │   ├── models/          # Pydantic schemas
│   │   ├── routers/         # auth, chat, diseases, location, voice, admin
│   │   ├── services/        # AI engine, RAG knowledge base, location, TTS
│   │   ├── config.py        # Settings from .env
│   │   ├── database.py      # SQLite schema + connection
│   │   └── main.py          # FastAPI app + startup
│   ├── .env.example
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, ChatBubble, ChatInput
│   │   ├── context/         # AuthContext (JWT state management)
│   │   ├── pages/           # Chat, SymptomChecker, Nearby, Dashboard, Admin...
│   │   ├── services/        # API axios wrappers
│   │   └── i18n.js          # Multilingual translations
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

---

## 🦠 Diseases Covered

| Disease | Category |
|---------|----------|
| COVID-19 | Infectious |
| Dengue | Vector-borne |
| Malaria | Vector-borne |
| Tuberculosis (TB) | Infectious |
| Diabetes | Chronic |
| Hypertension | Chronic |

All information is sourced from **WHO**, **MoHFW India**, **ICMR**, and **NVBDCP**.

---

## 🌍 Supported Languages

English • Hindi • Tamil • Telugu • Bengali • Marathi • Gujarati • Kannada • Malayalam

---

## 🚨 Emergency Contacts (India)

| Service | Number |
|---------|--------|
| Emergency | 112 |
| Ambulance | 108 |
| Health Helpline | 104 |
| COVID-19 Helpline | 1075 |
| Mental Health (iCall) | 9152987821 |

---

## 🐳 Docker (Full Stack)

```bash
cp backend/.env.example backend/.env   # add your keys
docker-compose up --build
```

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

## 🤝 Built for Smart India Hackathon

This project addresses India's public health awareness gap by providing AI-powered, multilingual, and accessible health information to citizens across the country.
