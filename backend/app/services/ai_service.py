import anthropic
from app.core.config import settings

_client: anthropic.AsyncAnthropic | None = None


def get_client() -> anthropic.AsyncAnthropic:
    global _client
    if _client is None:
        _client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
    return _client


SUMMARY_PROMPTS = {
    "flash": """Tu es un expert en analyse documentaire pour l'Afrique francophone (droit OHADA, UEMOA).
Analyse ce document et produis un résumé FLASH en 3 lignes maximum.
Identifie : l'objet principal, les parties, et le point critique le plus important.
Réponds en JSON : {{"objet": "...", "parties": ["..."], "point_critique": "..."}}""",

    "standard": """Tu es un expert en analyse documentaire pour l'Afrique francophone (droit OHADA, UEMOA).
Analyse ce document et produis un résumé STANDARD (environ 1 page).
Inclus : objet, parties, contexte, obligations principales, dates clés, montants si présents.
Réponds en JSON : {{"objet": "...", "parties": [...], "contexte": "...", "obligations": [...], "dates_cles": [...], "montants": [...], "resume": "..."}}""",

    "detailed": """Tu es un expert en analyse documentaire pour l'Afrique francophone (droit OHADA, UEMOA).
Fais une analyse DÉTAILLÉE et exhaustive de ce document.
Couvre : toutes les clauses, obligations de chaque partie, conditions suspensives et résolutoires, clauses pénales, confidentialité, résiliation, juridiction compétente.
Réponds en JSON structuré avec toutes les sections pertinentes.""",
}


RISK_DETECTION_PROMPT = """Tu es un expert juridique africain (droit OHADA, UEMOA, législations nationales).
Analyse ce document et détecte tous les risques juridiques et commerciaux.
Pour chaque risque : niveau (faible/moyen/élevé), description, clause concernée, recommandation.
Réponds en JSON : {{"score_global": "faible|moyen|élevé", "risques": [{{"niveau": "...", "description": "...", "clause": "...", "recommandation": "..."}}]}}"""


ENTITY_EXTRACTION_PROMPT = """Extrait toutes les entités importantes de ce document.
Identifie : parties impliquées (nom, rôle, entreprise), dates et délais, montants et devises, obligations et droits, clauses spéciales.
Réponds en JSON : {{"parties": [...], "dates": [...], "montants": [...], "obligations": [...], "clauses_speciales": [...]}}"""


QA_PROMPT = """Tu es un assistant expert pour ce document. L'utilisateur te pose une question.
Réponds en te basant UNIQUEMENT sur le contenu du document.
Cite toujours le passage exact avec le numéro de page/section si possible.
Format : {{"reponse": "...", "citations": [{{"page": N, "passage": "..."}}], "confiance": "haute|moyenne|faible"}}"""


async def summarize(text: str, level: str = "standard") -> dict:
    prompt = SUMMARY_PROMPTS.get(level, SUMMARY_PROMPTS["standard"])
    client = get_client()

    message = await client.messages.create(
        model=settings.CLAUDE_MODEL,
        max_tokens=settings.CLAUDE_MAX_TOKENS,
        messages=[
            {"role": "user", "content": f"{prompt}\n\n---DOCUMENT---\n{text[:100000]}"}
        ],
    )
    import json
    content = message.content[0].text
    try:
        # Extract JSON from response
        start = content.find("{")
        end = content.rfind("}") + 1
        return json.loads(content[start:end])
    except Exception:
        return {"raw": content}


async def detect_risks(text: str) -> dict:
    client = get_client()
    message = await client.messages.create(
        model=settings.CLAUDE_MODEL,
        max_tokens=settings.CLAUDE_MAX_TOKENS,
        messages=[
            {"role": "user", "content": f"{RISK_DETECTION_PROMPT}\n\n---DOCUMENT---\n{text[:100000]}"}
        ],
    )
    import json
    content = message.content[0].text
    try:
        start = content.find("{")
        end = content.rfind("}") + 1
        return json.loads(content[start:end])
    except Exception:
        return {"raw": content}


async def extract_entities(text: str) -> dict:
    client = get_client()
    message = await client.messages.create(
        model=settings.CLAUDE_MODEL,
        max_tokens=settings.CLAUDE_MAX_TOKENS,
        messages=[
            {"role": "user", "content": f"{ENTITY_EXTRACTION_PROMPT}\n\n---DOCUMENT---\n{text[:100000]}"}
        ],
    )
    import json
    content = message.content[0].text
    try:
        start = content.find("{")
        end = content.rfind("}") + 1
        return json.loads(content[start:end])
    except Exception:
        return {"raw": content}


async def chat_with_document(text: str, question: str, history: list[dict]) -> dict:
    """Q&A with citation support."""
    client = get_client()

    messages = []
    for msg in history[-10:]:  # Keep last 10 messages for context
        messages.append({"role": msg["role"], "content": msg["content"]})

    messages.append({
        "role": "user",
        "content": f"{QA_PROMPT}\n\nQuestion : {question}\n\n---DOCUMENT---\n{text[:80000]}"
    })

    message = await client.messages.create(
        model=settings.CLAUDE_MODEL,
        max_tokens=2048,
        messages=messages,
    )
    import json
    content = message.content[0].text
    try:
        start = content.find("{")
        end = content.rfind("}") + 1
        return json.loads(content[start:end])
    except Exception:
        return {"reponse": content, "citations": [], "confiance": "moyenne"}
