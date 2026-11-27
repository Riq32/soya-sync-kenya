import hashlib
import json


def compute_kebs_eas762_score(
    moisture_pct: float,
    protein_pct: float,
    foreign_matter_pct: float,
    phi_cleared: bool = True,
) -> tuple[int, bool]:
    if not phi_cleared or moisture_pct > 13.5 or foreign_matter_pct > 2.0:
        return 0, False

    score = 100
    if moisture_pct > 12.0:
        score -= int((moisture_pct - 12.0) * 15)
    if protein_pct < 38.0:
        score -= int((38.0 - protein_pct) * 8)
    if foreign_matter_pct > 1.0:
        score -= int((foreign_matter_pct - 1.0) * 12)

    bounded = max(0, min(100, score))
    passed = bounded >= 85 and moisture_pct <= 12.0 and protein_pct >= 38.0
    return bounded, passed


def compute_custody_hash(prev_hash: str, payload: dict) -> str:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    digest_input = f"{prev_hash}:{canonical}".encode("utf-8")
    return hashlib.sha256(digest_input).hexdigest()
