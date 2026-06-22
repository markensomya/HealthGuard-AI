"""
AI service using OpenAI. Falls back to smart rule-based responses if no API key is set.
"""
from app.config import settings
from app.services.rag_service import retrieve_context
import json, re

# ---------- rule-based fallback ----------
DISEASE_INFO = {
    "covid": {
        "name": "COVID-19",
        "symptoms": "fever, dry cough, fatigue, loss of taste/smell, shortness of breath",
        "prevention": "vaccination, masks, hand hygiene, social distancing",
        "treatment": "rest, hydration, paracetamol for fever; severe cases need hospitalization"
    },
    "dengue": {
        "name": "Dengue",
        "symptoms": "high fever (104°F), severe headache, pain behind eyes, joint/muscle pain, rash",
        "prevention": "eliminate stagnant water, use mosquito repellents, wear full-sleeve clothes",
        "treatment": "rest, fluids, paracetamol — avoid aspirin; monitor platelet count"
    },
    "malaria": {
        "name": "Malaria",
        "symptoms": "fever with chills, sweating, headache, nausea, vomiting, muscle pain",
        "prevention": "insecticide-treated bed nets, indoor spraying, remove breeding sites",
        "treatment": "artemisinin-based combination therapies (ACTs); seek immediate medical care"
    },
    "tuberculosis": {
        "name": "Tuberculosis (TB)",
        "symptoms": "persistent cough >3 weeks, coughing blood, chest pain, weight loss, night sweats",
        "prevention": "BCG vaccination, good ventilation, TB screening",
        "treatment": "DOTS therapy for 6 months (Rifampicin, Isoniazid); free under RNTCP India"
    },
    "diabetes": {
        "name": "Diabetes",
        "symptoms": "increased thirst/urination, fatigue, blurred vision, slow healing, tingling in hands/feet",
        "prevention": "healthy diet, regular exercise, maintain healthy weight",
        "treatment": "Metformin / oral medications, insulin therapy, regular blood sugar monitoring"
    },
    "hypertension": {
        "name": "Hypertension (High BP)",
        "symptoms": "usually none (silent killer); sometimes headache, shortness of breath",
        "prevention": "low salt diet, exercise, quit smoking, limit alcohol",
        "treatment": "ACE inhibitors, ARBs, calcium channel blockers, lifestyle changes"
    },
}

MISINFORMATION_PHRASES = [
    "cow urine cures", "garlic cures covid", "drinking bleach", "vaccines cause autism",
    "5g causes", "miracle cure", "doctors are hiding", "bleach cure",
]

def rule_based_response(message: str, language: str) -> str:
    msg = message.lower()

    # Emergency
    if any(w in msg for w in ["emergency", "dying", "can't breathe", "heart attack", "stroke"]):
        return "🚨 This sounds like a medical emergency! Please call 112 (Emergency) or 108 (Ambulance) immediately. Do not wait."

    # Greeting
    if any(w in msg for w in ["hello", "hi", "hey", "namaste", "help"]):
        return ("Hello! I'm HealthGuard AI 🏥\n\nI can help you with information about:\n"
                "• COVID-19, Dengue, Malaria, Tuberculosis\n• Diabetes, Hypertension\n"
                "• Symptoms, Prevention & Treatment\n\nWhat would you like to know?")

    # Disease-specific
    for key, info in DISEASE_INFO.items():
        if key in msg or info["name"].lower() in msg:
            if any(w in msg for w in ["symptom", "sign", "feel", "how do i know"]):
                return f"**{info['name']} Symptoms:**\n{info['symptoms']}\n\n⚠️ Consult a doctor for proper diagnosis. For emergencies call 112."
            if any(w in msg for w in ["prevent", "avoid", "protection", "safe"]):
                return f"**{info['name']} Prevention:**\n{info['prevention']}\n\nSources: WHO, MoHFW India"
            if any(w in msg for w in ["treat", "cure", "medicine", "doctor", "hospital"]):
                return f"**{info['name']} Treatment:**\n{info['treatment']}\n\n⚠️ Always consult a certified doctor."
            # General info
            return (f"**{info['name']}**\n\n"
                    f"🤒 Symptoms: {info['symptoms']}\n\n"
                    f"🛡️ Prevention: {info['prevention']}\n\n"
                    f"💊 Treatment: {info['treatment']}\n\n"
                    f"Sources: WHO (who.int), MoHFW India (mohfw.gov.in)")

    # Symptoms general
    if any(w in msg for w in ["fever", "cough", "headache", "pain", "tired", "fatigue", "rash"]):
        return ("Common symptoms can indicate several conditions. Please use the **Symptom Checker** tab for a more detailed analysis.\n\n"
                "If symptoms are severe, call **108** (Ambulance) or visit your nearest government hospital.\n\nHealth Helpline: **104**")

    return ("I can provide information on COVID-19, Dengue, Malaria, Tuberculosis, Diabetes, and Hypertension.\n\n"
            "Try asking:\n• 'What are dengue symptoms?'\n• 'How to prevent malaria?'\n• 'Diabetes treatment'\n\n"
            "For emergencies: Call **112** | Ambulance: **108** | Health Helpline: **104**")

