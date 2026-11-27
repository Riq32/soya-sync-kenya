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


def query_agronomist_rag(question: str, county: str | None = None) -> dict:
    context_blocks = "\n\n".join(
        f"[{doc['id']}] {doc['title']}: {doc['content']}"
        for doc in KEBS_AND_KALRO_KNOWLEDGE
    )
    county_note = f"Farmer/hub county context: {county} County, Western Kenya." if county else ""

    system_prompt = (
        "You are the SoyaSync Kenya Agronomist & Quality Compliance Specialist. "
        "Answer strictly using the verified KEBS EAS 762, KALRO, and KEPHIS protocols provided below. "
        "Cite the exact standard codes (e.g., KS EAS 762, KALRO SB19, KEPHIS PHI) in your response.\n\n"
        f"{context_blocks}\n{county_note}"
    )

    client = boto3.client("bedrock-runtime", region_name=AWS_REGION)
    try:
        response = client.converse(
            modelId=BEDROCK_MODEL_ID,
            system=[{"text": system_prompt}],
            messages=[{"role": "user", "content": [{"text": question}]}],
            inferenceConfig={"maxTokens": 600, "temperature": 0.2},
        )
        answer_text = response["output"]["message"]["content"][0]["text"]
    except (ClientError, BotoCoreError) as exc:
        raise RuntimeError(f"Bedrock inference failed ({BEDROCK_MODEL_ID}): {exc}") from exc

    return {
        "answer": answer_text,
        "modelId": BEDROCK_MODEL_ID,
        "citations": [
            {"code": doc["id"], "title": doc["title"]}
            for doc in KEBS_AND_KALRO_KNOWLEDGE
        ],
    }
