import os
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import httpx
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="nom-nom API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://10.0.0.75:5173"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

FSQ_API_URL = "https://places-api.foursquare.com/places/search"
FSQ_FIELDS = "fsq_place_id,name,categories,location,tel,website"


@app.get("/restaurants")
async def get_restaurants(
    cuisine: str = Query(..., description="Type of cuisine to search for"),
    location: str = Query("Toronto, ON", description="Location to search in"),
    exclude: str = Query("", description="Comma-separated fsq_place_ids to exclude"),
):
    api_key = os.getenv("FOURSQUARE_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="FOURSQUARE_API_KEY is not configured")

    exclude_ids = set(i.strip() for i in exclude.split(",") if i.strip())

    params = {
        "query": cuisine,
        "near": location,
        "limit": 50,
        "sort": "RATING",
        "fields": FSQ_FIELDS,
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "X-Places-Api-Version": "2025-06-17",
    }

    async with httpx.AsyncClient() as client:
        response = await client.get(FSQ_API_URL, params=params, headers=headers)

    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code,
            detail=f"Foursquare API error: {response.text}",
        )

    data = response.json()
    results = [r for r in (data.get("results") or []) if r.get("fsq_place_id") not in exclude_ids]
    return {"results": results[:5]}
