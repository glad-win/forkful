const FSQ_API_URL = "https://places-api.foursquare.com/places/search";
const FSQ_FIELDS = "fsq_place_id,name,categories,location,tel,website,latitude,longitude";

export default async function handler(req, res) {
  const { cuisine, location = "Toronto, ON", exclude = "" } = req.query;

  if (!cuisine) {
    return res.status(400).json({ error: "cuisine is required" });
  }

  const apiKey = process.env.FOURSQUARE_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "FOURSQUARE_API_KEY is not configured" });
  }

  const excludeIds = new Set(exclude.split(",").map((s) => s.trim()).filter(Boolean));

  const params = new URLSearchParams({
    query: cuisine,
    near: location,
    limit: "50",
    sort: "RATING",
    fields: FSQ_FIELDS,
    fsq_category_ids: "4d4b7105d754a06374d81259", // Food > Restaurants
  });

  const response = await fetch(`${FSQ_API_URL}?${params}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "X-Places-Api-Version": "2025-06-17",
    },
  });

  if (!response.ok) {
    return res.status(response.status).json({ error: await response.text() });
  }

  const data = await response.json();
  const results = (data.results || []).filter((r) => !excludeIds.has(r.fsq_place_id));
  return res.status(200).json({ results: results.slice(0, 10) });
}
