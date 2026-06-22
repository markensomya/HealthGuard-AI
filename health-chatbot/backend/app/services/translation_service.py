"""
Translation service using Google Translate API.
Supports English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam.
"""
import httpx

SUPPORTED_LANGUAGES = {
    "en": "English",
    "hi": "Hindi",
    "ta": "Tamil",
    "te": "Telugu",
    "bn": "Bengali",
    "mr": "Marathi",
    "gu": "Gujarati",
    "kn": "Kannada",
    "ml": "Malayalam",
    "pa": "Punjabi",
}

async def translate_text(text: str, target_lang: str, source_lang: str = "en") -> str:
    """Translate text using MyMemory free translation API."""
    if target_lang == source_lang or target_lang == "en":
        return text

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.mymemory.translated.net/get",
                params={
                    "q": text[:500],  # API limit
                    "langpair": f"{source_lang}|{target_lang}",
                },
                timeout=10
            )
            data = response.json()
            if data.get("responseStatus") == 200:
                return data["responseData"]["translatedText"]
    except Exception as e:
        print(f"Translation error: {e}")

    return text  # Fallback to original

def get_supported_languages() -> dict:
    return SUPPORTED_LANGUAGES
