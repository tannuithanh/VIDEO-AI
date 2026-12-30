#!/usr/bin/env python3
"""Offline OpenCV Optical-Flow point tracker for 1080x1920 Remotion scenes.

Tracks a 3x3 cluster of points around (x, y) forward and backward from at_sec
using pyramidal Lucas-Kanade optical flow with forward-backward consistency
filtering. Outputs JSON keyframes: [{"t": 0.0, "x": 455.0, "y": 1080.0, "v": 1}, ...].
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import cv2
import numpy as np

TARGET_W = 1080
TARGET_H = 1920


def configure_utf8_console() -> None:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            try:
                stream.reconfigure(encoding="utf-8")
            except Exception:
                pass


def build_cluster(cx: float, cy: float, offset: float = 12.0) -> np.ndarray:
    pts = []
    for dy in (-offset, 0.0, offset):
        for dx in (-offset, 0.0, offset):
            px = float(np.clip(cx + dx, 2.0, TARGET_W - 3.0))
            py = float(np.clip(cy + dy, 2.0, TARGET_H - 3.0))
            pts.append([[px, py]])
    return np.array(pts, dtype=np.float32)


def track_direction(
    grays: list[np.ndarray],
    start_idx: int,
    step_dir: int,
    init_x: float,
    init_y: float,
    fb_thresh: float = 3.5,
) -> dict[int, tuple[float, float, int]]:
    lk_params = dict(
        winSize=(31, 31),
        maxLevel=4,
        criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01),
    )

    results: dict[int, tuple[float, float, int]] = {
        start_idx: (init_x, init_y, 1)
    }

    pts = build_cluster(init_x, init_y)
    cur_x, cur_y = init_x, init_y
    prev_gray = grays[start_idx]
    lost = False

    n = len(grays)
    idx = start_idx + step_dir
    while 0 <= idx < n:
        if lost:
            results[idx] = (cur_x, cur_y, 0)
            idx += step_dir
            continue

        next_gray = grays[idx]
        p1, st1, _ = cv2.calcOpticalFlowPyrLK(prev_gray, next_gray, pts, None, **lk_params)
        if p1 is None or st1 is None:
            lost = True
            results[idx] = (cur_x, cur_y, 0)
            idx += step_dir
            continue

        p0r, st2, _ = cv2.calcOpticalFlowPyrLK(next_gray, prev_gray, p1, None, **lk_params)
        if p0r is None or st2 is None:
            lost = True
            results[idx] = (cur_x, cur_y, 0)
            idx += step_dir
            continue

        fb_err = np.linalg.norm(pts - p0r, axis=2).reshape(-1)
        valid = (st1.reshape(-1) == 1) & (st2.reshape(-1) == 1) & (fb_err < fb_thresh)

        good_old = pts[valid].reshape(-1, 2)
        good_new = p1[valid].reshape(-1, 2)

        if len(good_new) < 2:
            lost = True
            results[idx] = (cur_x, cur_y, 0)
            idx += step_dir
            continue

        deltas = good_new - good_old
        med_dx = float(np.median(deltas[:, 0]))
        med_dy = float(np.median(deltas[:, 1]))

        cur_x += med_dx
        cur_y += med_dy

        if not (20.0 <= cur_x <= TARGET_W - 20.0 and 20.0 <= cur_y <= TARGET_H - 20.0):
            lost = True
            results[idx] = (
                float(np.clip(cur_x, 0.0, TARGET_W)),
                float(np.clip(cur_y, 0.0, TARGET_H)),
                0,
            )
            idx += step_dir
            continue

        # Refresh cluster gently around the tracked center if points drift apart
        spread = float(np.median(np.linalg.norm(good_new - np.array([cur_x, cur_y]), axis=1)))
        if len(good_new) >= 5 and spread < 28.0:
            pts = good_new.reshape(-1, 1, 2).astype(np.float32)
        else:
            pts = build_cluster(cur_x, cur_y)

        results[idx] = (cur_x, cur_y, 1)
        prev_gray = next_gray
        idx += step_dir

    return results


def smooth_points(points: list[tuple[float, float, int]]) -> list[tuple[float, float, int]]:
    n = len(points)
    out: list[tuple[float, float, int]] = []
    for i in range(n):
        x, y, v = points[i]
        if v == 0:
            out.append((x, y, 0))
            continue
        xs = [x]
        ys = [y]
        for j in (i - 1, i + 1):
            if 0 <= j < n and points[j][2] == 1:
                xs.append(points[j][0])
                ys.append(points[j][1])
        out.append((sum(xs) / len(xs), sum(ys) / len(ys), 1))
    return out


def main() -> int:
    configure_utf8_console()
    parser = argparse.ArgumentParser(description="Track a point on 1080x1920 video using OpenCV optical flow.")
    parser.add_argument("--video", required=True, help="Path to source video.")
    parser.add_argument("--start", type=float, required=True, help="Scene start time in seconds.")
    parser.add_argument("--duration", type=float, required=True, help="Scene duration in seconds.")
    parser.add_argument("--x", type=float, required=True, help="Initial X in 1080x1920 coordinates.")
    parser.add_argument("--y", type=float, required=True, help="Initial Y in 1080x1920 coordinates.")
    parser.add_argument("--at-sec", type=float, default=0.0, help="Offset inside scene where (x, y) is measured.")
    parser.add_argument("--step", type=int, default=2, help="Sample every N frames (default: 2).")
    parser.add_argument("--out", default=None, help="Optional output JSON path.")
    args = parser.parse_args()

    video_path = Path(args.video)
    if not video_path.is_file():
        print(f"ERROR: Video not found: {video_path}", file=sys.stderr)
        return 1

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        print(f"ERROR: Cannot open video: {video_path}", file=sys.stderr)
        return 1

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    start_frame = max(0, int(round(args.start * fps)))
    num_frames = max(2, int(round(args.duration * fps)) + 1)
    cap.set(cv2.CAP_PROP_POS_FRAMES, start_frame)

    grays: list[np.ndarray] = []
    for _ in range(num_frames):
        ok, frame = cap.read()
        if not ok:
            break
        if frame.shape[1] != TARGET_W or frame.shape[0] != TARGET_H:
            frame = cv2.resize(frame, (TARGET_W, TARGET_H), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        grays.append(gray)
    cap.release()

    if len(grays) < 2:
        print("ERROR: Not enough frames read from video.", file=sys.stderr)
        return 1

    ref_idx = int(np.clip(round(args.at_sec * fps), 0, len(grays) - 1))

    fwd = track_direction(grays, ref_idx, +1, args.x, args.y)
    bwd = track_direction(grays, ref_idx, -1, args.x, args.y)

    merged: list[tuple[float, float, int]] = []
    for i in range(len(grays)):
        if i in fwd:
            merged.append(fwd[i])
        else:
            merged.append(bwd[i])

    smoothed = smooth_points(merged)
    step = max(1, args.step)

    output = []
    for i in range(0, len(smoothed), step):
        x, y, v = smoothed[i]
        output.append({
            "t": round(i / fps, 3),
            "x": round(x, 1),
            "y": round(y, 1),
            "v": int(v),
        })

    # Always include final frame
    last_i = len(smoothed) - 1
    if last_i % step != 0:
        x, y, v = smoothed[last_i]
        output.append({
            "t": round(last_i / fps, 3),
            "x": round(x, 1),
            "y": round(y, 1),
            "v": int(v),
        })

    vis_count = sum(1 for p in output if p["v"] == 1)
    json_text = json.dumps(output, ensure_ascii=False)

    if args.out:
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json_text, encoding="utf-8")
        print(f"Saved {len(output)} points ({vis_count} visible) -> {out_path}")
    else:
        print(json_text)

    print(
        f"[track_point] fps={fps:.2f} frames={len(grays)} ref_idx={ref_idx} visible={vis_count}/{len(output)}",
        file=sys.stderr,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
