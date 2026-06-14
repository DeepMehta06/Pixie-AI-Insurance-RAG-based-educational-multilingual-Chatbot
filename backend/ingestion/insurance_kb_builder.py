"""
insurance_kb_builder.py — Download and ingest the Pixie insurance knowledge base.

Run once with: python -m backend.ingestion.insurance_kb_builder

Sources (all publicly available):
  1. IRDAI Master Circular — Health Insurance 2024
  2. IRDAI Master Circular — Life Insurance 2024
  3. IRDAI (Insurance Products) Regulations 2024
  4. IRDAI Annual Report 2023-24
  5. IRDAI Consumer Education / FAQs
  6. IRDAI Protection of Policyholders' Interests Regulations
  7. IRDAI Claims-Related Circulars
  8. IRDAI Motor Insurance Guidelines
"""

from __future__ import annotations

import asyncio
import logging
import sys
from pathlib import Path

import httpx

logger = logging.getLogger(__name__)

# ── Knowledge base source catalogue ──────────────────────────────────────────
# Each entry has: url, title, category, is_regulatory, year, venue, source_url
# category: health | life | motor | general | regulatory
KNOWLEDGE_BASE_SOURCES = [
    {
        "url": "https://irdai.gov.in/documents/37343/0/IRDAI+Health+Insurance+Master+Circular+2024.pdf",
        "title": "IRDAI Master Circular on Health Insurance 2024",
        "category": "health",
        "is_regulatory": True,
        "is_peer_reviewed": True,
        "year": 2024,
        "venue": "IRDAI",
        "source_url": "https://irdai.gov.in",
    },
    {
        "url": "https://irdai.gov.in/documents/37343/0/IRDAI+Life+Insurance+Master+Circular+2024.pdf",
        "title": "IRDAI Master Circular on Life Insurance 2024",
        "category": "life",
        "is_regulatory": True,
        "is_peer_reviewed": True,
        "year": 2024,
        "venue": "IRDAI",
        "source_url": "https://irdai.gov.in",
    },
    {
        "url": "https://irdai.gov.in/documents/37343/0/IRDAI+Insurance+Products+Regulations+2024.pdf",
        "title": "IRDAI (Insurance Products) Regulations 2024",
        "category": "general",
        "is_regulatory": True,
        "is_peer_reviewed": True,
        "year": 2024,
        "venue": "IRDAI",
        "source_url": "https://irdai.gov.in",
    },
    {
        "url": "https://irdai.gov.in/documents/37343/0/IRDAI+Annual+Report+2023-24.pdf",
        "title": "IRDAI Annual Report 2023-24",
        "category": "general",
        "is_regulatory": True,
        "is_peer_reviewed": True,
        "year": 2024,
        "venue": "IRDAI",
        "source_url": "https://irdai.gov.in",
    },
    {
        "url": "https://irdai.gov.in/documents/37343/0/Protection+of+Policyholders+Interests+Regulations.pdf",
        "title": "IRDAI Protection of Policyholders' Interests Regulations",
        "category": "general",
        "is_regulatory": True,
        "is_peer_reviewed": True,
        "year": 2024,
        "venue": "IRDAI",
        "source_url": "https://irdai.gov.in",
    },
    {
        "url": "https://irdai.gov.in/documents/37343/0/IRDAI+Motor+Insurance+Circular+2023.pdf",
        "title": "IRDAI Motor Insurance Circular 2023",
        "category": "motor",
        "is_regulatory": True,
        "is_peer_reviewed": True,
        "year": 2023,
        "venue": "IRDAI",
        "source_url": "https://irdai.gov.in",
    },
    {
        "url": "https://irdai.gov.in/documents/37343/0/IRDAI+Grievance+Redressal+Regulations.pdf",
        "title": "IRDAI Grievance Redressal Regulations",
        "category": "general",
        "is_regulatory": True,
        "is_peer_reviewed": True,
        "year": 2024,
        "venue": "IRDAI",
        "source_url": "https://irdai.gov.in",
    },
    {
        "url": "https://irdai.gov.in/documents/37343/0/IRDAI+Claims+Settlement+Regulations.pdf",
        "title": "IRDAI (Settlement of Insurance Claims) Regulations",
        "category": "general",
        "is_regulatory": True,
        "is_peer_reviewed": True,
        "year": 2024,
        "venue": "IRDAI",
        "source_url": "https://irdai.gov.in",
    },
]


