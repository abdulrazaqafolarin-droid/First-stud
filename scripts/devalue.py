#!/usr/bin/env python3
"""Decoder for Astro's compact props encoding used by studentfirst.ng.

Format observed:
  [0, X]        -> X   (X may be a scalar, or an object/array whose children are encoded)
  [1, [e, ...]] -> list of decoded items
  [0]           -> null
  {k: e}        -> object with encoded children
"""
from __future__ import annotations
import json
from typing import Any


def d(x: Any) -> Any:
    if isinstance(x, dict):
        return {k: d(v) for k, v in x.items()}
    if isinstance(x, list):
        if not x:
            return None
        tag = x[0]
        if tag == 0:
            if len(x) == 1:
                return None
            v = x[1]
            if isinstance(v, (dict, list)):
                return d(v)
            return v
        if tag == 1:
            return [d(i) for i in x[1]]
        return [d(i) for i in x]
    return x


def decode_props(raw_json: str) -> Any:
    return d(json.loads(raw_json))


if __name__ == "__main__":
    import sys, io, pathlib

    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    src = pathlib.Path(sys.argv[1])
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
    data = decode_props(src.read_text(encoding="utf-8"))
    text = json.dumps(data, indent=2, ensure_ascii=False)
    if out:
        out.write_text(text, encoding="utf-8")
        print(f"wrote {out} ({len(text):,} bytes)")
    else:
        print(text)
