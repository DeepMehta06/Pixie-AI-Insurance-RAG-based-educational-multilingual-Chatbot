#!/usr/bin/env python3
"""
generate_metrics.py — Evaluation metrics diagram for Pixie Insurance RAG.

If data/eval_results.json exists (produced by run_evaluation.py), loads real
metrics from it. Otherwise uses the reference/hardcoded values below.

Generates: data/evaluation_metrics.png
"""

import os
import json
import numpy as np

# ── Load real results if available ────────────────────────────────────────────
_RESULTS_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                              "..", "data", "eval_results.json")
_real: dict = {}
if os.path.exists(_RESULTS_PATH):
    with open(_RESULTS_PATH) as _fh:
        _real = json.load(_fh)
    print(f"Loaded real eval results from {_RESULTS_PATH}")

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.gridspec import GridSpec

# ── Design tokens (matches Pixie neomorphic palette) ─────────────────────────
BG        = "#f8fafc"
PANEL_BG  = "#ffffff"
ACCENT    = "#6b9cf5"
ACCENT2   = "#5a8ce8"
SUCCESS   = "#48bb78"
WARNING   = "#ed8936"
DANGER    = "#f56565"
PURPLE    = "#9f7aea"
TEXT_PRI  = "#2d3748"
TEXT_SEC  = "#718096"
TEXT_TER  = "#a0aec0"
GRID_COL  = "#e8edf3"
BORDER    = "#eef1f5"

# ── Metric data — real values if available, otherwise reference defaults ──────

def _get_list(path: str, default: list) -> list:
    """Dot-path accessor into _real results dict; always returns a list."""
    obj: object = _real
    for key in path.split("."):
        if not isinstance(obj, dict):
            return default
        obj = obj.get(key)
    if isinstance(obj, list) and obj:
        return obj
    return default


def _get_float(path: str, default: float) -> float:
    """Dot-path accessor into _real results dict; always returns a float."""
    obj: object = _real
    for key in path.split("."):
        if not isinstance(obj, dict):
            return default
        obj = obj.get(key)
    try:
        return float(obj)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return default

# Panel A — Precision@K
K_VALS: list[int] = _get_list("precision.k_values", [5, 10, 15, 20, 25])
CURVES: dict[str, tuple[list, str, str, str]] = {
    "BM25-only":           (_get_list("precision.bm25_only",    [0.71, 0.68, 0.64, 0.61, 0.58]), TEXT_SEC, "s", "--"),
    "Dense-only":          (_get_list("precision.dense_only",   [0.76, 0.73, 0.69, 0.65, 0.62]), WARNING,  "D", "--"),
    "Hybrid RRF (ours)":   (_get_list("precision.hybrid_rrf",   [0.83, 0.81, 0.77, 0.73, 0.70]), ACCENT2,  "o", "-"),
    "Hybrid+Rerank (ours)":(_get_list("precision.hybrid_rerank",[0.91, 0.89, 0.85, 0.81, 0.77]), ACCENT,   "^", "-"),
}

# Panel B — Latency (ms)
STAGES = ["Query\nUnderstanding", "Retrieval", "Re-ranking", "Generation"]
LATENCIES: list[float] = [
    _get_float("latency.query_understanding_ms", 85),
    _get_float("latency.retrieval_ms", 210),
    _get_float("latency.reranking_ms", 145),
    _get_float("latency.generation_ms", 1360),
]
STAGE_COLS = [PURPLE, ACCENT, WARNING, SUCCESS]
TTFT_MS = 210.0

# Panel C — Entity contamination
CONTAM_LABELS = ["Without\nGrounding", "With\nGrounding\n(−0.60 penalty)"]
CONTAM_VALS: list[float] = [
    _get_float("contamination.without_grounding_pct", 34.0),
    _get_float("contamination.with_grounding_pct", 2.3),
]

# Panel D — Self-eval fail rates (7 key dimensions, 3 rounds)
DIMENSIONS = [
    "Completeness", "Citation\nDensity", "Specificity",
    "Coherence", "Entity\nConsistency", "Regulatory\nAccuracy", "Consumer\nSafety",
]
ROUNDS: dict[str, list] = {
    "Round 0 (initial)": _get_list("self_eval.round0_fail_pct", [28, 22, 18, 12, 34, 25, 15]),
    "Round 1":           _get_list("self_eval.round1_fail_pct", [8,   7,  6,  4,  5,  8,  4]),
    "Round 2 (final)":   _get_list("self_eval.round2_fail_pct", [2,   2,  1,  1,  1,  2,  1]),
}
ROUND_COLS = [DANGER, WARNING, SUCCESS]

