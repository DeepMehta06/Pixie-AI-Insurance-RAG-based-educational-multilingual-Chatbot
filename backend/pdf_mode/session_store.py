"""
session_store.py — In-memory PDF session management for PDF Mode.

Each session holds the parsed chunks from a single uploaded PDF.
BM25 retrieval selects the most relevant chunks per query.
"""

from __future__ import annotations

import re
import time
import uuid
import math
import logging
from dataclasses import dataclass, field
from collections import defaultdict, Counter
from typing import Optional

logger = logging.getLogger(__name__)

# Session TTL: 2 hours of inactivity
_SESSION_TTL_SECONDS = 7200
_MAX_SESSIONS = 50


@dataclass
class PdfChunk:
    chunk_id: int
    text: str
    page: int
    section: str = ""
    word_count: int = 0


@dataclass
class PdfSession:
    session_id: str
    title: str
    filename: str
    chunks: list[PdfChunk]
    created_at: float = field(default_factory=time.time)
    last_used: float = field(default_factory=time.time)
    total_pages: int = 0
    pdf_bytes: bytes = field(default=b"", repr=False)  # raw PDF for page rendering

    # BM25 index — built once on session creation
    _idf: dict[str, float] = field(default_factory=dict, repr=False)
    _tf: list[dict[str, float]] = field(default_factory=list, repr=False)

    def build_bm25_index(self) -> None:
        """Pre-compute TF and IDF for BM25 retrieval."""
        k1, b = 1.5, 0.75
        tokenized = [_tokenize(c.text) for c in self.chunks]
        avg_dl = sum(len(t) for t in tokenized) / max(len(tokenized), 1)
        N = len(self.chunks)

        df: dict[str, int] = defaultdict(int)
        for tokens in tokenized:
            for tok in set(tokens):
                df[tok] += 1

        self._idf = {
            tok: math.log((N - freq + 0.5) / (freq + 0.5) + 1)
            for tok, freq in df.items()
        }
        self._tf = []
        for tokens in tokenized:
            dl = len(tokens)
            freq = Counter(tokens)
            tf_doc: dict[str, float] = {}
            for tok, cnt in freq.items():
                tf_doc[tok] = (cnt * (k1 + 1)) / (
                    cnt + k1 * (1 - b + b * dl / avg_dl)
                )
            self._tf.append(tf_doc)

    def retrieve(self, query: str, top_k: int = 7) -> list[PdfChunk]:
        """Return top-k chunks most relevant to query using BM25."""
        q_tokens = _tokenize(query)
        if not q_tokens or not self._tf:
            return self.chunks[:top_k]

        scores: list[float] = []
        for tf_doc in self._tf:
            score = sum(
                self._idf.get(tok, 0.0) * tf_doc.get(tok, 0.0)
                for tok in q_tokens
            )
            scores.append(score)

        ranked = sorted(enumerate(scores), key=lambda x: x[1], reverse=True)
        top_indices = [i for i, s in ranked[:top_k] if s > 0]
        if not top_indices:
            # Fallback: return first chunks when no BM25 signal
            return self.chunks[:top_k]

        # Sort selected chunks by original order for coherent reading
        top_indices_ordered = sorted(top_indices)
        return [self.chunks[i] for i in top_indices_ordered]


# ── Module-level session registry ────────────────────────────────────────────

_sessions: dict[str, PdfSession] = {}


def create_session(
    title: str,
    filename: str,
    chunks: list[PdfChunk],
    total_pages: int = 0,
    pdf_bytes: bytes = b"",
) -> PdfSession:
    _evict_old_sessions()
    session_id = str(uuid.uuid4())
    session = PdfSession(
        session_id=session_id,
        title=title,
        filename=filename,
        chunks=chunks,
        total_pages=total_pages,
        pdf_bytes=pdf_bytes,
    )
    session.build_bm25_index()
    _sessions[session_id] = session
    logger.info("PDF session created: %s (%d chunks)", session_id, len(chunks))
    return session


def get_session(session_id: str) -> Optional[PdfSession]:
    session = _sessions.get(session_id)
    if session:
        session.last_used = time.time()
    return session


def delete_session(session_id: str) -> None:
    _sessions.pop(session_id, None)


def _evict_old_sessions() -> None:
    now = time.time()
    stale = [
        sid for sid, s in _sessions.items()
        if now - s.last_used > _SESSION_TTL_SECONDS
    ]
    for sid in stale:
        del _sessions[sid]

    # Hard cap
    if len(_sessions) >= _MAX_SESSIONS:
        oldest = sorted(_sessions.items(), key=lambda x: x[1].last_used)
        for sid, _ in oldest[:10]:
            del _sessions[sid]


# ── PDF text chunking ────────────────────────────────────────────────────────

_WORDS_PER_CHUNK = 280
_OVERLAP_WORDS = 40


def chunk_text(
    full_text: str,
    sections: dict[str, str],
    page_texts: list[str],
) -> list[PdfChunk]:
    """
    Chunk PDF text into overlapping passages with section & page tracking.
    Prefers section-aware chunking when sections are available, falls back
    to sliding window over full text.
    """
    chunks: list[PdfChunk] = []

    if sections:
        for section_name, section_text in sections.items():
            if not section_text.strip():
                continue
            section_chunks = _sliding_window(section_text, section_name)
            chunks.extend(section_chunks)
    elif full_text:
        chunks = _sliding_window(full_text, "")

    # Attach approximate page numbers based on page_texts
    if page_texts:
        _attach_pages(chunks, page_texts)

    # Assign sequential IDs and compute word counts
    for i, chunk in enumerate(chunks):
        chunk.chunk_id = i
        chunk.word_count = len(chunk.text.split())

    return chunks


def _sliding_window(text: str, section: str) -> list[PdfChunk]:
    words = text.split()
    result: list[PdfChunk] = []
    start = 0
    while start < len(words):
        end = min(start + _WORDS_PER_CHUNK, len(words))
        chunk_words = words[start:end]
        chunk_text_str = " ".join(chunk_words).strip()
        if len(chunk_words) >= 20:  # skip very short fragments
            result.append(PdfChunk(
                chunk_id=0,
                text=chunk_text_str,
                page=0,
                section=section,
            ))
        if end >= len(words):
            break
        start = end - _OVERLAP_WORDS
    return result


def _attach_pages(chunks: list[PdfChunk], page_texts: list[str]) -> None:
    """Estimate page number for each chunk by matching anchor text."""
    for chunk in chunks:
        anchor = chunk.text[:80].lower()
        best_page, best_score = 0, 0
        for page_idx, page_text in enumerate(page_texts):
            page_lower = page_text.lower()
            common = sum(1 for w in anchor.split() if w in page_lower)
            if common > best_score:
                best_score = common
                best_page = page_idx + 1
        chunk.page = best_page


def _tokenize(text: str) -> list[str]:
    return re.findall(r"[a-z0-9]+", text.lower())
