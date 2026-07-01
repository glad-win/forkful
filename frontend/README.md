# nom-nom Frontend

## Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env if your backend runs on a different port
```

## Running

```bash
npm run dev
```

The app will be available at http://localhost:5173.

> Make sure the backend is also running at http://localhost:8000 (or update `VITE_API_URL` in `.env`).