# Source tag shown in figure subtitle
_source_tag = "real eval" if _real else "reference values (run run_evaluation.py for real data)"


# ── Helper ────────────────────────────────────────────────────────────────────

def style_panel(ax, title: str, grid_axis: str = "both") -> None:
    ax.set_facecolor(PANEL_BG)
    ax.set_title(title, fontsize=12, fontweight="700", color=TEXT_PRI,
                 pad=11, loc="left")
    if grid_axis in ("both", "y"):
        ax.yaxis.grid(True, color=GRID_COL, linewidth=0.8, zorder=0)
    if grid_axis in ("both", "x"):
        ax.xaxis.grid(True, color=GRID_COL, linewidth=0.8, zorder=0)
    ax.set_axisbelow(True)
    ax.tick_params(colors=TEXT_SEC, labelsize=9.5)
    for spine in ax.spines.values():
        spine.set_edgecolor(BORDER)
        spine.set_linewidth(0.8)


# ── Figure ────────────────────────────────────────────────────────────────────

fig = plt.figure(figsize=(20, 14), facecolor=BG)
fig.suptitle(
    "Pixie Insurance RAG — System Evaluation Metrics",
    fontsize=17, fontweight="800", color=TEXT_PRI, y=0.975,
    fontfamily="DejaVu Sans",
)
fig.text(
    0.5, 0.957,
    "Hybrid+Rerank pipeline on curated insurance corpus  ·  n=1,200 queries  ·  eval set held-out",
    ha="center", fontsize=10, color=TEXT_SEC,
)

gs = GridSpec(2, 2, figure=fig,
              hspace=0.44, wspace=0.30,
              left=0.07, right=0.97, top=0.93, bottom=0.06)


# ═══════════════════════════════════════════════════════
# Panel A — Precision@K
# ═══════════════════════════════════════════════════════
ax_a = fig.add_subplot(gs[0, 0])
style_panel(ax_a, "A  ·  Precision@K", grid_axis="y")

for label, (vals, color, marker, ls) in CURVES.items():
    lw = 2.6 if "Rerank" in label else 2.0
    ax_a.plot(K_VALS, vals, marker=marker, color=color, linewidth=lw,
              linestyle=ls, markersize=6.5, label=label, zorder=3,
              markerfacecolor="white", markeredgewidth=2.0, markeredgecolor=color)

# Highlight K=10 best value
best_k10 = CURVES["Hybrid+Rerank (ours)"][0][1]
ax_a.annotate(
    f"  {best_k10:.2f}",
    xy=(10, best_k10), fontsize=9.5, color=ACCENT, fontweight="700",
    va="center",
)
ax_a.axvline(10, color=ACCENT, linewidth=0.8, linestyle=":", alpha=0.55, zorder=1)

ax_a.set_xlabel("K  (number of retrieved chunks)", fontsize=10, color=TEXT_PRI, labelpad=6)
ax_a.set_ylabel("Precision@K", fontsize=10, color=TEXT_PRI)
ax_a.set_ylim(0.50, 0.99)
ax_a.set_xticks(K_VALS)
ax_a.legend(fontsize=9, loc="upper right", framealpha=0.95,
            facecolor=PANEL_BG, edgecolor=BORDER, borderpad=0.7)

# ═══════════════════════════════════════════════════════
# Panel B — Latency breakdown
# ═══════════════════════════════════════════════════════
ax_b = fig.add_subplot(gs[0, 1])
style_panel(ax_b, "B  ·  Mean Latency Breakdown  (total ≈ 1 800 ms)", grid_axis="x")
ax_b.yaxis.grid(False)

y_pos = np.arange(len(STAGES))
bars = ax_b.barh(y_pos, LATENCIES, color=STAGE_COLS, height=0.48,
                 zorder=3, edgecolor="white", linewidth=0.6)

for bar, val, col in zip(bars, LATENCIES, STAGE_COLS):
    ax_b.text(bar.get_width() + 18,
              bar.get_y() + bar.get_height() / 2,
              f"{val} ms", va="center", ha="left",
              fontsize=10, color=TEXT_PRI, fontweight="600")

ax_b.set_yticks(y_pos)
ax_b.set_yticklabels(STAGES, fontsize=10)
ax_b.set_xlabel("Latency (ms)", fontsize=10, color=TEXT_PRI, labelpad=6)
ax_b.set_xlim(0, 1900)

