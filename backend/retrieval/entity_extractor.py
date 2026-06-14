"""
entity_extractor.py — Named entity extraction for query grounding.

Extracts the primary subject, entity type, aliases, and critically,
EXCLUSION ENTITIES — things similar to but different from the query subject.

This profile is passed through the entire pipeline and used to:
1. Filter out wrong-entity candidates at reranking
2. Make the compressor reject wrong-entity chunks
3. Instruct the synthesizer to not cross-pollinate entities
4. Run post-synthesis entity consistency verification
"""

from __future__ import annotations
import json
import logging
import re
from dataclasses import dataclass, field
from typing import Optional

from backend.generation.groq_client import GroqClient

logger = logging.getLogger(__name__)

# PIXIE ADAPTATION: Insurance-domain entity extraction prompt
INSURANCE_ENTITY_EXTRACTION_PROMPT = """You are an insurance query entity extractor for Pixie, an Indian insurance education platform.
Your job is to identify the PRIMARY named entity in an insurance query and its closest look-alikes that the query is NOT about.

This is critical for preventing dangerous entity substitution — e.g., applying Star Health's waiting period rules when the user asked about HDFC Ergo.

User query: "{query}"

RULES:
- primary_subject: The single most specific named insurer/product/feature the query is about. null if query is general.
- entity_type: One of: insurer | product_type | policy_feature | regulator | benefit_type | claim_type | general
  * insurer: specific insurance company (Star Health, LIC, HDFC Life, HDFC Ergo, Niva Bupa, ICICI Pru, SBI Life, Max Life)
  * product_type: type of insurance product (ULIP, endowment, term plan, whole life, money-back)
  * policy_feature: specific feature (free-look, NCB, rider, co-pay, sub-limit, waiting period)
  * regulator: IRDAI, ombudsman, consumer forum, IRDA
  * benefit_type: death benefit, maturity benefit, critical illness benefit, survival benefit
  * claim_type: cashless claim, reimbursement claim, pre-auth, direct claim settlement
  * general: generic insurance question without a specific named entity
- entity_aliases: Other names/abbreviations for the same entity (synonyms only).
- exclusion_entities: Entities in the SAME CATEGORY that are NOT what the user asked about. Be generous — cross-insurer contamination is dangerous misinformation.
- domain: Always "insurance"
- requires_entity_grounding: true only when specificity_score >= 0.6
- specificity_score: 0.0-1.0 — how specific/named the entity is (0=totally generic, 1=uniquely named insurer/product)

FEW-SHOT EXAMPLES:

Query: "What are the waiting period rules under Star Health insurance?"
Output: {{"primary_subject": "Star Health", "entity_type": "insurer", "entity_aliases": ["Star Health and Allied Insurance"], "exclusion_entities": ["HDFC Ergo", "New India", "Max Bupa", "Niva Bupa", "United India", "Oriental Insurance"], "domain": "insurance", "requires_entity_grounding": true, "specificity_score": 0.85}}

Query: "What is the free-look period under IRDAI regulations?"
Output: {{"primary_subject": "free-look period", "entity_type": "policy_feature", "entity_aliases": ["free look", "free examination period", "15-day free look"], "exclusion_entities": ["grace period", "lapse period", "revival period"], "domain": "insurance", "requires_entity_grounding": true, "specificity_score": 0.80}}

Query: "Explain the difference between term and whole life insurance"
Output: {{"primary_subject": null, "entity_type": "general", "entity_aliases": [], "exclusion_entities": [], "domain": "insurance", "requires_entity_grounding": false, "specificity_score": 0.10}}

Query: "How does a ULIP work compared to a mutual fund?"
Output: {{"primary_subject": "ULIP", "entity_type": "product_type", "entity_aliases": ["unit linked insurance plan", "unit linked plan", "linked insurance product"], "exclusion_entities": ["mutual fund", "endowment plan", "term plan", "money back plan"], "domain": "insurance", "requires_entity_grounding": true, "specificity_score": 0.82}}

Query: "What is the claim settlement ratio of LIC?"
Output: {{"primary_subject": "LIC", "entity_type": "insurer", "entity_aliases": ["Life Insurance Corporation of India", "Life Insurance Corporation"], "exclusion_entities": ["HDFC Life", "SBI Life", "Max Life", "ICICI Prudential Life", "Bajaj Allianz Life"], "domain": "insurance", "requires_entity_grounding": true, "specificity_score": 0.90}}

Query: "What does health insurance typically cover in India?"
Output: {{"primary_subject": null, "entity_type": "general", "entity_aliases": [], "exclusion_entities": [], "domain": "insurance", "requires_entity_grounding": false, "specificity_score": 0.05}}

Query: "How do I file a cashless claim?"
Output: {{"primary_subject": "cashless claim", "entity_type": "claim_type", "entity_aliases": ["cashless hospitalisation", "cashless treatment", "direct settlement"], "exclusion_entities": ["reimbursement claim", "pre-auth claim"], "domain": "insurance", "requires_entity_grounding": true, "specificity_score": 0.75}}

Query: "What are HDFC Ergo's exclusions under their health policy?"
Output: {{"primary_subject": "HDFC Ergo", "entity_type": "insurer", "entity_aliases": ["HDFC Ergo General Insurance"], "exclusion_entities": ["Star Health", "Niva Bupa", "Care Health", "New India Assurance", "United India"], "domain": "insurance", "requires_entity_grounding": true, "specificity_score": 0.88}}

NOW PROCESS:
Query: "{query}"

Respond ONLY with valid JSON. No prose, no markdown fences.
"""

