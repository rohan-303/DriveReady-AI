from __future__ import annotations

from collections import defaultdict
from statistics import mean, median, pstdev
from typing import Any


def _safe_mean(values: list[float]) -> float:
    return round(mean(values), 3) if values else 0.0


def _safe_median(values: list[float]) -> float:
    return round(median(values), 3) if values else 0.0


def _safe_sd(values: list[float]) -> float:
    return round(pstdev(values), 3) if len(values) > 1 else 0.0


def _accuracy(values: list[bool]) -> float:
    return round(sum(1 for value in values if value) / len(values), 4) if values else 0.0


def extract_features(events: list[dict[str, Any]]) -> dict[str, float]:
    task_groups: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for event in events:
        task_groups[event["task_type"]].append(event)

    reaction_trials = [e for e in task_groups["reaction"] if e["event_type"] in {"response", "false_start"}]
    reaction_rts = [float(e["latency_ms"]) for e in reaction_trials if e.get("latency_ms") is not None and e["correct"]]
    reaction_mean = _safe_mean(reaction_rts)
    reaction_sd = _safe_sd(reaction_rts)

    gng_trials = [e for e in task_groups["go_no_go"] if e["event_type"] in {"response", "withhold", "timeout"}]
    gng_go = [e for e in gng_trials if e["expected_response"]]
    gng_no_go = [e for e in gng_trials if not e["expected_response"]]
    gng_correct_rts = [float(e["latency_ms"]) for e in gng_go if e["correct"] and e.get("latency_ms") is not None]

    sustained_trials = [e for e in task_groups["sustained_attention"] if e["event_type"] in {"response", "withhold", "timeout"}]
    midpoint = max(len(sustained_trials) // 2, 1)
    early = sustained_trials[:midpoint]
    late = sustained_trials[midpoint:]
    early_accuracy = _accuracy([e["correct"] for e in early])
    late_accuracy = _accuracy([e["correct"] for e in late])
    early_rts = [float(e["latency_ms"]) for e in early if e.get("latency_ms") is not None and e["correct"]]
    late_rts = [float(e["latency_ms"]) for e in late if e.get("latency_ms") is not None and e["correct"]]
    early_rt = _safe_mean(early_rts)
    late_rt = _safe_mean(late_rts)
    late_rt_sd = _safe_sd(late_rts)

    return {
        "reaction_mean_rt": reaction_mean,
        "reaction_median_rt": _safe_median(reaction_rts),
        "reaction_sd_rt": reaction_sd,
        "reaction_cv": round(reaction_sd / reaction_mean, 4) if reaction_mean else 0.0,
        "reaction_valid_trial_count": float(len(reaction_rts)),
        "reaction_lapse_count": float(sum(1 for rt in reaction_rts if rt >= 600)),
        "reaction_false_start_count": float(sum(1 for e in reaction_trials if e["event_type"] == "false_start")),
        "gng_hit_rate": _accuracy([e["correct"] for e in gng_go]),
        "gng_miss_rate": round(sum(1 for e in gng_go if not e["correct"]) / len(gng_go), 4) if gng_go else 0.0,
        "gng_false_alarm_rate": round(sum(1 for e in gng_no_go if e["actual_response"]) / len(gng_no_go), 4) if gng_no_go else 0.0,
        "gng_mean_correct_rt": _safe_mean(gng_correct_rts),
        "gng_response_consistency": _safe_sd(gng_correct_rts),
        "gng_total_trial_count": float(len(gng_trials)),
        "sustained_early_accuracy": early_accuracy,
        "sustained_late_accuracy": late_accuracy,
        "sustained_early_mean_rt": early_rt,
        "sustained_late_mean_rt": late_rt,
        "sustained_decline_pct": round(((early_accuracy - late_accuracy) / early_accuracy), 4) if early_accuracy else 0.0,
        "sustained_target_misses": float(sum(1 for e in sustained_trials if e["expected_response"] and not e["correct"])),
        "sustained_response_slowing": round(late_rt - early_rt, 3),
        "sustained_late_rt_sd": late_rt_sd,
        "sustained_late_rt_cv": round(late_rt_sd / late_rt, 4) if late_rt else 0.0,
        "sustained_total_trial_count": float(len(sustained_trials)),
        "sustained_late_valid_trial_count": float(len(late_rts)),
    }
