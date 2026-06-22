"""
Simple keyword-based context retrieval (no external vector DB needed).
Replaces ChromaDB/LangChain for compatibility with Python 3.14.
"""

DISEASE_KNOWLEDGE = [
    {
        "disease": "COVID-19",
        "keywords": ["covid", "corona", "sars", "coronavirus"],
        "content": """COVID-19 is caused by SARS-CoV-2 coronavirus.
Symptoms: fever, dry cough, fatigue, loss of taste/smell, shortness of breath, body aches.
Severe symptoms: difficulty breathing, persistent chest pain, confusion, bluish lips.
Prevention: vaccination, masks, hand hygiene, social distancing, ventilation.
Treatment: rest, hydration, paracetamol for fever. Severe cases need hospitalization, oxygen, antivirals.
Sources: WHO (who.int), MoHFW India (mohfw.gov.in)"""
    },
    {
        "disease": "Dengue",
        "keywords": ["dengue", "aedes", "mosquito fever", "dengue fever"],
        "content": """Dengue is a mosquito-borne viral infection spread by Aedes mosquitoes.
Symptoms: sudden high fever (104°F), severe headache, pain behind eyes, joint/muscle pain, rash, mild bleeding.
Warning signs: abdominal pain, persistent vomiting, bleeding, rapid breathing, fatigue.
Prevention: eliminate stagnant water, use mosquito repellents, wear full-sleeve clothes, use bed nets.
Treatment: no specific antiviral. Rest, fluids, paracetamol. Avoid aspirin/NSAIDs. Monitor platelet count.
Sources: WHO, NVBDCP India"""
    },
    {
        "disease": "Malaria",
        "keywords": ["malaria", "plasmodium", "anopheles", "malarial"],
        "content": """Malaria is caused by Plasmodium parasites transmitted through female Anopheles mosquito bites.
Symptoms: fever with chills, sweating, headache, nausea, vomiting, muscle pain, fatigue.
Severe malaria: cerebral malaria, severe anemia, respiratory distress, organ failure.
Prevention: insecticide-treated bed nets, indoor spraying, antimalarial prophylaxis, eliminating breeding sites.
Treatment: artemisinin-based combination therapies (ACTs). Chloroquine for P. vivax. Seek immediate medical care.
Sources: WHO, NVBDCP India"""
    },
    {
        "disease": "Tuberculosis",
        "keywords": ["tuberculosis", "tb", "mycobacterium", "tuberculo", "consumption"],
        "content": """Tuberculosis (TB) is caused by Mycobacterium tuberculosis bacteria, spreads through air.
Symptoms: persistent cough >3 weeks, coughing blood, chest pain, weakness, weight loss, night sweats, fever.
Prevention: BCG vaccination, good ventilation, covering mouth while coughing, TB screening.
Treatment: DOTS (Directly Observed Treatment Short-course) - 6 months of antibiotics (Rifampicin, Isoniazid).
India: free treatment under Revised National TB Control Programme (RNTCP). Nikshay Poshan Yojana.
Sources: WHO, Central TB Division India"""
    },
    {
        "disease": "Diabetes",
        "keywords": ["diabetes", "diabetic", "blood sugar", "insulin", "glucose", "type 1", "type 2"],
        "content": """Diabetes is a chronic condition where blood sugar (glucose) is too high.
Type 1: autoimmune, insulin-dependent. Type 2: lifestyle-related insulin resistance.
Symptoms: increased thirst/urination, fatigue, blurred vision, slow healing wounds, tingling in hands/feet.
Prevention (Type 2): healthy diet, regular exercise, maintain healthy weight, avoid smoking.
Treatment: lifestyle changes, oral medications (Metformin), insulin therapy, regular blood sugar monitoring, HbA1c tests.
Complications: heart disease, kidney failure, nerve damage, blindness.
Sources: WHO, IDF, ICMR India"""
    },
    {
        "disease": "Hypertension",
        "keywords": ["hypertension", "blood pressure", "high bp", "bp", "hypertensive", "systolic", "diastolic"],
        "content": """Hypertension (High Blood Pressure) is BP consistently above 130/80 mmHg. Often called silent killer.
Symptoms: usually none. Sometimes headache, shortness of breath, nosebleeds in severe cases.
Causes: unhealthy diet (excess salt), obesity, physical inactivity, smoking, alcohol, stress, genetics.
Prevention: DASH diet, reduce salt intake, regular exercise, limit alcohol, quit smoking, stress management.
Treatment: lifestyle changes, ACE inhibitors, ARBs, calcium channel blockers, diuretics, beta-blockers.
Sources: WHO, American Heart Association, ICMR"""
    },
    {
        "disease": "General Health",
        "keywords": ["symptom", "fever", "cough", "headache", "pain", "sick", "disease", "health", "medicine", "doctor", "hospital", "treatment", "prevention", "vaccine"],
        "content": """General health advice:
- Always consult a qualified doctor for personal medical advice.
- For emergencies in India, call 112 (Emergency), 108 (Ambulance), or 104 (Health Helpline).
- Government health resources: MoHFW (mohfw.gov.in), NHP (nhp.gov.in), ICMR (icmr.gov.in).
- Maintain hygiene: wash hands regularly, drink clean water, eat nutritious food, exercise daily.
- Vaccinations: follow the national immunization schedule."""
    },
]

_extra_documents: list[dict] = []

def retrieve_context(query: str, k: int = 3) -> str:
    """Retrieve relevant disease knowledge using keyword matching."""
    query_lower = query.lower()
    scored = []

    all_docs = DISEASE_KNOWLEDGE + _extra_documents
    for doc in all_docs:
        score = sum(1 for kw in doc.get("keywords", []) if kw in query_lower)
        if score > 0:
            scored.append((score, doc["content"]))

    # Sort by score descending, take top k
    scored.sort(key=lambda x: x[0], reverse=True)
    results = [content for _, content in scored[:k]]

    # Always include general health if nothing matched
    if not results:
        results = [DISEASE_KNOWLEDGE[-1]["content"]]

    return "\n\n".join(results)

def add_document_to_kb(content: str, metadata: dict):
    """Add new content to the in-memory knowledge base."""
    name = metadata.get("disease") or metadata.get("title", "Custom")
    words = content.lower().split()
    keywords = list(set([w for w in words if len(w) > 4]))[:20]
    _extra_documents.append({
        "disease": name,
        "keywords": keywords,
        "content": content,
    })
