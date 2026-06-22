from fastapi import APIRouter, Query
from app.services.location_service import get_nearby_facilities, EMERGENCY_CONTACTS

router = APIRouter(prefix="/location", tags=["location"])

@router.get("/nearby")
async def nearby(lat: float = Query(...), lng: float = Query(...), type: str = "hospital"):
    facilities = await get_nearby_facilities(lat, lng, type)
    return {"facilities": facilities}

@router.get("/emergency-contacts")
async def emergency():
    return EMERGENCY_CONTACTS
