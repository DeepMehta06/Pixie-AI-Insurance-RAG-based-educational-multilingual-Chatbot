"""
query_classifier.py — Groq-powered intent classification.
PIXIE ADAPTATION: Insurance-domain intent taxonomy replacing academic intents.
"""

from __future__ import annotations
import json
import logging

from backend.generation.groq_client import GroqClient
from backend.config import settings

logger = logging.getLogger(__name__)

# PIXIE ADAPTATION: Insurance-domain intent types
INSURANCE_INTENT_TYPES = [
    "coverage_explanation",    # "what does my health policy cover?"
    "exclusion_query",         # "what is not covered under dental?"
    "premium_calculation",     # "how much would term insurance cost?"
    "policy_comparison",       # "compare term vs whole life insurance"
    "claim_process",           # "how do I file a cashless claim?"
    "term_definition",         # "what is a deductible?"
    "regulatory_query",        # "what does IRDAI say about free-look period?"
    "grievance_redressal",     # "how do I complain against my insurer?"
    "product_recommendation",  # "which health insurance is best for family?"
    "out_of_scope",            # "what is the weather today?" — graceful decline
]

# Legacy academic intent types — used when INSURANCE_MODE=False
ACADEMIC_INTENT_TYPES = [
    "literature_survey",
    "benchmark_comparison",
    "method_explanation",
    "paper_lookup",
    "trend_analysis",
    "dataset_discovery",
    "author_search",
    "definition",
    "contradiction_check",
    "general",
]

# Active intent list based on mode
INTENT_TYPES = INSURANCE_INTENT_TYPES if settings.INSURANCE_MODE else ACADEMIC_INTENT_TYPES

# PIXIE ADAPTATION: Insurance-domain classification prompt
INSURANCE_CLASSIFICATION_PROMPT = """You are an intent classifier for Pixie, an AI-powered insurance education guide for Indian policyholders.
Classify the user query into exactly ONE of these insurance intent types:

{intents}

CLASSIFICATION GUIDELINES:
- "coverage_explanation": questions about what IS covered, benefits, inclusions, what a policy pays for
  Examples: "Does health insurance cover OPD?", "What is included in my policy?"
- "exclusion_query": questions about what is NOT covered, waiting periods, sub-limits, exclusions, limits
  Examples: "Are pre-existing diseases covered?", "What is not covered under dental insurance?"
- "premium_calculation": cost, pricing, affordability, factors affecting premium, EMI questions
  Examples: "How much does term insurance cost?", "What affects my health insurance premium?"
- "policy_comparison": comparing policy types, insurers, or features against each other
  Examples: "Compare term vs whole life", "Which is better: ULIP or mutual fund?"
- "claim_process": how to file, cashless vs reimbursement, documents needed, claim steps
  Examples: "How do I file a cashless claim?", "What documents are needed for claim?"
- "term_definition": plain-language definition of insurance jargon or terminology
  Examples: "What is a deductible?", "What does sum insured mean?"
- "regulatory_query": IRDAI rules, free-look period, regulations, compliance, policyholder rights
  Examples: "What does IRDAI say about free-look period?", "What are my rights as a policyholder?"
- "grievance_redressal": complaints, ombudsman, consumer forum, how to escalate disputes
  Examples: "How do I complain against my insurer?", "What is the insurance ombudsman?"
- "product_recommendation": which policy/insurer to choose — NOTE: Pixie explains options
  educationally but NEVER recommends a specific insurer as objectively "best"
  Examples: "Which health insurance is best for family?", "Should I buy term or endowment?"
- "out_of_scope": non-insurance queries — weather, sports, general knowledge, cooking, etc.
  Examples: "What is the weather today?", "Who won the cricket match?"

Respond with ONLY a JSON object:
{{"intent": "<intent_type>", "reasoning": "<one sentence>"}}

User query: "{query}"
"""

ACADEMIC_CLASSIFICATION_PROMPT = """You are a query intent classifier for a scientific research platform.
Classify the user query into exactly ONE of these intent types:

{intents}

CLASSIFICATION GUIDELINES:
- "literature_survey": broad questions about a topic area, "what are...", "overview of...", research landscape questions
- "benchmark_comparison": comparing methods/models, "which is better", performance comparisons, leaderboards
- "method_explanation": "how does X work", mechanism questions, architectural details
- "paper_lookup": looking for a specific paper by name, DOI, or unique identifier
- "trend_analysis": questions about research trends over time, "recent advances", evolution of techniques
- "dataset_discovery": looking for datasets, corpora, data resources
- "author_search": looking for an author's work
- "definition": "what is X", terminology questions
- "contradiction_check": conflicting findings, disagreements between papers
- "general": anything else

Respond with ONLY a JSON object:
{{"intent": "<intent_type>", "reasoning": "<one sentence>"}}

User query: "{query}"
"""

# Select active classification prompt based on mode
CLASSIFICATION_PROMPT = INSURANCE_CLASSIFICATION_PROMPT if settings.INSURANCE_MODE else ACADEMIC_CLASSIFICATION_PROMPT


async def classify_intent(query: str, groq: GroqClient) -> str:
    """Classify a user query into one of the intent types."""
    try:
        logger.info("Intent classification started: %r", query)
        prompt = CLASSIFICATION_PROMPT.format(
            intents="\n".join(f"- {i}" for i in INTENT_TYPES),
            query=query,
        )
        response = await groq.complete_fast(
            messages=[{"role": "user", "content": prompt}],
            temperature=0.1,
            max_tokens=200,
        )
        parsed = json.loads(response.strip())
        intent = parsed.get("intent", "general" if not settings.INSURANCE_MODE else "term_definition")
        logger.info("Intent classification raw response: %s", response.strip())
        if intent in INTENT_TYPES:
            logger.info("Intent classification result: %s", intent)
            return intent
        default = "general" if not settings.INSURANCE_MODE else "term_definition"
        return default
    except Exception as e:
        logger.warning("Intent classification failed: %s", e)
        return "general" if not settings.INSURANCE_MODE else "term_definition"
