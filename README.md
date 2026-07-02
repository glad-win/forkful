# nom-nom

Toronto restaurant discovery — search by categories, and build your food lists.

## Structure

```
nom-nom/
├── api/        JavaScript serverless function — Foursquare API proxy (Vercel)
└── frontend/   React + Vite + Tailwind CSS
```

## Quick start

### 1. Get a Foursquare API key

Sign up for free at https://foursquare.com/developer, create an app, and copy your **API Key**.

### 2. Start the frontend

```bash
cd frontend

npm install
cp .env.example .env   # fill in your Supabase and API keys
npm run dev
```

Frontend runs at → http://localhost:5173

## How it works

| Layer    | Tech                    | Role                         |
| -------- | ----------------------- | ---------------------------- |
| Frontend | React + Vite + Tailwind | UI, local storage, auth      |
| API      | JavaScript + fetch      | Foursquare API proxy (Vercel)|
| Data     | Foursquare Places API   | Restaurant search            |
| Auth/DB  | Supabase                | Auth + cross-device sync     |