async def _download_pdf_bytes(url: str, timeout: float = 60.0) -> bytes | None:
    """Download a PDF from a URL. Returns bytes or None on failure."""
    try:
        async with httpx.AsyncClient(
            timeout=timeout,
            follow_redirects=True,
            headers={"User-Agent": "Pixie-KB-Builder/1.0 (educational insurance guide)"},
        ) as client:
            response = await client.get(url)
            response.raise_for_status()
            content = response.content
            if len(content) < 1000:
                logger.warning("PDF too small (%d bytes) from %s — possibly an error page", len(content), url)
                return None
            logger.info("Downloaded %d bytes from %s", len(content), url)
            return content
    except Exception as exc:
        logger.warning("Failed to download %s: %s", url, exc)
        return None


async def build_insurance_knowledge_base(
    sources: list[dict] | None = None,
    skip_existing: bool = True,
) -> dict:
    """
    Download and ingest the full Pixie insurance knowledge base.

    Args:
        sources: List of source dicts. Defaults to KNOWLEDGE_BASE_SOURCES.
        skip_existing: If True, skip sources whose PDFs are already stored.

    Returns:
        Summary dict with counts of successes, failures, and chunks.
    """
    from backend.config import settings
    from backend.ingestion.service import ingest_pdf_file, rebuild_indexes

    if sources is None:
        sources = KNOWLEDGE_BASE_SOURCES

    pdf_dir = Path(settings.PDF_STORE_PATH)
    pdf_dir.mkdir(parents=True, exist_ok=True)

    results = {"total": len(sources), "ingested": 0, "skipped": 0, "failed": 0}

    print(f"\n{'='*60}")
    print(f"Pixie Insurance Knowledge Base Builder")
    print(f"Sources to process: {len(sources)}")
    print(f"{'='*60}\n")

    for i, source in enumerate(sources, start=1):
        title = source["title"]
        url = source.get("url", "")
        print(f"[{i}/{len(sources)}] Processing: {title}")

        # Build safe filename
        safe_name = title[:60].replace(" ", "_").replace("/", "-").replace(":", "")
        pdf_path = pdf_dir / f"insurance_{safe_name}.pdf"

        if skip_existing and pdf_path.exists():
            print(f"  → Skipping (already exists): {pdf_path.name}")
            results["skipped"] += 1
            continue

        # Download PDF
        if url:
            pdf_bytes = await _download_pdf_bytes(url)
            if pdf_bytes:
                pdf_path.write_bytes(pdf_bytes)
                print(f"  → Downloaded: {len(pdf_bytes):,} bytes")
            else:
                print(f"  → Download failed — skipping")
                results["failed"] += 1
                continue
        elif not pdf_path.exists():
            print(f"  → No URL and file not found — skipping")
            results["failed"] += 1
            continue

        # Build metadata override for insurance domain
        metadata_override = {
            "title": source["title"],
            "authors": [{"name": source.get("venue", "IRDAI")}],
            "year": source.get("year"),
            "venue": source.get("venue", "IRDAI"),
            "abstract": f"Official {source.get('category', 'insurance')} document: {source['title']}",
            "is_peer_reviewed": source.get("is_peer_reviewed", True),
            "source_url": source.get("source_url", url),
            # PIXIE ADAPTATION: Insurance-specific metadata fields
            "insurance_category": source.get("category", "general"),
            "is_regulatory": source.get("is_regulatory", False),
            "document_date": str(source.get("year", 2024)),
        }

        try:
            paper_id = await ingest_pdf_file(str(pdf_path), metadata_override=metadata_override)
            if paper_id:
                print(f"  → Ingested successfully: paper_id={paper_id}")
                results["ingested"] += 1
            else:
                print(f"  → Ingestion returned no paper_id")
                results["failed"] += 1
        except Exception as exc:
            print(f"  → Ingestion error: {exc}")
            logger.warning("Ingestion failed for %s: %s", title, exc)
            results["failed"] += 1

    # Rebuild indexes after all ingestions
    print(f"\n{'='*60}")
    print("Rebuilding search indexes...")
    try:
        await rebuild_indexes()
        print("Indexes rebuilt successfully.")
    except Exception as exc:
        print(f"Index rebuild failed: {exc}")
        logger.warning("Index rebuild failed: %s", exc)

    print(f"\n{'='*60}")
    print(f"Knowledge Base Build Complete:")
    print(f"  Total sources:   {results['total']}")
    print(f"  Ingested:        {results['ingested']}")
    print(f"  Skipped:         {results['skipped']}")
    print(f"  Failed:          {results['failed']}")
    print(f"{'='*60}\n")

    return results


if __name__ == "__main__":
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
        stream=sys.stdout,
    )
    asyncio.run(build_insurance_knowledge_base())
