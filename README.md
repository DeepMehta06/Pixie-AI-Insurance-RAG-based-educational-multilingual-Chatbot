# Pixie — Insurance Education AI: Deep Technical Reference

> A production-grade, enterprise-scale Retrieval-Augmented Generation system purpose-built for Indian insurance education. Pixie combines multi-source hybrid search, entity-grounded retrieval, a local PDF mode, multilingual synthesis, and a self-evaluating generation loop — all engineered to give consumers accurate, citation-backed insurance guidance without ever endorsing one insurer over another.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Directory Structure](#3-directory-structure)
4. [Backend Core](#4-backend-core)
   - 4.1 [Configuration (`config.py`)](#41-configuration-configpy)
   - 4.2 [Application Entry Point (`main.py`)](#42-application-entry-point-mainpy)
5. [Insurance Knowledge Base](#5-insurance-knowledge-base)
   - 5.1 [Source Catalogue](#51-source-catalogue)
   - 5.2 [Building the KB](#52-building-the-kb)
6. [The RAG Pipeline — End to End](#6-the-rag-pipeline--end-to-end)
   - 6.1 [Stage 0 — Compound Question Decomposition](#61-stage-0--compound-question-decomposition)
   - 6.2 [Stage A — Query Understanding](#62-stage-a--query-understanding)
   - 6.3 [Stage B — External Retrieval (3-Source Hydration)](#63-stage-b--external-retrieval-3-source-hydration)
   - 6.4 [Stage C — Hybrid Local Recall (BM25 + Dense)](#64-stage-c--hybrid-local-recall-bm25--dense)
   - 6.5 [Year Filtering](#65-year-filtering)
   - 6.6 [Paper-First Filtering](#66-paper-first-filtering)
   - 6.7 [Chunk Augmentation](#67-chunk-augmentation)
   - 6.8 [Re-ranking (Pointwise Cross-Encoder)](#68-re-ranking-pointwise-cross-encoder)
   - 6.9 [Pseudo-Relevance Feedback (PRF)](#69-pseudo-relevance-feedback-prf)
   - 6.10 [Parent-Child Chunk Expansion](#610-parent-child-chunk-expansion)
   - 6.11 [Citation Graph Expansion](#611-citation-graph-expansion)
   - 6.12 [Listwise Re-ranking (LLM Second Stage)](#612-listwise-re-ranking-llm-second-stage)
   - 6.13 [Contextual Compression](#613-contextual-compression)
   - 6.14 [Corpus Coverage Check & Entity Abstention](#614-corpus-coverage-check--entity-abstention)
   - 6.15 [Task Planning](#615-task-planning)
   - 6.16 [Evidence Table Building](#616-evidence-table-building)
   - 6.17 [Streaming Synthesis](#617-streaming-synthesis)
   - 6.18 [Post-Synthesis Fixes](#618-post-synthesis-fixes)
   - 6.19 [Math Sandbox Execution & Web Verification](#619-math-sandbox-execution--web-verification)
   - 6.20 [Self-Evaluation + Conditional Regeneration](#620-self-evaluation--conditional-regeneration)
   - 6.21 [Entity Verification](#621-entity-verification)
   - 6.22 [Compound-Question Coverage Audit & Gap-Fill](#622-compound-question-coverage-audit--gap-fill)
   - 6.23 [Citation Rendering](#623-citation-rendering)
7. [Query Understanding Subsystem](#7-query-understanding-subsystem)
   - 7.1 [Intent Classification (10 Insurance Intents)](#71-intent-classification-10-insurance-intents)
   - 7.2 [Query Rewriting & Expansion](#72-query-rewriting--expansion)
   - 7.3 [Entity Extraction & Entity Grounding](#73-entity-extraction--entity-grounding)
8. [Chunking Strategy](#8-chunking-strategy)
9. [PDF Mode (Local Document Q&A)](#9-pdf-mode-local-document-qa)
   - 9.1 [How PDF Mode Works](#91-how-pdf-mode-works)
   - 9.2 [Session Management](#92-session-management)
   - 9.3 [BM25 Retrieval Inside PDF Mode](#93-bm25-retrieval-inside-pdf-mode)
   - 9.4 [Ollama Synthesis (phi3:latest)](#94-ollama-synthesis-phi3latest)
   - 9.5 [Requirements for PDF Mode](#95-requirements-for-pdf-mode)
   - 9.6 [PDF Mode API Reference](#96-pdf-mode-api-reference)
10. [Generation Pipeline](#10-generation-pipeline)
    - 10.1 [Planner](#101-planner)
    - 10.2 [Synthesizer](#102-synthesizer)
    - 10.3 [Self-Evaluator](#103-self-evaluator)
    - 10.4 [Math Web Verifier](#104-math-web-verifier)
11. [External Integrations](#11-external-integrations)
    - 11.1 [Exa (Primary Web Search)](#111-exa-primary-web-search)
    - 11.2 [Tavily (Fallback Web Search)](#112-tavily-fallback-web-search)
    
12. [Frontend Architecture](#12-frontend-architecture)
    - 12.1 [Component Tree](#121-component-tree)
    - 12.2 [State Management (Zustand)](#122-state-management-zustand)
    - 12.3 [SSE Event Loop](#123-sse-event-loop)
    - 12.4 [Multilingual UI (13 Languages)](#124-multilingual-ui-13-languages)
    - 12.5 [PDF Mode UI](#125-pdf-mode-ui)
13. [Insurance-Specific Safety Mechanisms](#13-insurance-specific-safety-mechanisms)
14. [Configuration Reference](#14-configuration-reference)
15. [Indexes & Data Stores](#15-indexes--data-stores)
16. [API Reference](#16-api-reference)
17. [Setup & Deployment](#17-setup--deployment)
18. [Design Decisions & Trade-offs](#18-design-decisions--trade-offs)

---

## 1. Project Overview

Pixie is a **consumer-facing insurance education assistant** for the Indian market. It answers questions about health, life, motor, and general insurance using a combination of:

- **Official regulatory documents** (IRDAI circulars, regulations, annual reports)
- **Real-time web search** (Exa + Tavily, domain-filtered to authoritative insurance sites)

- **Uploaded PDF documents** (your own policy copy, queried locally via Ollama)

Every answer is citation-backed, entity-grounded (prevents mixing up details from different insurers), evaluated automatically for quality, and accompanied by mandatory consumer disclaimers. Pixie explicitly **does not** recommend one insurer over another — it educates, explains, and cites.

---

## 2. High-Level Architecture

```
User Query (HTTP)
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│                     FastAPI Backend                         │
│                                                             │
│  ┌──────────────────┐   ┌──────────────────────────────┐   │
│  │  Query Pipeline  │   │     PDF Mode Pipeline        │   │
│  │                  │   │                              │   │
│  │ Intent Classify  │   │ Upload → Chunk → BM25 Index  │   │
│  │ Query Rewrite    │   │ Query → BM25 Retrieve        │   │
│  │ Entity Extract   │   │ Ollama phi3 Synthesize       │   │
│  │                  │   │ Stream via SSE               │   │
│  │  ┌─────────────┐ │   └──────────────────────────────┘   │
│  │  │  Retrieval  │ │                                       │
│  │  │  ─────────  │ │   ┌────────────────────────────┐      │
│  │  │  Exa (web)  │ │   │       LLM Layer            │      │
│  │  │  Tavily     │ │   │  Groq (llama-3.3-70b) main  │     │
│  │  │  Sem.Scholar│ │   │  Groq (llama-3.1-8b) fast  │      │
│  │  │  BM25 local │ │   │  Ollama (phi3) PDF mode     │     │
│  │  │  Dense vecs │ │   └────────────────────────────┘      │
│  │  └─────────────┘ │                                       │
│  │                  │   ┌────────────────────────────┐      │
│  │  Re-rank         │   │      Indexes & Storage     │      │
│  │  PRF             │   │  SQLite metadata DB        │      │
│  │  Graph expand    │   │  BM25 (inverted index)     │      │
│  │  LLM re-rank     │   │  Dense (BAAI embeddings)   │      │
│  │  Compress        │   │  Citation graph (PageRank) │      │
│  │  Plan            │   │  Embedding cache           │      │
│  │  Synthesize      │   └────────────────────────────┘      │
│  │  Evaluate        │                                       │
│  │  Verify          │                                       │
│  └──────────────────┘                                       │
└─────────────────────────────────────────────────────────────┘
       │
       ▼ SSE stream (tokens, events, evidence, citations)
┌─────────────────────────────────┐
│       React Frontend            │
│  Chat UI  │  Evidence Panel     │
│  PDF Mode │  Language Selector  │
│  Sidebar  │  Math Rendering     │
└─────────────────────────────────┘
```

---

## 3. Directory Structure

```
papermind1/
├── backend/
│   ├── api/
│   │   └── routes/
│   │       ├── chat.py              # Main 2000+ line RAG endpoint
│   │       └── pdf_mode.py          # PDF upload + streaming chat
│   ├── generation/
│   │   ├── planner.py               # Confidence assessment, format selection
│   │   ├── synthesizer.py           # LLM answer generation (streaming)
│   │   ├── self_evaluator.py        # 9-dimension quality scoring + regen
│   │   ├── math_web_verifier.py     # Python code block verification
│   │   └── ollama_client.py         # Local Ollama HTTP client
│   ├── retrieval/
│   │   ├── query_classifier.py      # 10-intent insurance taxonomy
│   │   ├── query_rewriter.py        # Domain expansion + BM25/dense queries
│   │   └── entity_extractor.py      # Entity grounding + exclusion list
│   ├── ingestion/
│   │   ├── chunker.py               # 5-granularity document chunker
│   │   └── insurance_kb_builder.py  # One-shot IRDAI/insurer KB ingestion
│   ├── indexing/
│   │   ├── bm25_index.py            # BM25 inverted index (k1=1.2, b=0.85)
│   │   ├── dense_index.py           # BAAI/bge dense vectors
│   │   └── colbert_index.py         # Optional ColBERT late-interaction
│   ├── integrations/
│   │   ├── exa_client.py            # Primary web search
│   │   ├── tavily_client.py         # Fallback web search
│   │   
│   ├── citation/
│   │   ├── citation_graph.py        # PageRank authority scoring
│   │   └── citation_renderer.py     # [CIT:id] → metadata card
│   ├── pdf_mode/
│   │   └── session_store.py         # In-memory PDF session registry
│   ├── config.py                    # 80+ settings, frozen dataclass
│   └── main.py                      # FastAPI app + singleton init
├── frontend/
│   └── src/
│       ├── App.tsx                  # Root layout + routing
│       ├── components/
│       │   ├── QueryInput.tsx       # Chat input, file upload, recency filter
│       │   ├── EvidencePanel.tsx    # Citation evidence sidebar
│       │   ├── Sidebar.tsx          # Conversation history
│       │   ├── WelcomeScreen.tsx    # Onboarding + example queries
│       │   ├── PdfModeView.tsx      # Full PDF mode interface
│       │   └── LanguageSelector.tsx # First-time language picker
│       ├── stores/
│       │   ├── chatStore.ts         # Conversation state + SSE loop
│       │   ├── pdfModeStore.ts      # PDF session state
│       │   └── languageStore.ts     # Language preference
│       ├── lib/
│       │   ├── api.ts               # Typed API client
│       │   └── translations.ts      # 13-language UI strings
│       └── types/index.ts           # TypeScript domain types
└── data/                            # IRDAI PDFs, parsed cache, rate charts
```

---

## 4. Backend Core

### 4.1 Configuration (`config.py`)

All settings live in a **frozen dataclass** (`Settings`). Immutability prevents accidental mid-request configuration drift. Key groups:

#### LLM Settings
| Setting | Value | Purpose |
|---|---|---|
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | Primary synthesis, evaluation |
| `GROQ_FAST_MODEL` | `llama-3.1-8b-instant` | Fast operations (PRF, compression) |
| `GROQ_MAX_TOKENS` | 2048 | Max output tokens |
| `GROQ_TPM_LIMIT` | 12000 | Tokens-per-minute rate limiter |
| `OLLAMA_MODEL` | `phi3:latest` | Local PDF mode synthesis |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Local Ollama endpoint |

#### Embedding & Index Settings
| Setting | Value | Purpose |
|---|---|---|
| `EMBEDDING_MODEL` | `BAAI/bge-base-en-v1.5` | Dense vector encoding |
| `BM25_K1` | 1.2 | BM25 term saturation |
| `BM25_B` | 0.85 | BM25 document length norm |
| `HYBRID_ALPHA` | 0.7 | Dense weight in hybrid RRF fusion |

#### Insurance-Specific Settings
| Setting | Default | Purpose |
|---|---|---|
| `INSURANCE_MODE` | `True` | Activates all insurance-specific logic |
| `PRODUCT_RECOMMENDATION_BLOCKED` | `True` | Never say "Insurer X is better than Y" |
| `INSURANCE_DISCLAIMER_ENABLED` | `True` | Mandatory disclaimer on every response |
| `REGULATORY_QUERY_YEAR_WINDOW` | `1` | Auto-tighten IRDAI queries to 1 year |
| `INSURER_ENTITY_PENALTY` | `0.60` | Score penalty for cross-insurer contamination |
| `TAVILY_INCLUDE_DOMAINS` | List | Domain whitelist for insurance search |

#### Retrieval Tuning
| Setting | Default | Purpose |
|---|---|---|
| `TOP_K_BM25` | 500 | BM25 recall pool |
| `TOP_K_DENSE` | 500 | Dense recall pool |
| `RERANKER_TOP_K` | 100 | After cross-encoder reranking |
| `FINAL_TOP_K` | 15 | Final evidence passed to synthesizer |
| `RERANKER_THRESHOLD` | 0.35 | Hard floor for reranker inclusion |
| `CORPUS_MIN_ENTITIES` | 2 | Minimum entity-consistent chunks for non-abstention |

### 4.2 Application Entry Point (`main.py`)

FastAPI uses an **async lifespan context manager** — all expensive singletons are initialized once at startup and shared across all requests:

```
Startup sequence:
  1. Load & validate Settings (crash on missing API keys)
  2. Initialize SQLite MetadataStore
  3. Build EmbeddingCache (pre-warms vectors for known documents)
  4. Build BM25Index (tokenize all chunks, compute IDF)
  5. Build DenseIndex (encode all chunks → BAAI embeddings)
  6. Load cross-encoder Reranker (BAAI/bge-reranker-base)
  7. Build CitationGraph → compute PageRank authority scores
  8. Build ColBERT index (optional, config-gated)
  9. Audit year metadata coverage (logs warning if >10% chunks have no year)
  10. Log index sizes, ready to serve
```

All these objects are passed as **app state** (`app.state.X`) so route handlers access them without globals or re-initialization.

---

## 5. Insurance Knowledge Base

### 5.1 Source Catalogue

The KB is pre-seeded with official Indian insurance regulatory documents:

| Document | Type | Category |
|---|---|---|
| IRDAI Master Circular on Health Insurance 2024 | Regulatory | Health |
| IRDAI Master Circular on Life Insurance 2024 | Regulatory | Life |
| IRDAI (Insurance Products) Regulations 2024 | Regulatory | All |
| IRDAI Annual Report 2023-24 | Regulatory | All |
| Protection of Policyholders' Interests Regulations | Regulatory | All |
| Motor Insurance Circular 2023 | Regulatory | Motor |
| Claims Settlement Regulations | Regulatory | All |
| Grievance Redressal Regulations | Regulatory | All |
| Guidelines — Standard Individual Health Product | Regulatory | Health |
| Guidelines — Standard Personal Accident Product | Regulatory | Accident |
| Guidelines — Standard Travel Insurance Product | Regulatory | Travel |
| Guidelines — Telemedicine, Wellness, Migration/Portability | Regulatory | Health |
| ICICI Prudential Policy Documents | Insurer-specific | Life |

All IRDAI-sourced documents are marked `is_regulatory=True` and `is_peer_reviewed=True` in metadata — this elevates them in trust-tier scoring and triggers stricter accuracy evaluation during self-evaluation.

### 5.2 Building the KB

Run once to download, parse, chunk, embed, and index all insurance documents:

```bash
python -m backend.ingestion.insurance_kb_builder
```

The builder:
1. Downloads PDFs from configured URLs (or reads local copies from `data/`)
2. Parses PDFs using PyMuPDF / pdfplumber
3. Applies insurance-specific metadata overrides (category, regulatory flags, year)
4. Runs the 5-granularity chunker on each document
5. Computes BAAI embeddings for all chunks (cached to disk)
6. Builds BM25 and dense indexes
7. Persists chunk metadata to SQLite

---

## 6. The RAG Pipeline — End to End

The main chat endpoint (`POST /api/chat`) executes a **23-stage pipeline**. Every stage is individually timed and logged. Here is the complete walkthrough.

### 6.1 Stage 0 — Compound Question Decomposition

Before any retrieval begins, the query is examined for **multi-part structure**:

- Detects conjunctions: "AND", "also", "as well as", "plus", "along with"
- Detects list-style questions: "What is X, Y, and Z?"
- Splits into `sub_questions: List[str]`

Example:
```
Input:  "What does Star Health cover AND how do I file a cashless claim?"
Output: ["What does Star Health cover?", "How do I file a cashless claim?"]
```

These sub-questions are carried through the pipeline and used in **Stage 22** to audit and gap-fill each part independently.

### 6.2 Stage A — Query Understanding

Three parallel operations run simultaneously:

#### Intent Classification
The query is classified into one of 10 insurance intents (or 9 academic intents when `INSURANCE_MODE=False`):

| Intent | Description | Example |
|---|---|---|
| `coverage_explanation` | What IS covered by this policy | "Does my health plan cover dental?" |
| `exclusion_query` | What is NOT covered, waiting periods | "What are pre-existing disease exclusions?" |
| `premium_calculation` | Pricing, cost factors, how premiums are computed | "How is my car insurance premium calculated?" |
| `policy_comparison` | Compare insurers or product types (educational) | "How does term vs whole life differ?" |
| `claim_process` | Cashless vs reimbursement, filing steps, timelines | "How do I file a cashless claim at a hospital?" |
| `term_definition` | Plain language explanation of insurance jargon | "What is a deductible?" |
| `regulatory_query` | IRDAI rules, policyholder legal rights | "What does IRDAI say about claim settlement timelines?" |
| `grievance_redressal` | Complaint escalation, ombudsman process | "How do I complain to the insurance ombudsman?" |
| `product_recommendation` | Feature comparison (education only, no endorsement) | "Which type of plan suits a 30-year-old?" |
| `out_of_scope` | Non-insurance queries — gracefully declined | "What is the capital of France?" |

`out_of_scope` triggers an immediate short-circuit: no retrieval is performed, and a polite canned response is returned in under 200ms.

#### Query Rewriting
The classified query is rewritten into three parallel search representations:

- **`dense_query`**: Semantically rich sentence for vector search (preserves nuance)
- **`bm25_query`**: 8–12 high-value keywords for inverted index search


Insurance-specific expansions applied automatically:
```
"deductible"  → "excess amount" OR "out-of-pocket"
"term plan"   → "term life insurance" OR "pure risk cover"
"mediclaim"   → "health insurance" OR "medical insurance"
"NCB"         → "no claim bonus" OR "cumulative bonus"
"TPA"         → "third party administrator"
"ULIP"        → "unit linked insurance plan"
"SI/SA"       → "sum insured" OR "sum assured"
"IRDAI"       → "Insurance Regulatory and Development Authority of India"
```

**Auto-recency for regulatory queries**: If intent is `regulatory_query` and the user said "any" time window, it auto-tightens to 1 year (IRDAI rules change frequently).

#### Entity Extraction
See [Section 7.3](#73-entity-extraction--entity-grounding) for full details.

### 6.3 Stage B — External Retrieval (3-Source Hydration)

Three external sources are queried to bring in fresh, authoritative content not yet in the local index:

#### Exa (Primary — 40 results)
- Neural semantic search + keyword hybrid
- Filtered to insurance domain whitelist: `irdai.gov.in`, `policybazaar.com`, `starhealth.in`, `hdfcergo.com`, `licindia.in`, `maxbupa.com`, `niaonline.org`
- Auto-appends "India" and "IRDAI" context to all queries
- Requests highlights (top 5 per result, max 3 per URL) for snippet extraction
- Livecrawl enabled (8-second timeout) for freshness of regulatory URLs
- Results scored by: **term overlap** + **content richness** + **domain authority** + **recency**

#### Tavily (Fallback — 8 results)
- Only queried if Exa returns fewer than 2 usable results
- Topic: `"news"` for benchmark/trend queries, `"general"` for others
- Same domain filtering as Exa
- Max 40,000 characters per result
- User-Agent: `"Pixie/1.0 — Insurance Education Guide"`



All external results are **auto-ingested** into the local index with metadata persistence, so they enrich future queries too.

### 6.4 Stage C — Hybrid Local Recall (BM25 + Dense)

Two retrieval signals are fused via **Reciprocal Rank Fusion (RRF)**:

```
BM25(query) → top 500 candidates (by term frequency score)
Dense(query) → top 500 candidates (by cosine similarity)
                    │
                    ▼
            RRF fusion with k=60
            Score = Σ 1/(k + rank_i)
                    │
                    ▼
         Top 300 fused candidates
```

**External source boost**: Documents ingested from Exa or Tavily receive a **1.5× score multiplier** in the fused score, ensuring recently fetched authoritative content ranks above stale local documents of equal relevance.

### 6.5 Year Filtering

The pipeline applies year constraints at this stage:

- **Explicit constraints**: "between 2020 and 2024" → parsed as `year_min=2020, year_max=2024`
- **Implicit recency signals**:
  - "latest" / "current" / "new" → `year_min = current_year - 1`
  - "recent" / "updated" → `year_min = current_year - 2`
- **Auto-tighten**: For benchmark/trend/regulatory queries where user said "any", auto-set to last 2 years
- Documents with **no year metadata** are not filtered out — they pass through to avoid discarding regulatory PDFs that lack year stamps

### 6.6 Paper-First Filtering

After year filtering, candidates are scored by **relevance to the original query** using title + abstract term overlap. The top 8 papers are selected as the **primary evidence set**. This focuses the pipeline on the most query-relevant documents before expensive re-ranking.

### 6.7 Chunk Augmentation

For the top 6 primary papers, additional chunks are fetched from the local index at multiple granularities:
- Document-level chunks (abstract + conclusion)
- Section-level chunks of the relevant sections
- Passage-level sliding window chunks
- Claim-level sentence chunks
- Table-level serialized data

Each additional chunk is scored by: **query term overlap** + **section boost** (results section scores higher than discussion, which scores higher than methods). Top augmented chunks are merged into the candidate pool.

### 6.8 Re-ranking (Pointwise Cross-Encoder)

All candidates from the fused pool are passed through a **BAAI cross-encoder reranker** (`BAAI/bge-reranker-base`):

```
For each candidate chunk:
  score = cross_encoder(query, chunk_text)
  if chunk.entity != query.entity:
    score -= INSURER_ENTITY_PENALTY (0.60)
  
Filtering:
  1. Hard threshold: discard if score < RERANKER_THRESHOLD (0.35)
  2. Elbow-drop: discard if score drops >50% from previous
  3. Keep top RERANKER_TOP_K (100) survivors
```

The **entity penalty** (−0.60) is the core cross-insurer contamination defense: a chunk about HDFC Ergo policies when the user is asking about Star Health gets penalized heavily, pushing it out of the final evidence window.

### 6.9 Pseudo-Relevance Feedback (PRF)

The top 5 re-ranked results are used to **expand the query**:

1. Extract high-frequency, high-specificity terms from top result texts
2. Filter out stop words and query terms already present
3. Construct a PRF-expanded BM25 query
4. Run a secondary BM25 search (30 results)
5. Keep the top 10 **new** results not already in the candidate pool
6. Add them at the tail of the candidate pool

PRF catches important terminology that wasn't in the original query — e.g., the user asks "cashless claim", PRF expands to include "pre-authorization", "network hospital", "TPA approval", which retrieves more precise policy condition chunks.

### 6.10 Parent-Child Chunk Expansion

For each top candidate, the pipeline fetches:
- Its **parent section chunk** (the full section it belongs to)
- Its **sibling passage chunks** (adjacent passages in the same document)

This provides full context around key evidence, preventing the synthesizer from working with decontextualised fragments. A claim like "waiting period is 2 years" needs the surrounding policy text to be accurately attributed.

### 6.11 Citation Graph Expansion

A **PageRank-weighted citation graph** is maintained across all indexed documents:

```
For each top-10 candidate:
  → Fetch papers it cites (outgoing edges)
  → Fetch papers that cite it (incoming edges)
  → Score by: citation_count × PageRank_authority
  → Add top 25 new papers from graph traversal
```

This surfaces authoritative background documents — for example, if the top result cites the IRDAI Master Circular, the circular itself gets added to the evidence pool even if it wasn't retrieved by the original query.

### 6.12 Listwise Re-ranking (LLM Second Stage)

The top 12 candidates are passed to **Groq LLaMA-3.3-70b** for holistic listwise re-ranking:

- The LLM receives all 12 chunks simultaneously and re-orders them by:
  - Relevance to the specific question asked
  - Comprehensiveness (covers more aspects of the query)
  - Coherence with other top chunks
  - Recency and regulatory authority

This catches cases where the cross-encoder ranked a superficially similar chunk over a genuinely more relevant one.

### 6.13 Contextual Compression

Each top candidate is compressed by the fast LLM (`llama-3.1-8b-instant`):

- Removes boilerplate, headers, and fluff
- Abbreviates definitions already covered by other candidates
- Preserves all numeric values, policy conditions, and citation anchors
- Adds emphasis markers for key facts

This frees up context window space in the final synthesis call, allowing more distinct evidence items to fit.

### 6.14 Corpus Coverage Check & Entity Abstention

For **entity-grounded queries** (e.g., asking specifically about Star Health):

```
Count chunks where chunk.entity == query.entity
If count < CORPUS_MIN_ENTITIES (2):
  → ABSTAIN: "I don't have sufficient information about [entity] in my knowledge base"
  → Return without synthesis
```

This prevents Pixie from confidently answering with details from the wrong insurer, which could mislead consumers about their actual policy terms.

### 6.15 Task Planning

The `Planner` module evaluates retrieval sufficiency and assigns a **response format**:

#### Sufficiency Criteria (pass if any is true)
- Sources ≥ 2 AND confidence ≥ 0.40 AND unique papers ≥ 2
- Sources ≥ 3 AND peer-reviewed ≥ 1
- Sources ≥ 5

#### Confidence Levels
| Level | Condition |
|---|---|
| `high` | confidence ≥ 0.70 AND peer-reviewed ≥ 2 |
| `medium` | confidence ≥ 0.45 |
| `low` | everything else |

#### Response Formats (Insurance Mode)
| Format | When Used |
|---|---|
| `structural_bullets` | General coverage explanations |
| `exclusion_list` | Exclusion queries (itemized) |
| `factor_breakdown` | Premium calculation queries |
| `comparison_table` | Policy comparison queries |
| `numbered_steps` | Claim process queries |
| `definition_card` | Term definition queries |
| `regulatory_brief` | IRDAI regulatory queries |
| `process_guide` | Grievance redressal queries |
| `feature_comparison` | Product recommendation queries |

### 6.16 Evidence Table Building

All surviving candidates are organized into a **structured evidence table** passed to the synthesizer:

```json
{
  "evidence_id": "E001",
  "title": "IRDAI Master Circular on Health Insurance 2024",
  "section": "Chapter 3: Exclusions",
  "passage": "Pre-existing diseases are excluded for a waiting period of...",
  "year": 2024,
  "source_url": "https://irdai.gov.in/...",
  "is_regulatory": true,
  "entity": "IRDAI",
  "confidence": 0.87
}
```

Rows are deduplicated (same passage from same document merged), and the table is trimmed if total token count exceeds the **adaptive TPM limit** (`GROQ_TPM_LIMIT` - synthesis_budget). Low-confidence rows are trimmed first.

### 6.17 Streaming Synthesis

The synthesizer sends the evidence table + system prompt to **Groq LLaMA-3.3-70b** and streams the response token-by-token via SSE.

#### Insurance System Prompt (12 Hard Rules)

```
RULE 1:  Every factual claim MUST end with [CIT:evidence_id]
RULE 2:  NEVER fabricate coverage terms, exclusions, or premium amounts
RULE 3:  NEVER recommend one insurer as better than another
RULE 4:  APPEND mandatory disclaimer: "This is for educational purposes only..."
RULE 5:  Cite document name AND section, not just evidence ID
RULE 6:  Out-of-scope queries → canned decline response, no RAG
RULE 7:  Distinguish IRDAI regulations from insurer-specific terms
RULE 8:  Premium calculation → explain factors, then refer to insurer's calculator
RULE 9:  Define all jargon on first use (TPA, NCB, SI, ULIP, etc.)
RULE 10: If all evidence is about Insurer A, answer ONLY about Insurer A
RULE 11: Do NOT apply coverage details of Insurer B when answering about Insurer A
RULE 12: If entities are mixed in evidence, explicitly note the discrepancy
```

**Adaptive evidence fitting**: If the evidence table + system prompt exceeds 11,400 tokens (Groq TPM limit), evidence rows are trimmed starting from the lowest-confidence, newest-ingested rows until fit.

**Language handling**: If the user queried in Hindi, Bengali, Tamil, or another of the 13 supported languages, the synthesis prompt is modified to respond in that language.

### 6.18 Post-Synthesis Fixes

After synthesis completes, the response is passed through a **markdown fixer**:

- Detects Markdown tables missing separator rows (`|---|---|`)
- Detects tables where the header row is malformed
- Injects missing separators and re-validates column counts
- Ensures bold/italic markers are closed
- No LLM call — pure string manipulation

### 6.19 Math Sandbox Execution & Web Verification

If the synthesized response contains ````python` code blocks:

1. **Extract** all code blocks
2. **Inject** evidence variables: key numeric values from the evidence table are injected as Python variables before the code runs (e.g., `sum_insured = 500000`)
3. **Execute** in a sandboxed subprocess with a 10-second timeout
4. **Capture** stdout + return value
5. **Verify** via web search (see [Section 10.4](#104-math-web-verifier))
6. **Display** only if verdict is `verified` or `plausible`; flag if `incorrect`

This is used for premium calculation queries where the synthesizer writes a Python formula.

### 6.20 Self-Evaluation + Conditional Regeneration

The completed answer is evaluated by a **second Groq LLM call** on 9 weighted dimensions:

| Dimension | Weight | What it checks |
|---|---|---|
| `completeness` | 15% | Does it answer all parts of the question? |
| `citation_density` | 15% | Are all facts cited with [CIT:X]? |
| `specificity` | 10% | Specific facts vs vague generalities? |
| `coherence` | 10% | Logical flow, no contradictions? |
| `table_quality` | 5% | Are comparison tables well-formed? |
| `entity_consistency` | 15% | Is it about the right insurer/product? |
| `parametric_contamination` | 10% | Does it use LLM training data instead of evidence? |
| `regulatory_accuracy` | 10% | Are IRDAI claims accurate and cited? |
| `consumer_safety` | 10% | Are disclaimers present? No harmful advice? |

#### Insurance Hard-Fails (trigger immediate regeneration)
- Overall score ≤ 2.0
- Composite weighted score < 2.5
- `entity_consistency` ≤ 1 — answer is about the wrong insurer
- `regulatory_accuracy` ≤ 2 — IRDAI claims appear fabricated
- `consumer_safety` ≤ 2 — missing disclaimers or misleading advice

Up to **2 regeneration attempts** are made. Each regeneration includes a targeted fix prompt: "The previous answer scored 1/5 on entity_consistency. You answered about HDFC Ergo but the question was about Star Health. Strictly use only evidence from [E001], [E003], [E007]."

### 6.21 Entity Verification

After synthesis, a final entity check runs:

- Extracts the insurer/product names mentioned in the final answer
- Compares against `query.entity_profile.primary_entity`
- If a different entity appears prominently → `entity_warning` event sent to frontend
- Frontend displays a yellow banner: "⚠ This answer may reference [other entity]. Please verify against your specific policy."

### 6.22 Compound-Question Coverage Audit & Gap-Fill

For multi-part questions (detected in Stage 0):

1. For each `sub_question` in the decomposed list:
   - Check if the synthesized answer covers it (LLM audit)
   - Classify coverage as: `FULLY_ANSWERED`, `PARTIALLY_ANSWERED`, or `MISSING`

2. For `MISSING` sub-questions:
   - Run an **aggressive gap-fill**: 6 papers, top_k=8, 800-token synthesis budget
   - Append the gap-fill answer to the main response

3. For `PARTIALLY_ANSWERED` sub-questions:
   - Run a **lightweight gap-fill**: 3 papers, top_k=5, 400-token budget
   - Append the supplement

This ensures compound questions like "What does Star Health cover AND what are the exclusions AND how do I claim?" get all three parts answered even if the main synthesis focused on the first.

### 6.23 Citation Rendering

After all generation is complete:

1. **Verification pass**: All `[CIT:evidence_id]` tags in the response are checked against the evidence table — orphaned citation tags are flagged and removed
2. **Card generation**: Each cited evidence ID becomes a structured citation card:
   ```json
   {
     "id": "E001",
     "title": "IRDAI Master Circular on Health Insurance 2024",
     "authors": ["IRDAI"],
     "year": 2024,
     "venue": "irdai.gov.in",
     "section": "Chapter 3: Exclusions",
     "url": "https://irdai.gov.in/..."
   }
   ```
3. These cards are sent as the `evidence` SSE event and displayed in the **Evidence Panel** in the frontend

---

## 7. Query Understanding Subsystem

### 7.1 Intent Classification (10 Insurance Intents)

The classifier uses a **zero-shot Groq prompt** with the intent taxonomy as a structured schema. It returns:
- `primary_intent`: One of the 10 intents
- `confidence`: 0.0–1.0
- `secondary_intent`: Optional secondary (for compound queries)
- `requires_recency`: Boolean (IRDAI queries auto-set this)
- `year_range`: Explicit years if the query mentions them

### 7.2 Query Rewriting & Expansion

The rewriter produces three forms:

```python
@dataclass
class RewrittenQuery:
    dense_query: str          # Full semantic sentence for vector search
    bm25_query: str           # 8-12 keywords for inverted index
    arxiv_queries: List[str]  # 2-3 academic search variants
    expanded_terms: List[str] # Domain-specific expansions applied
    year_constraint: Optional[YearRange]
    requires_recency: bool
```

For a query like "What is cashless hospitalisation?":
```
dense_query: "How does cashless hospitalisation work in Indian health insurance and what is the process?"
bm25_query: "cashless hospitalisation network hospital TPA pre-authorization health insurance India"
arxiv_queries: ["cashless medical treatment insurance India", "third party administrator health claims"]
expanded_terms: ["network hospital", "pre-authorization", "TPA"]
```

### 7.3 Entity Extraction & Entity Grounding

The entity extractor identifies the **primary subject** of the query and all **entities that must be excluded**:

```python
@dataclass
class EntityProfile:
    primary_entity: str         # "Star Health", "term plan", "cashless claim"
    entity_type: EntityType     # insurer | product_type | policy_feature | ...
    exclusion_entities: List[str]  # Insurers/products NOT being asked about
    specificity_score: float    # 0.0 (generic) to 1.0 (very specific)
    requires_entity_grounding: bool
```

For "What does Star Health cover for diabetes?":
```
primary_entity: "Star Health"
entity_type: insurer
exclusion_entities: ["HDFC Ergo", "New India Assurance", "Max Bupa", "Niva Bupa", "Care Health"]
specificity_score: 0.92
requires_entity_grounding: True
```

The `exclusion_entities` list is used to:
1. Apply the **−0.60 reranker penalty** to any chunk mentioning excluded entities
2. Trigger the **corpus coverage check** (abstain if <2 Star Health chunks found)
3. Constrain the **synthesis prompt** with explicit entity lock rules
4. Run **post-synthesis entity verification**

---

## 8. Chunking Strategy

The `Chunker` processes each document into **5 parallel granularity levels**:

### 1. Document-Level Chunks
- Abstract + Conclusion merged into one chunk
- Captures the document's key claims and summary findings
- Used for high-level intent matching

### 2. Section-Level Chunks
- Full sections: Abstract, Introduction, Methods, Results, Discussion, Conclusion
- For insurance PDFs: Chapter-level splits by heading detection
- Preserves section context without fragmentation

### 3. Passage-Level Chunks (Primary Retrieval Granularity)
- **Sliding window**: 512 tokens, 410-token stride (102-token overlap)
- Overlap prevents evidence from being split across chunk boundaries
- Annotated with page number, section, position (start/middle/end)

### 4. Claim-Level Chunks
- Individual claim-bearing sentences
- Detected by: sentence endings with numeric values, percentage figures, policy conditions, "shall", "must", "is defined as"
- Used for high-precision citation grounding

### 5. Table-Level Chunks
- Markdown tables detected by `|` patterns
- Serialized to `key: value` text pairs for embedding
- Also stored as raw Markdown for display

**Token estimation**: `word_count × 0.75 ≈ token_count` (English rule of thumb)

---

## 9. PDF Mode (Local Document Q&A)

PDF mode allows users to upload **any insurance policy document** (their actual policy copy, product brochure, or rate chart) and ask questions that are answered **strictly from that document** — no external knowledge, no web search, no cross-document contamination.

### 9.1 How PDF Mode Works

```
User uploads PDF
      │
      ▼
FastAPI receives multipart/form-data (max 50 MB)
      │
      ▼
PyMuPDF parses PDF → raw text per page
      │
      ▼
Sliding-window chunker (280 words, 40-word overlap)
  → Each chunk tagged with page_number
      │
      ▼
BM25 TF-IDF index built in-memory for this session
  → tokenized chunks, IDF computed, TF-IDF vectors stored
      │
      ▼
Session created: {session_id, title, chunks, bm25_index, created_at}
Session ID returned to frontend
      │
      ▼
User sends query + session_id
      │
      ▼
Query tokenized → BM25 scored against all chunks
  → Top 7 chunks selected (by cosine similarity of TF-IDF vectors)
      │
      ▼
Ollama phi3:latest generates answer from 7 chunks only
  System prompt: "Answer ONLY from the provided document.
                  If the document does not contain the answer, say so.
                  Never use outside knowledge."
      │
      ▼
Response streamed via SSE: pdf_status → pdf_token... → pdf_done
```

### 9.2 Session Management

Sessions are stored in a **module-level Python dict** (`SESSION_STORE: Dict[str, PdfSession]`):

```python
@dataclass
class PdfSession:
    session_id: str
    title: str           # PDF filename
    chunks: List[str]    # All text chunks
    page_map: List[int]  # Which page each chunk came from
    bm25_index: BM25     # TF-IDF index for this session
    created_at: float    # Unix timestamp
    last_accessed: float # Updated on each query
    chunk_count: int
    total_pages: int
```

**Session lifecycle policies**:
- **TTL**: 2 hours of inactivity → auto-evict
- **Hard cap**: Maximum 50 concurrent sessions (LRU eviction when full)
- **No persistence**: Sessions exist only in-process memory; server restart clears all sessions

### 9.3 BM25 Retrieval Inside PDF Mode

Unlike the main pipeline (which uses the global BM25 + Dense dual index), PDF mode uses a **lightweight in-session BM25**:

1. **Tokenize** all chunks at upload time (lowercase, split on whitespace + punctuation)
2. **Compute IDF** for all unique terms in this document
3. **At query time**: tokenize query → compute TF-IDF dot product against all chunks → rank by score
4. **Return top 7 chunks** with their page numbers

This is intentionally simple (no cross-encoder, no dense vectors) to keep PDF mode fast and fully local — no external API calls are made during PDF mode queries.

### 9.4 Ollama Synthesis (phi3:latest)

PDF mode uses a **locally running Ollama instance** instead of Groq:

```
Model: phi3:latest (Microsoft Phi-3, ~3.8B parameters)
Temperature: 0.15 (low — factual, conservative)
Max tokens: 2048
Context window: 4096 tokens
```

The Ollama client connects to `http://localhost:11434` and streams completions via the Ollama chat API. Streaming is handled with `stream=True` and yielded token by token.

**Why Ollama/phi3 for PDF mode?**
- The user's own policy document may be **sensitive/private** — keeping it local avoids sending it to cloud APIs
- phi3 is fast and good at extraction/QA tasks on provided context
- No API costs for document Q&A

### 9.5 Requirements for PDF Mode

| Requirement | Details |
|---|---|
| Ollama running locally | Install from [ollama.com](https://ollama.com), run `ollama serve` |
| phi3 model pulled | Run `ollama pull phi3:latest` once |
| Selectable PDF text | The PDF must have selectable text (not a scanned image) |
| PDF size | Maximum 50 MB |

**Testing if your PDF has selectable text**: Open in a PDF viewer and try to highlight/copy text. If you can select text, the PDF will work. Scanned PDFs (images) will return empty pages.

### 9.6 PDF Mode API Reference

#### Upload Endpoint
```
POST /api/pdf-mode/upload
Content-Type: multipart/form-data

Body: file (PDF binary)

Response:
{
  "session_id": "uuid-v4",
  "title": "Star_Health_Policy_2024.pdf",
  "total_pages": 48,
  "chunk_count": 312
}
```

#### Chat Endpoint (Streaming)
```
POST /api/pdf-mode/chat
Content-Type: application/json

Body: {
  "session_id": "uuid-v4",
  "query": "What is the waiting period for pre-existing diseases?"
}

SSE Events:
  data: {"event": "pdf_status", "message": "Searching document..."}
  data: {"event": "pdf_token", "token": "The waiting"}
  data: {"event": "pdf_token", "token": " period for"}
  ...
  data: {"event": "pdf_done", "sources": [{"page": 12, "snippet": "..."}]}
  data: {"event": "error", "message": "Session expired"}
```

---

## 10. Generation Pipeline

### 10.1 Planner

The planner takes the retrieval results and decides whether to answer and in what format:

```python
@dataclass
class TaskPlan:
    should_answer: bool
    should_abstain: bool
    abstention_reason: Optional[str]
    confidence_level: Literal["high", "medium", "low"]
    response_format: ResponseFormat
    estimated_length: Literal["short", "medium", "long"]
    key_topics: List[str]    # Topics the answer must cover
    cautions: List[str]      # Things to be careful about
```

If `should_abstain=True`, the synthesizer returns the `abstention_reason` directly without calling the LLM — this prevents hallucination when evidence is insufficient.

### 10.2 Synthesizer

The synthesizer manages the final LLM call with:

- **System prompt selection**: Insurance (12 rules) vs Academic (10 rules) vs PDF mode
- **Evidence table injection**: Structured JSON evidence prepended to context
- **Entity grounding amplification**: When `requires_entity_grounding=True`, entity lock rules are bolded and repeated
- **Language injection**: If user's language is non-English, synthesis instruction is appended
- **Compound question structure**: Forces section headers per sub-question
- **Streaming**: Yields tokens as they arrive from Groq; each token is sent as a `synthesis_token` SSE event
- **Adaptive truncation**: Counts tokens as evidence is built; trims from the bottom (lowest-confidence rows) until the total fits

### 10.3 Self-Evaluator

After synthesis, the evaluator runs a **structured LLM grading call**:

```python
@dataclass
class EvaluationResult:
    scores: Dict[str, int]        # Dimension → score 1-5
    weighted_composite: float     # Weighted average
    hard_fail: bool               # Any insurance hard-fail triggered?
    hard_fail_reasons: List[str]  # Which dimensions failed
    regeneration_instructions: str  # Specific fix instructions for regen
    should_regenerate: bool
```

The evaluator returns structured JSON. If `should_regenerate=True`, the synthesizer is called again with `regeneration_instructions` appended to the user prompt. Maximum 2 regeneration rounds.

### 10.4 Math Web Verifier

Verifies Python code blocks executed in the math sandbox:

1. **Build search query**: Combine code variable names + computed result + query context
2. **Tavily search**: Fetch top 5 web results for the formula being computed
3. **LLM audit**: "Given this Python code and result, and these web snippets, is the formula correct and is the result plausible?"
4. **Verdicts**:

| Verdict | Meaning | Action |
|---|---|---|
| `verified` | Formula + result confirmed by web sources | Show with green checkmark |
| `plausible` | Result in plausible range, formula not confirmed | Show with yellow note |
| `flagged` | Web sources suggest a different formula | Show with warning + correction |
| `incorrect` | Result contradicts authoritative web source | Replace with corrected calculation |
| `skipped` | Web search failed or timed out | Show without verification badge |

---

## 11. External Integrations

### 11.1 Exa (Primary Web Search)

Exa is used for real-time authoritative content fetching:

```python
# Query parameters
{
  "query": "IRDAI health insurance exclusions 2024",
  "num_results": 40,
  "type": "auto",           # neural + keyword hybrid
  "category": "research",
  "include_domains": ["irdai.gov.in", "policybazaar.com", ...],
  "use_autoprompt": True,
  "highlights": {
    "num_sentences": 5,
    "highlights_per_url": 3
  },
  "livecrawl": "always",    # Fresh content
  "livecrawl_timeout": 8000
}
```

Result scoring combines:
- Term overlap with BM25 query (coverage of key terms)
- Content richness (length, structure, table presence)
- Domain authority (irdai.gov.in > policybazaar.com > blog)
- Recency (newer results scored higher for regulatory queries)

### 11.2 Tavily (Fallback Web Search)

Activated when Exa returns < 2 usable results:

```python
{
  "query": "cashless hospitalisation process India 2024",
  "max_results": 8,
  "search_depth": "advanced",
  "topic": "general",        # or "news" for trends
  "include_domains": [...],  # Same insurance whitelist
  "max_characters": 40000
}
```
---

## 12. Frontend Architecture

### 12.1 Component Tree

```
App.tsx
├── Sidebar.tsx              # Conversation history + new chat
├── Main area
│   ├── Topbar
│   │   ├── IntentPill       # Shows classified intent
│   │   └── UploadStatus     # PDF ingestion progress
│   ├── WelcomeScreen.tsx    # Empty state with example queries
│   ├── MessageList
│   │   └── MessageBubble    # Markdown + KaTeX rendering
│   └── QueryInput.tsx       # Textarea, file upload, recency selector
├── EvidencePanel.tsx        # Citation evidence sidebar (right)
├── PdfModeView.tsx          # Full-screen PDF mode interface
└── LanguageSelector.tsx     # First-visit language picker (overlay)
```

### 12.2 State Management (Zustand)

Three stores manage global state:

#### `chatStore.ts`
```typescript
interface ChatState {
  conversationId: string | null
  messages: Message[]
  evidenceData: EvidenceRowData[]
  isStreaming: boolean
  currentIntent: QueryIntent | null
  entityWarning: EntityWarning | null

  sendMessage(query: string, options: QueryOptions): Promise<void>
  createConversation(): void
  loadConversation(id: string): void
}
```

`sendMessage` opens an SSE connection and processes events:
| SSE Event | Action |
|---|---|
| `intent` | Update `currentIntent` pill in topbar |
| `retrieval` | Show retrieval progress indicator |
| `planning` | Show planning status |
| `evidence` | Populate `evidenceData` array |
| `entity_grounding` | Show entity lock confirmation |
| `synthesis_token` | Append token to current message (streaming) |
| `math_results` | Replace code block with verified result + verdict |
| `answer_complete` | Mark streaming done, finalize message |
| `entity_warning` | Show yellow warning banner |
| `coverage_gaps` | Show gap-fill supplement banner |
| `regenerating` | Show "Improving answer..." indicator |
| `error` | Show error message, stop streaming |

#### `pdfModeStore.ts`
```typescript
interface PdfModeState {
  session: PdfSession | null
  messages: PdfMessage[]
  isStreaming: boolean
  statusMessage: string

  uploadPdf(file: File): Promise<void>
  sendQuery(query: string): Promise<void>
  exitPdfMode(): void
}
```

#### `languageStore.ts`
```typescript
interface LanguageState {
  language: string       // BCP-47 code: "en", "hi", "bn", etc.
  hasSelected: boolean   // True after first-time selection
  setLanguage(lang: string): void
}
```
Language is persisted to `localStorage` and loaded on init. `hasSelected=false` triggers the LanguageSelector overlay on first visit.

### 12.3 SSE Event Loop

The chat SSE loop in `chatStore.ts`:

```typescript
const response = await fetch('/api/chat', { method: 'POST', body: JSON.stringify(payload) })
const reader = response.body!.getReader()
const decoder = new TextDecoder()

while (true) {
  const { done, value } = await reader.read()
  if (done) break
  
  const text = decoder.decode(value)
  for (const line of text.split('\n')) {
    if (!line.startsWith('data: ')) continue
    const event = JSON.parse(line.slice(6))
    dispatch(event)  // Route to appropriate state update
  }
}
```

### 12.4 Multilingual UI (13 Languages)

All UI strings in `translations.ts` are keyed by BCP-47 code:

| Code | Language |
|---|---|
| `en` | English |
| `hi` | Hindi |
| `bn` | Bengali |
| `te` | Telugu |
| `mr` | Marathi |
| `ta` | Tamil |
| `gu` | Gujarati |
| `kn` | Kannada |
| `ml` | Malayalam |
| `or` | Odia |
| `pa` | Punjabi |
| `as` | Assamese |
| `ur` | Urdu |

The selected language is passed as `language_code` in every chat request. The synthesizer system prompt includes: "Respond in [language name]. All headings, explanations, and disclaimers must be in [language name]."

### 12.5 PDF Mode UI

The `PdfModeView.tsx` component provides a distinct interface:

- **UploadZone**: Drag-and-drop or click-to-browse, 50 MB limit enforced client-side, validates file type
- **Requirements checklist**: Shows Ollama/phi3 setup instructions before first upload
- **PdfMessageBubble**: Renders Markdown + KaTeX math, shows page source citations
- **PdfChatInput**: Textarea with auto-height expansion, Shift+Enter for newline, Enter to send
- **Session indicator**: Shows document title, page count, chunk count in header
- **Exit button**: Clears session, returns to main chat mode

---

## 13. Insurance-Specific Safety Mechanisms

Pixie has multiple layered defenses against dangerous insurance misinformation:

### Layer 1 — Intent Gating
`out_of_scope` intent immediately short-circuits with no retrieval. Prevents the system from speculating on non-insurance topics.

### Layer 2 — Entity Grounding (Pre-Retrieval)
Entity extractor identifies `exclusion_entities`. Reranker applies −0.60 penalty to cross-insurer chunks. Prevents wrong-insurer evidence from entering synthesis context.

### Layer 3 — Corpus Abstention
If fewer than 2 entity-consistent chunks exist for the queried insurer, the system abstains. Prevents answering about an insurer not in the knowledge base.

### Layer 4 — Synthesis Constraints (12 Hard Rules)
The synthesis system prompt explicitly prohibits fabricating coverage terms, recommending insurers, and mixing entity details. Every claim must be cited.

### Layer 5 — Self-Evaluation Hard-Fails
`entity_consistency ≤ 1`, `regulatory_accuracy ≤ 2`, `consumer_safety ≤ 2` all trigger regeneration. The system cannot pass evaluation with these failures.

### Layer 6 — Post-Synthesis Entity Verification
Final check compares entities in the response against the query entity. Mismatch triggers frontend warning.

### Layer 7 — Mandatory Disclaimers
Every insurance response (not just high-risk ones) appends:
> "This information is for educational purposes only and does not constitute insurance advice. Please read your policy document carefully and consult a licensed insurance advisor or IRDAI-registered agent for personalized guidance."

### Layer 8 — Product Recommendation Blocking
`PRODUCT_RECOMMENDATION_BLOCKED=True` constrains the `product_recommendation` intent to feature comparison only — the system explains product types and features but never says "you should buy X from Y".

---

## 14. Configuration Reference

The full `Settings` dataclass (`backend/config.py`) — key parameters:

```python
# API Keys
GROQ_API_KEY: str
EXA_API_KEY: str
TAVILY_API_KEY: str

# LLM
GROQ_MODEL: str = "llama-3.3-70b-versatile"
GROQ_FAST_MODEL: str = "llama-3.1-8b-instant"
GROQ_MAX_TOKENS: int = 2048
GROQ_TPM_LIMIT: int = 12000
OLLAMA_MODEL: str = "phi3:latest"
OLLAMA_BASE_URL: str = "http://localhost:11434"

# Embeddings
EMBEDDING_MODEL: str = "BAAI/bge-base-en-v1.5"
EMBEDDING_CACHE_PATH: str = "data/embedding_cache.pkl"

# BM25 Tuning
BM25_K1: float = 1.2
BM25_B: float = 0.85

# Hybrid Search
HYBRID_ALPHA: float = 0.7       # Weight for dense vs BM25 (0=BM25 only, 1=dense only)
RRF_K: int = 60                 # RRF constant

# Retrieval Pool Sizes
TOP_K_BM25: int = 500
TOP_K_DENSE: int = 500
RERANKER_TOP_K: int = 100
FINAL_TOP_K: int = 15

# Reranker
RERANKER_MODEL: str = "BAAI/bge-reranker-base"
RERANKER_THRESHOLD: float = 0.35

# Insurance Mode
INSURANCE_MODE: bool = True
PRODUCT_RECOMMENDATION_BLOCKED: bool = True
INSURANCE_DISCLAIMER_ENABLED: bool = True
REGULATORY_QUERY_YEAR_WINDOW: int = 1
INSURER_ENTITY_PENALTY: float = 0.60
CORPUS_MIN_ENTITIES: int = 2

# Insurance Domain Whitelist
TAVILY_INCLUDE_DOMAINS: List[str] = [
  "irdai.gov.in", "policybazaar.com", "starhealth.in",
  "hdfcergo.com", "licindia.in", "maxbupa.com",
  "niaonline.org", "insuranceinstituteofindia.com"
]

# Planner Thresholds
PLANNER_MIN_SOURCES: int = 2
PLANNER_MIN_CONFIDENCE: float = 0.40
PLANNER_HIGH_CONFIDENCE: float = 0.70

# ColBERT (optional)
COLBERT_ENABLED: bool = False
COLBERT_INDEX_PATH: str = "data/colbert_index"
```

---

## 15. Indexes & Data Stores

### SQLite Metadata DB (`data/metadata.db`)
Tables:
- `chunks`: All indexed text chunks with metadata (doc_id, chunk_id, granularity, section, year, entity, is_regulatory)
- `documents`: Document-level metadata (title, authors, year, venue, doi, citation_count, is_peer_reviewed)
- `conversations`: Chat history (conversation_id, messages, timestamps)
- `citation_edges`: Citation relationships for graph traversal

### BM25 Index (`data/bm25_index.pkl`)
- Serialized Python object: inverted index + IDF weights
- Rebuilt on startup from SQLite chunks if file missing or stale
- ~50 MB for a fully-loaded insurance KB

### Dense Index (`data/dense_index.pkl`)
- NumPy matrix of BAAI/bge embeddings (768-dimensional float32)
- Row order matches BM25 chunk ordering
- ~200 MB for a fully-loaded insurance KB

### Embedding Cache (`data/embedding_cache.pkl`)
- `chunk_id → embedding` mapping
- Prevents re-encoding chunks on index rebuilds
- Critical for startup speed with large KBs

### Citation Graph (`data/citation_graph.pkl`)
- NetworkX directed graph
- Nodes: document IDs
- Edges: citation relationships (A cites B)
- Node weights: PageRank authority scores

### PDF Storage (`data/pdfs/`)
- Raw PDF binaries for ingested documents
- Filenames: `{doc_id}.pdf`

### Parsed Cache (`data/parsed/`)
- Pre-parsed text extractions: `{doc_id}.json`
- Contains per-page text and detected tables
- Avoids re-parsing on re-ingestion

---

## 16. API Reference

### Chat (Main RAG Pipeline)
```
POST /api/chat
Content-Type: application/json

Body:
{
  "query": "What are the exclusions for pre-existing diseases?",
  "conversation_id": "uuid | null",
  "language_code": "en",
  "year_filter": "any | 1y | 3y",
  "intent_override": null
}

Response: text/event-stream (SSE)
Events: intent, retrieval, planning, entity_grounding, evidence,
        synthesis_token, math_results, entity_warning, coverage_gaps,
        regenerating, answer_complete, error
```

### Ingest Document
```
POST /api/ingest
Content-Type: multipart/form-data
Body: file (PDF), metadata (JSON optional)

Response:
{
  "doc_id": "uuid",
  "chunk_count": 247,
  "status": "indexed"
}
```

### PDF Mode Upload
```
POST /api/pdf-mode/upload
Content-Type: multipart/form-data
Body: file (PDF, max 50 MB)

Response:
{
  "session_id": "uuid",
  "title": "filename.pdf",
  "total_pages": 48,
  "chunk_count": 312
}
```

### PDF Mode Chat
```
POST /api/pdf-mode/chat
Content-Type: application/json
Body: { "session_id": "uuid", "query": "..." }

Response: text/event-stream (SSE)
Events: pdf_status, pdf_token, pdf_done, error
```

### Health Check
```
GET /health

Response:
{
  "status": "ok",
  "bm25_chunks": 15420,
  "dense_chunks": 15420,
  "documents": 183,
  "groq": "connected",
  "ollama": "connected | unavailable"
}
```

### Corpus Audit
```
GET /api/audit/coverage

Response:
{
  "total_chunks": 15420,
  "chunks_with_year": 14890,
  "chunks_without_year": 530,
  "year_coverage_pct": 96.6,
  "entities_present": ["IRDAI", "Star Health", "HDFC Ergo", ...],
  "regulatory_chunks": 3240
}
```

---

## 17. Setup & Deployment

### Prerequisites
- Python 3.10+
- Node.js 18+
- Groq API key (free tier works for development)
- Exa API key
- Tavily API key
- Ollama (for PDF mode only)

### Backend Setup

```bash
cd backend
pip install -r requirements.txt

# Set environment variables
export GROQ_API_KEY=your_key
export EXA_API_KEY=your_key
export TAVILY_API_KEY=your_key

# Build the insurance knowledge base (run once)
python -m backend.ingestion.insurance_kb_builder

# Start the backend
uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev       # Development server at http://localhost:5173
npm run build     # Production build to dist/
```

### Ollama Setup (PDF Mode)

```bash
# Install Ollama from https://ollama.com
ollama serve                  # Start Ollama server
ollama pull phi3:latest       # Download phi3 model (~2.4 GB)
```

### Production Deployment

The FastAPI app mounts the Vite-built `frontend/dist/` as static files at the root path. For production:

```bash
cd frontend && npm run build
cd backend && uvicorn backend.main:app --host 0.0.0.0 --port 8000
# Visit http://your-server:8000
```

For containerization, the startup sequence (index building) takes 2–5 minutes on first run with a full insurance KB. Subsequent restarts are faster due to the embedding cache.

---

## 18. Design Decisions & Trade-offs

### Why Groq (not OpenAI/Anthropic)?
Groq's inference hardware (LPUs) provides ~10× lower latency for LLaMA models compared to GPU inference. For a streaming application, this means the first synthesis token arrives in ~200ms instead of ~2s — perceptible to users in real-time chat.

### Why BM25 + Dense (not just Dense)?
Dense-only retrieval struggles with **exact terminology** — insurance has precise jargon (TPA, NCB, SI, ULIP) where BM25 term matching is more reliable than semantic similarity. The hybrid RRF fusion captures both semantic intent and exact term coverage.

### Why 5 Chunk Granularities?
Different query types need different evidence granularities:
- Claims queries need exact claim sentences (claim-level)
- Coverage queries need full policy sections (section-level)
- Premium comparison queries need structured tables (table-level)
Having all 5 in the pool lets the reranker select the right granularity per query.

### Why a Local PDF Mode (Ollama/phi3)?
Privacy: a user's own policy document may contain sensitive personal information (policy number, health conditions, premium amounts). Running synthesis locally via Ollama means the document never leaves the user's machine. phi3 is capable enough for extraction-style QA on provided context.

### Why Entity Grounding (−0.60 Penalty)?
Early testing showed that without entity grounding, the synthesizer would frequently mix Star Health exclusions with HDFC Ergo cashless procedures when asked about Star Health — because both matched the query semantically. The −0.60 reranker penalty is strong enough to push cross-insurer chunks below the `RERANKER_THRESHOLD`, preventing contamination without requiring exact entity matching.

### Why 2-Round Self-Evaluation Regeneration?
One regeneration round catches ~85% of quality failures. A third round shows diminishing returns and doubles latency. The hard-fail dimensions (entity_consistency, regulatory_accuracy, consumer_safety) are the ones where a single rewrite with explicit instructions produces reliable fixes. Completeness and citation_density issues usually require different evidence, not just a rewrite, so a third round rarely helps.

### Why Mandatory Disclaimers on Every Response?
Indian insurance consumers often rely on educational content for purchase decisions. Even accurate educational content can be misapplied to specific policy terms that differ by insurer, year, or policy version. The disclaimer ensures users always cross-reference with their actual policy document and consult a licensed agent for binding guidance.
