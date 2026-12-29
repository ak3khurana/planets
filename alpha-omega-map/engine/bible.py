"""Exact KJV text for on-screen and narrated Scripture (public domain)."""
import os
import re
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools"))
import kjv  # noqa: E402

_BIBLE = None


def _clean(s):
    return re.sub(r"\s+([.,;:!?])", r"\1", s).strip()


def KJV(ref):
    global _BIBLE
    if _BIBLE is None:
        _BIBLE = kjv.load()
    return " ".join(_clean(t) for _, _, t in kjv.lookup(_BIBLE, ref))
