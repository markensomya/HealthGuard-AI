"""
Location service to find nearby hospitals, clinics, pharmacies using Google Places API.
"""
import httpx
from app.config import settings

async def get_nearby_facilities(lat: float, lng: float, facility_type: str = "hospital", radius: int = 5000) -> list:
    """
    Find nearby health facilities using Google Places API.
    facility_type: hospital | pharmacy | doctor | clinic
    """
    if not settings.google_maps_api_key:
        return _get_mock_facilities(facility_type)

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
                params={
                    "location": f"{lat},{lng}",
                    "radius": radius,
                    "type": facility_type,
                    "key": settings.google_maps_api_key,
                },
                timeout=10
            )
            data = response.json()
            results = []
            for place in data.get("results", [])[:10]:
                results.append({
                    "name": place.get("name"),
                    "address": place.get("vicinity"),
                    "rating": place.get("rating"),
                    "open_now": place.get("opening_hours", {}).get("open_now"),
                    "place_id": place.get("place_id"),
                    "lat": place["geometry"]["location"]["lat"],
                    "lng": place["geometry"]["location"]["lng"],
                })
            return results
    except Exception as e:
        print(f"Location service error: {e}")
        return _get_mock_facilities(facility_type)

def _get_mock_facilities(facility_type: str) -> list:
    """Return mock data when API key is not available."""
    return [
        {
            "name": f"Sample {facility_type.capitalize()} 1",
            "address": "123 Health Street, City",
            "rating": 4.2,
            "open_now": True,
            "place_id": "mock_1",
            "lat": 0, "lng": 0
        },
        {
            "name": f"Sample {facility_type.capitalize()} 2",
            "address": "456 Medical Avenue, City",
            "rating": 3.8,
            "open_now": True,
            "place_id": "mock_2",
            "lat": 0, "lng": 0
        },
    ]

EMERGENCY_CONTACTS = {
    "national_emergency": "112",
    "ambulance": "108",
    "health_helpline": "104",
    "covid_helpline": "1075",
    "mental_health": "iCall: 9152987821",
    "womens_helpline": "181",
    "child_helpline": "1098",
}