# Academic entity extraction prompt (legacy — used when INSURANCE_MODE=False)
ACADEMIC_ENTITY_EXTRACTION_PROMPT = """You are a scientific query entity extractor. Your job is to identify the PRIMARY named entity in a research query and its closest look-alikes (exclusion entities) that the query is NOT about.

This is critical for preventing entity substitution hallucinations (e.g., answering about TRIGA reactors when the user asked about RBMK reactors).

User query: "{query}"

RULES:
- primary_subject: The single most specific named entity the query is about. null if query is general.
- entity_type: One of: reactor_type | chemical | drug | organism | technique | material | algorithm | dataset | model | general
- entity_aliases: Other names/abbreviations for the same entity (synonyms only).
- exclusion_entities: Entities in the SAME CATEGORY that are NOT what the user asked about. These are the dangerous look-alikes. Be generous — list all plausible confusables.
- domain: One of: nuclear_physics | chemistry | biology | machine_learning | medicine | materials_science | general
- requires_entity_grounding: true only when specificity_score >= 0.6
- specificity_score: 0.0-1.0 — how specific/named the entity is (0=totally generic, 1=uniquely named artifact)

FEW-SHOT EXAMPLES:

Query: "What is the relationship between the positive void coefficient and RBMK reactor design?"
Output: {{"primary_subject": "RBMK reactor", "entity_type": "reactor_type", "entity_aliases": ["RBMK-1000", "RBMK", "Chernobyl reactor"], "exclusion_entities": ["TRIGA", "PWR", "BWR", "CANDU", "VVER", "pressurized water reactor", "boiling water reactor"], "domain": "nuclear_physics", "requires_entity_grounding": true, "specificity_score": 0.92}}

Query: "How does BERT masked language modeling pretraining work?"
Output: {{"primary_subject": "BERT", "entity_type": "model", "entity_aliases": ["BERT-base", "BERT-large", "bidirectional encoder representations from transformers"], "exclusion_entities": ["RoBERTa", "GPT", "T5", "XLNet", "ALBERT", "DistilBERT"], "domain": "machine_learning", "requires_entity_grounding": true, "specificity_score": 0.88}}

Query: "What are recent advances in transformer architectures?"
Output: {{"primary_subject": null, "entity_type": "general", "entity_aliases": [], "exclusion_entities": [], "domain": "machine_learning", "requires_entity_grounding": false, "specificity_score": 0.15}}

NOW PROCESS:
Query: "{query}"

Respond ONLY with valid JSON. No prose, no markdown fences.
"""

# PIXIE ADAPTATION: Select prompt based on mode
from backend.config import settings as _entity_settings
ENTITY_EXTRACTION_PROMPT = (
    INSURANCE_ENTITY_EXTRACTION_PROMPT if _entity_settings.INSURANCE_MODE
    else ACADEMIC_ENTITY_EXTRACTION_PROMPT
)


@dataclass
class QueryEntityProfile:
    primary_subject: Optional[str] = None
    entity_type: str = "general"
    entity_aliases: list[str] = field(default_factory=list)
    exclusion_entities: list[str] = field(default_factory=list)
    domain: str = "general"
    requires_entity_grounding: bool = False
    specificity_score: float = 0.0


def _safe_default() -> QueryEntityProfile:
    """Return a safe no-op entity profile."""
    return QueryEntityProfile(
        requires_entity_grounding=False,
        specificity_score=0.0,
    )


async def extract_query_entities(
    query: str,
    groq: GroqClient,
) -> QueryEntityProfile:
    """
    Extract named entity profile from a research query.

    Uses a fast Groq call to identify primary subject, aliases, and exclusion entities.
    Never throws — returns a safe default on any failure.

    Args:
        query: The original user query string.
        groq: The GroqClient instance.

    Returns:
        QueryEntityProfile with extracted entity information.
    """
    try:
        prompt = ENTITY_EXTRACTION_PROMPT.format(query=query)
        response = await groq.complete_fast(
            messages=[{"role": "user", "content": prompt}],
            temperature=0.0,
            max_tokens=300,
        )
        raw = response.strip()
        # Strip markdown fences if model wraps output
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

        parsed = json.loads(raw)

        specificity = float(parsed.get("specificity_score", 0.0))
        requires_grounding = bool(parsed.get("requires_entity_grounding", False))
        # Enforce threshold — only ground when specific enough
        if specificity < 0.6:
            requires_grounding = False

        profile = QueryEntityProfile(
            primary_subject=parsed.get("primary_subject") or None,
            entity_type=parsed.get("entity_type", "general"),
            entity_aliases=list(parsed.get("entity_aliases", [])),
            exclusion_entities=list(parsed.get("exclusion_entities", [])),
            domain=parsed.get("domain", "general"),
            requires_entity_grounding=requires_grounding,
            specificity_score=specificity,
        )

        logger.info(
            "Entity profile extracted: subject=%r type=%s domain=%s "
            "aliases=%s exclusions=%s requires_grounding=%s specificity=%.2f",
            profile.primary_subject,
            profile.entity_type,
            profile.domain,
            profile.entity_aliases,
            profile.exclusion_entities,
            profile.requires_entity_grounding,
            profile.specificity_score,
        )
        return profile

    except Exception as exc:
        logger.warning("Entity extraction failed: %s — using safe default", exc)
        return _safe_default()
