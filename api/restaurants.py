import os
import json
import httpx
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

FSQ_API_URL = "https://places-api.foursquare.com/places/search"
FSQ_FIELDS = "fsq_place_id,name,categories,location,tel,website"


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)

        cuisine = params.get("cuisine", [""])[0]
        location = params.get("location", ["Toronto, ON"])[0]
        exclude = params.get("exclude", [""])[0]

        if not cuisine:
            self._respond(400, {"error": "cuisine is required"})
            return

        api_key = os.getenv("FOURSQUARE_API_KEY")
        if not api_key:
            self._respond(500, {"error": "FOURSQUARE_API_KEY is not configured"})
            return

        exclude_ids = set(i.strip() for i in exclude.split(",") if i.strip())

        try:
            response = httpx.get(
                FSQ_API_URL,
                params={
                    "query": cuisine,
                    "near": location,
                    "limit": 50,
                    "sort": "RATING",
                    "fields": FSQ_FIELDS,
                },
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "X-Places-Api-Version": "2025-06-17",
                },
                timeout=10,
            )
        except Exception as e:
            self._respond(500, {"error": str(e)})
            return

        if response.status_code != 200:
            self._respond(response.status_code, {"error": response.text})
            return

        data = response.json()
        results = [
            r for r in (data.get("results") or [])
            if r.get("fsq_place_id") not in exclude_ids
        ]
        self._respond(200, {"results": results[:5]})

    def _respond(self, status, body):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())