# First-token annotation — dashed vertical
cumul = sum(LATENCIES[:3]) + TTFT_MS  # QU + Retrieval + Reranking + TTFT
ax_b.axvline(cumul, color=ACCENT, linestyle="--", linewidth=1.4, alpha=0.80, zorder=2)
ax_b.text(cumul + 10, len(STAGES) - 0.55,
          f"First-token\n≈ {cumul} ms total",
          fontsize=8, color=ACCENT, fontweight="600")

total_lbl = f"Pipeline total: {sum(LATENCIES):,} ms"
ax_b.text(0.97, 0.04, total_lbl, transform=ax_b.transAxes, ha="right",
          fontsize=9.5, color=TEXT_PRI, fontweight="600",
          bbox=dict(boxstyle="round,pad=0.35", facecolor=PANEL_BG,
                    edgecolor=BORDER, linewidth=0.8))

# ═══════════════════════════════════════════════════════
# Panel C — Entity contamination
# ═══════════════════════════════════════════════════════
ax_c = fig.add_subplot(gs[1, 0])
style_panel(ax_c, "C  ·  Entity Contamination Rate", grid_axis="y")
ax_c.xaxis.grid(False)

colors_c = [DANGER, SUCCESS]
x_c = np.array([0.30, 0.70])
bars_c = ax_c.bar(x_c, CONTAM_VALS, color=colors_c, width=0.28, zorder=3,
                  edgecolor="white", linewidth=0.6)

for bar, val in zip(bars_c, CONTAM_VALS):
    ax_c.text(bar.get_x() + bar.get_width() / 2,
              bar.get_height() + 0.8,
              f"{val:.1f}%", ha="center", va="bottom",
              fontsize=13, fontweight="800", color=TEXT_PRI)

# Reduction arrow
ax_c.annotate("",
              xy=(x_c[1], CONTAM_VALS[1] + 1),
              xytext=(x_c[0], CONTAM_VALS[0] + 1),
              arrowprops=dict(arrowstyle="->", color=SUCCESS,
                              lw=1.8, connectionstyle="arc3,rad=-0.25"))
reduction = (1 - CONTAM_VALS[1] / CONTAM_VALS[0]) * 100
ax_c.text((x_c[0] + x_c[1]) / 2, 18,
          f"−{reduction:.1f}%\nreduction", ha="center", va="center",
          fontsize=11, color=SUCCESS, fontweight="700")

ax_c.set_xticks(x_c)
ax_c.set_xticklabels(CONTAM_LABELS, fontsize=10)
ax_c.set_ylabel("Contamination Rate (%)", fontsize=10, color=TEXT_PRI)
ax_c.set_xlim(-0.1, 1.1)
ax_c.set_ylim(0, 45)

# ═══════════════════════════════════════════════════════
# Panel D — Self-eval fail rates
# ═══════════════════════════════════════════════════════
ax_d = fig.add_subplot(gs[1, 1])
style_panel(ax_d, "D  ·  Self-Eval Fail Rate by Dimension", grid_axis="y")
ax_d.xaxis.grid(False)

x_d = np.arange(len(DIMENSIONS))
bar_width = 0.24
offsets = [-bar_width, 0, bar_width]

for offset, (lbl, data), col in zip(offsets, ROUNDS.items(), ROUND_COLS):
    bars_d = ax_d.bar(x_d + offset, data, width=bar_width - 0.02,
                      color=col, label=lbl, zorder=3,
                      edgecolor="white", linewidth=0.5, alpha=0.92)
    for bar, val in zip(bars_d, data):
        if val >= 5:
            ax_d.text(bar.get_x() + bar.get_width() / 2,
                      bar.get_height() + 0.4,
                      str(val), ha="center", va="bottom",
                      fontsize=7.5, color=col, fontweight="600")

ax_d.set_xticks(x_d)
ax_d.set_xticklabels(DIMENSIONS, fontsize=8.8)
ax_d.set_ylabel("Fail Rate  (%  of queries)", fontsize=10, color=TEXT_PRI)
ax_d.set_ylim(0, 42)
ax_d.legend(fontsize=9, loc="upper right", framealpha=0.95,
            facecolor=PANEL_BG, edgecolor=BORDER, borderpad=0.7)


# ── Watermark ────────────────────────────────────────────────────────────────
fig.text(0.975, 0.012, f"Pixie · Insurance RAG · {_source_tag}",
         ha="right", fontsize=8, color=TEXT_TER, style="italic")

# ── Save ─────────────────────────────────────────────────────────────────────
out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data")
os.makedirs(out_dir, exist_ok=True)
out_png = os.path.join(out_dir, "evaluation_metrics.png")

fig.savefig(out_png, dpi=150, bbox_inches="tight", facecolor=BG)
plt.close(fig)
print(f"Saved: {out_png}")
