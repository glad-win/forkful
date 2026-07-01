# nom-nom

Toronto restaurant discovery — search by categories, and build your food lists.

## Structure

```
nom-nom/
├── api/        Python serverless function — Foursquare API proxy (Vercel)
├── backend/    FastAPI + Python — local dev server
└── frontend/   React + Vite + Tailwind CSS
```

## Quick start

### 1. Get a Foursquare API key

Sign up for free at https://foursquare.com/developer, create an app, and copy your **API Key**.

### 2. Start the backend

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Set your Foursquare API key
cp .env.example .env
# Open .env and replace "your_key_here" with your actual Foursquare API Key

# Run the API server
uvicorn main:app --reload
```

Backend runs at → http://localhost:8000

### 3. Start the frontend

In a new terminal:

```bash
cd frontend

npm install
cp .env.example .env   # defaults are fine for local dev
npm run dev
```

Frontend runs at → http://localhost:5173

## How it works

| Layer    | Tech                    | Role                          |
| -------- | ----------------------- | ----------------------------- |
| Frontend | React + Vite + Tailwind | UI, local storage, auth       |
| Backend  | FastAPI + httpx         | Foursquare API proxy (local)  |
| API      | Python + httpx          | Foursquare API proxy (Vercel) |
| Data     | Foursquare Places API   | Restaurant search             |
| Auth/DB  | Supabase                | Auth + cross-device sync      |