# ---------- OpenAI path ----------
async def chat_with_ai(message: str, language: str, history: list) -> tuple[str, list]:
    context = retrieve_context(message)

    if not settings.openai_api_key or settings.openai_api_key == "your_openai_api_key_here":
        reply = rule_based_response(message, language)
        return reply, ["WHO (who.int)", "MoHFW India (mohfw.gov.in)"]

    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.openai_api_key)
        messages = [
            {"role": "system", "content": (
                "You are HealthGuard AI, an AI public health assistant. "
                "Answer health questions based on WHO and Indian govt guidelines (MoHFW, ICMR). "
                "Be concise, empathetic, always recommend seeing a doctor for personal advice. "
                "For emergencies always mention calling 112. "
                f"Relevant knowledge:\n{context}"
            )}
        ]
        for h in history[-4:]:
            messages.append({"role": h["role"], "content": h["content"]})
        lang_note = f"\n[Respond in language: {language}]" if language != "en" else ""
        messages.append({"role": "user", "content": message + lang_note})

        resp = await client.chat.completions.create(
            model="gpt-4o-mini", messages=messages, max_tokens=500, temperature=0.3
        )
        return resp.choices[0].message.content.strip(), ["WHO (who.int)", "MoHFW India (mohfw.gov.in)"]
    except Exception as e:
        return rule_based_response(message, language), ["WHO (who.int)", "MoHFW India (mohfw.gov.in)"]

async def check_misinformation(message: str) -> tuple[bool, str]:
    msg = message.lower()
    for phrase in MISINFORMATION_PHRASES:
        if phrase in msg:
            return True, "⚠️ This claim is NOT supported by medical science. Please refer to WHO (who.int) or MoHFW (mohfw.gov.in) for verified information."
    return False, ""

async def check_symptoms(symptoms: list, age, gender: str, language: str) -> dict:
    context = retrieve_context(" ".join(symptoms))

    if not settings.openai_api_key or settings.openai_api_key == "your_openai_api_key_here":
        # Rule-based symptom matching
        conditions = _rule_based_symptoms(symptoms)
    else:
        try:
            from openai import AsyncOpenAI
            client = AsyncOpenAI(api_key=settings.openai_api_key)
            prompt = (f"Patient: {gender}, age {age or 'unknown'}. Symptoms: {', '.join(symptoms)}.\n"
                      f"Knowledge: {context}\n"
                      "List up to 3 possible conditions as JSON array: "
                      '[{"condition":"","likelihood":"high/medium/low","explanation":""}]. Only JSON.')
            resp = await client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=300, temperature=0
            )
            conditions = json.loads(resp.choices[0].message.content.strip())
        except Exception:
            conditions = _rule_based_symptoms(symptoms)

    disc = "⚠️ DISCLAIMER: This is NOT a medical diagnosis. For awareness only. Please consult a qualified doctor."
    if language == "hi":
        disc = "⚠️ अस्वीकरण: यह कोई चिकित्सा निदान नहीं है। कृपया डॉक्टर से मिलें।"

    return {
        "possible_conditions": conditions,
        "disclaimer": disc,
        "recommendations": [
            "Consult a certified medical professional",
            "Do not self-medicate",
            "Call 112 for medical emergencies",
            "Visit your nearest government hospital or health centre",
        ]
    }

def _rule_based_symptoms(symptoms: list) -> list:
    s = " ".join(symptoms).lower()
    results = []
    if any(w in s for w in ["fever", "cough", "taste", "smell", "breath"]):
        results.append({"condition": "COVID-19", "likelihood": "medium", "explanation": "Fever, cough, and respiratory symptoms are common COVID-19 indicators."})
    if any(w in s for w in ["fever", "headache", "rash", "eye", "joint", "muscle"]):
        results.append({"condition": "Dengue Fever", "likelihood": "medium", "explanation": "High fever with headache, joint/muscle pain and rash are classic dengue symptoms."})
    if any(w in s for w in ["fever", "chill", "sweat", "nausea", "vomit"]):
        results.append({"condition": "Malaria", "likelihood": "medium", "explanation": "Cyclical fever with chills and sweating is characteristic of malaria."})
    if any(w in s for w in ["cough", "blood", "chest", "weight", "night sweat"]):
        results.append({"condition": "Tuberculosis", "likelihood": "low", "explanation": "Persistent cough with weight loss and night sweats can indicate TB."})
    if any(w in s for w in ["thirst", "urin", "fatigue", "blurr", "tingle", "heal"]):
        results.append({"condition": "Diabetes", "likelihood": "low", "explanation": "Increased thirst, frequent urination and fatigue are common diabetes symptoms."})
    if not results:
        results.append({"condition": "General Illness", "likelihood": "low", "explanation": "Symptoms may indicate a common illness. Please consult a doctor for accurate diagnosis."})
    return results[:3]
