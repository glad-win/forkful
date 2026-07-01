# nom-nom Backend

FastAPI backend that proxies Foursquare Places API requests.

## Setup

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and paste your Foursquare API key
# Get a free key at https://foursquare.com/developer
```

## Running

```bash
uvicorn main:app --reload
```

The API will be available at http://localhost:8000.

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/restaurants` | Search Foursquare for restaurants |

### Query Parameters

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `cuisine` | string | required | Type of cuisine (e.g. "pizza") |
| `location` | string | `"Toronto, ON"` | Location to search |
| `exclude` | string | `""` | Comma-separated `fsq_place_id`s to exclude from results |
