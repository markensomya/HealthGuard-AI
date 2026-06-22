from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from gtts import gTTS
import io

router = APIRouter(prefix="/voice", tags=["voice"])

LANG_MAP = {
    "en": "en", "hi": "hi", "ta": "ta", "te": "te",
    "bn": "bn", "mr": "mr", "gu": "gu", "kn": "kn", "ml": "ml"
}

@router.post("/tts")
async def tts(text: str, language: str = "en"):
    try:
        tts = gTTS(text=text[:400], lang=LANG_MAP.get(language, "en"), slow=False)
        buf = io.BytesIO()
        tts.write_to_fp(buf)
        buf.seek(0)
        return StreamingResponse(buf, media_type="audio/mpeg")
    except Exception as e:
        raise HTTPException(500, str(e))
