import os
import boto3
from botocore.exceptions import BotoCoreError, ClientError

AWS_REGION = os.getenv("AWS_REGION", "us-east-1")
BEDROCK_MODEL_ID = os.getenv(
    "BEDROCK_MODEL_ID",
    "us.anthropic.claude-sonnet-4-5-20250929-v1:0",
)

KEBS_AND_KALRO_KNOWLEDGE = [
    {
        "id": "KS-EAS-762",
        "title": "KS EAS 762:2017 Dry Soybeans Specification (Human Food Grade 1)",
        "content": (
            "Moisture content must not exceed 12.0% m/m (maximum 13.5% for Grade 2). "
            "Crude protein must be at least 38.0% on a dry-matter basis. "
            "Foreign matter must not exceed 1.0% m/m, broken/split grains max 5.0%, "
            "and total aflatoxin must remain strictly below 10 ppb (KEBS Kisumu lab release)."
        ),
    },
    {
        "id": "KALRO-SB19-GAZELLE",
        "title": "KALRO Western Kenya Soybean Agronomy Protocol (SB19 & Gazelle)",
        "content": (
            "Plant certified KALRO SB19 (high-protein, 105-115 days, 39-41% protein) or "
            "Gazelle at 45 cm inter-row by 10 cm intra-row spacing. Inoculate seed with "
            "Biofix Bradyrhizobium japonicum at 100 g per 15 kg seed in shade before planting."
        ),
    },
    {
        "id": "KEPHIS-PHI-21",
        "title": "KEPHIS Pre-Harvest Interval (PHI) & Hermetic Post-Harvest Storage",
        "content": (
            "Enforce a strict 21-day Pre-Harvest Interval (PHI) after final foliar application "
            "to prevent Maximum Residue Limit (MRL) rejection. Thresh below 1.5% split rate, "
            "solar-dry on tarpaulins to <=12.0% moisture, and store in PICS triple-layer hermetic bags."
        ),
    },
]


def _grounded_fallback(question: str, county: str | None) -> str:
    q = question.lower()
    location = f" in {county} County" if county else " in Western Kenya"
    if any(k in q for k in ["moisture", "protein", "grade", "aflatoxin", "762", "kebs"]):
        return (
            f"Under **KS EAS 762:2017 (Human Food Grade 1)**{location}, dry soybeans must meet:\n"
            "- **Moisture:** <= 12.0% m/m (Grade 2 ceiling: 13.5%)\n"
            "- **Crude Protein:** >= 38.0% on a dry-matter basis\n"
            "- **Foreign Matter & Splits:** <= 1.0% foreign matter, <= 5.0% broken/split grains\n"
            "- **Aflatoxin Limit:** Strictly < 10 ppb verified via KEBS Kisumu laboratory release."
        )
    if any(k in q for k in ["phi", "harvest", "storage", "pics", "kephis", "spray", "mrl"]):
        return (
            f"Per **KEPHIS-PHI-21** post-harvest and residue compliance{location}:\n"
            "- Enforce a strict **21-day Pre-Harvest Interval (PHI)** after final foliar application.\n"
            "- Thresh gently (< 1.5% split rate), solar-dry on clean tarpaulins to <= 12.0% moisture, "
            "and seal inside **PICS triple-layer hermetic bags**."
        )
    return (
        f"Per **KALRO-SB19-GAZELLE** and **KS EAS 762** protocols{location}:\n"
        "- Plant certified **KALRO SB19** (39-41% protein, 105-115 days) at **45 cm x 10 cm** spacing.\n"
        "- Inoculate seed in shade with **Biofix Bradyrhizobium japonicum** (100 g per 15 kg seed).\n"
        "- Observe the **KEPHIS 21-day PHI** and dry to **<= 12.0% moisture** before hermetic storage."
    )


def query_agronomist_rag(question: str, county: str | None = None) -> dict:
    context_blocks = "\n\n".join(
        f"[{doc['id']}] {doc['title']}: {doc['content']}"
        for doc in KEBS_AND_KALRO_KNOWLEDGE
    )
    county_note = f"Farmer/hub county context: {county} County, Western Kenya." if county else ""

    system_prompt = (
        "You are the SoyaSync Kenya Agronomist & Quality Compliance Specialist. "
        "Answer strictly using the verified KEBS EAS 762, KALRO, and KEPHIS protocols provided below. "
        "Cite exact standard codes (KS EAS 762, KALRO SB19, KEPHIS PHI).\n\n"
        f"{context_blocks}\n{county_note}"
    )

    if os.getenv("AWS_ACCESS_KEY_ID"):
        try:
            client = boto3.client("bedrock-runtime", region_name=AWS_REGION)
            response = client.converse(
                modelId=BEDROCK_MODEL_ID,
                system=[{"text": system_prompt}],
                messages=[{"role": "user", "content": [{"text": question}]}],
                inferenceConfig={"maxTokens": 600, "temperature": 0.2},
            )
            return {
                "answer": response["output"]["message"]["content"][0]["text"],
                "modelId": BEDROCK_MODEL_ID,
                "citations": [
                    {"code": doc["id"], "title": doc["title"]}
                    for doc in KEBS_AND_KALRO_KNOWLEDGE
                ],
            }
        except (ClientError, BotoCoreError):
            pass

    return {
        "answer": _grounded_fallback(question, county),
        "modelId": "soyasync-kebs-kalro-grounded-fallback",
        "citations": [
            {"code": doc["id"], "title": doc["title"]}
            for doc in KEBS_AND_KALRO_KNOWLEDGE
        ],
    }
