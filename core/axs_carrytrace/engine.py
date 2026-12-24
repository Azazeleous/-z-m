"""Carry-aware reversible transforms for 8 x uint32 states.

This module is NOT SHA-256 and does not invert SHA-256. It provides exact
inverses only for the explicitly registered bijections below.
"""
from __future__ import annotations
from dataclasses import dataclass
from math import gcd
from typing import Callable, Sequence
import numpy as np

MASK32 = 0xFFFFFFFF
MOD32 = 1 << 32
LANES = 8
U32 = np.uint32

SHA256_IV = np.array([
    0x6A09E667, 0xBB67AE85, 0x3C6EF372, 0xA54FF53A,
    0x510E527F, 0x9B05688C, 0x1F83D9AB, 0x5BE0CD19,
], dtype=np.uint32)

@dataclass(frozen=True)
class Stage:
    name: str
    forward: Callable[[np.ndarray, int], np.ndarray]
    inverse: Callable[[np.ndarray, int], np.ndarray]
    domain: str = "Z/(2^32)Z^8"
    bijective: bool = True
    conditions: str = "parameters fixed and preserved"


def _state(x: np.ndarray) -> np.ndarray:
    a = np.asarray(x, dtype=np.uint32)
    if a.ndim != 2 or a.shape[1] != LANES:
        raise ValueError("state must have shape (N, 8)")
    return a


def rotl32(x: np.ndarray, r: int) -> np.ndarray:
    r &= 31
    x = np.asarray(x, dtype=np.uint32)
    if r == 0:
        return x.copy()
    return (x << U32(r)) | (x >> U32(32-r))


def rotr32(x: np.ndarray, r: int) -> np.ndarray:
    return rotl32(x, (-r) & 31)


def inverse32(a: int) -> int:
    """Return a^-1 mod 2^32; exists iff a is odd."""
    a &= MASK32
    if gcd(a, MOD32) != 1:
        raise ValueError("no unique inverse modulo 2^32: multiplier must be odd")
    return pow(a, -1, MOD32)


def carry_trace_add32(x: int, c: int) -> tuple[int, tuple[int, ...]]:
    """Add two uint32 words and return result plus c_0..c_32 carry trace.

    Carry trace is diagnostic. The inverse still requires the addend.
    """
    x &= MASK32; c &= MASK32
    carry = 0
    carries = [0]
    out = 0
    for bit in range(32):
        xb = (x >> bit) & 1
        cb = (c >> bit) & 1
        total = xb + cb + carry
        out |= (total & 1) << bit
        carry = total >> 1
        carries.append(carry)
    return out & MASK32, tuple(carries)


def make_xor_stage(keys: Sequence[int] = tuple(int(v) for v in SHA256_IV)) -> Stage:
    k = np.asarray(keys, dtype=np.uint32)
    if k.shape != (LANES,):
        raise ValueError("keys must contain eight uint32 words")
    def f(x, step): return np.bitwise_xor(_state(x), k ^ U32(step))
    return Stage("XOR_MASK", f, f, conditions="same eight-word mask and step")


def make_rotate_stage(shifts: Sequence[int] = (2,13,22,6,11,25,7,18)) -> Stage:
    r = tuple(int(v) & 31 for v in shifts)
    if len(r) != LANES: raise ValueError("eight rotation counts required")
    def f(x, step):
        x = _state(x); return np.column_stack([rotl32(x[:,i], r[i]) for i in range(LANES)]).astype(np.uint32)
    def inv(x, step):
        x = _state(x); return np.column_stack([rotr32(x[:,i], r[i]) for i in range(LANES)]).astype(np.uint32)
    return Stage("ROTATE_LANES", f, inv, conditions="rotation counts fixed")


def make_lane_permutation_stage(stride: int = 5, offset: int = 1) -> Stage:
    if gcd(int(stride), LANES) != 1:
        raise ValueError("lane stride must be coprime to 8")
    order = tuple((i*int(stride)+int(offset)) % LANES for i in range(LANES))
    inverse_order = tuple(order.index(i) for i in range(LANES))
    def f(x, step): return _state(x)[:, order].copy()
    def inv(x, step): return _state(x)[:, inverse_order].copy()
    return Stage("LANE_PERMUTATION", f, inv, conditions="same stride and offset")


def make_affine_xor_stage(a: int, b: int, mask: int) -> Stage:
    """Per-word y = ((x*a+b) mod 2^32) XOR mask; exact iff a is odd."""
    a &= MASK32; b &= MASK32; mask &= MASK32
    ainv = inverse32(a)
    def f(x, step):
        x = _state(x).astype(np.uint64)
        return (((x * np.uint64(a) + np.uint64(b)) & np.uint64(MASK32)).astype(np.uint32) ^ U32(mask))
    def inv(y, step):
        y = np.bitwise_xor(_state(y), U32(mask)).astype(np.uint64)
        return (((y - np.uint64(b)) * np.uint64(ainv)) & np.uint64(MASK32)).astype(np.uint32)
    return Stage("AFFINE_XOR", f, inv, conditions=f"odd multiplier a={a}; b and mask retained")


def make_arx_cascade_stage(round_consts: Sequence[int] = (0x428A2F98,0x71374491,0xB5C0FBCF,0xE9B5DBA5,0x3956C25B,0x59F111F1,0x923F82A4,0xAB1C5ED5)) -> Stage:
    rc = np.asarray(round_consts, dtype=np.uint32)
    if rc.shape != (LANES,): raise ValueError("eight round constants required")
    shifts = tuple((i*3+5)&31 for i in range(LANES))
    def f(state, step):
        out = _state(state).copy()
        for i in range(LANES):
            prev = out[:, (i-1)&7]
            mix = rotl32(prev, shifts[i]) ^ rc[i] ^ U32(step)
            out[:,i] = out[:,i] + mix
        return out
    def inv(state, step):
        out = _state(state).copy()
        for i in reversed(range(LANES)):
            # At this point lower-index lanes are still in their forward state.
            prev = out[:, (i-1)&7]
            mix = rotl32(prev, shifts[i]) ^ rc[i] ^ U32(step)
            out[:,i] = out[:,i] - mix
        return out
    return Stage("CROSS_LANE_ARX", f, inv, conditions="same constants, step, and reverse lane order")


def roundtrip_verify(stages: Sequence[Stage], original: np.ndarray, batch_id: int = 0) -> dict:
    original = _state(original).copy(); value = original.copy()
    for idx, stage in enumerate(stages):
        if not stage.bijective: raise ValueError(f"stage not admitted as bijective: {stage.name}")
        value = _state(stage.forward(value, idx + batch_id))
    transformed = value.copy()
    for idx in reversed(range(len(stages))):
        value = _state(stages[idx].inverse(value, idx + batch_id))
    ok = bool(np.array_equal(value, original))
    return {"status": "PASS" if ok else "FAIL", "exact": ok,
            "rows": int(original.shape[0]), "stages": [s.name for s in stages],
            "original": original, "transformed": transformed, "recovered": value}


def target_mask_256(states: np.ndarray, target_words: Sequence[int]) -> np.ndarray:
    """Unsigned big-endian 256-bit comparison across all eight uint32 lanes."""
    x = _state(states); t = tuple(int(v) & MASK32 for v in target_words)
    if len(t) != LANES: raise ValueError("target must contain eight big-endian uint32 words")
    # Lexicographic word comparison is equivalent to unsigned big-endian integer comparison.
    less = np.zeros(x.shape[0], dtype=bool); equal = np.ones(x.shape[0], dtype=bool)
    for i, word in enumerate(t):
        xi = x[:,i].astype(np.uint64); wi = np.uint64(word)
        less |= equal & (xi < wi)
        equal &= (xi == wi)
    return less | equal


def recover_seed32(first_lane: int, iv0: int = int(SHA256_IV[0]), multiplier: int = 104729) -> int:
    """Invert lane0 = IV0 XOR (seed*multiplier mod 2^32)."""
    inv = inverse32(multiplier)
    mixed = (int(first_lane) & MASK32) ^ (iv0 & MASK32)
    return (mixed * inv) & MASK32


def expand_seeds(seeds: np.ndarray) -> np.ndarray:
    s = np.asarray(seeds, dtype=np.uint32).reshape(-1)
    out = np.broadcast_to(SHA256_IV, (s.size, LANES)).copy()
    with np.errstate(over="ignore"):
        for lane in range(LANES):
            out[:,lane] ^= s * U32(104729 + lane*34)
    return out

from dataclasses import asdict, dataclass
from typing import Any

@dataclass(frozen=True)
class InverseAdmission:
    """Four-gate contract for admitting an inverse into reverse execution."""
    B: bool
    P: bool
    D: bool
    V: bool
    evidence: dict[str, Any]

    @property
    def admitted(self) -> bool:
        return self.B and self.P and self.D and self.V

    @property
    def status(self) -> str:
        if self.admitted:
            return "ADMITTED"
        if not self.B:
            return "REJECTED_NON_BIJECTIVE"
        return "HOLD_INCOMPLETE_PROOF"

    def receipt(self) -> dict[str, Any]:
        return {**asdict(self), "admitted": self.admitted, "status": self.status}


def admit_inverse(*, bijective: bool, parameters_preserved: bool,
                  dependencies_preserved: bool, verification_passed: bool,
                  evidence: dict[str, Any] | None = None) -> InverseAdmission:
    """Evaluate ADMIT(F^-1) = B AND P AND D AND V."""
    gates = (bijective, parameters_preserved, dependencies_preserved, verification_passed)
    if any(type(v) is not bool for v in gates):
        raise TypeError("all four admission gates must be explicit booleans")
    return InverseAdmission(
        B=bijective, P=parameters_preserved, D=dependencies_preserved,
        V=verification_passed, evidence=dict(evidence or {})
    )


def admit_stage(stage: Stage, *, parameters_preserved: bool,
                dependencies_preserved: bool, verification_passed: bool,
                evidence: dict[str, Any] | None = None) -> InverseAdmission:
    return admit_inverse(
        bijective=stage.bijective,
        parameters_preserved=parameters_preserved,
        dependencies_preserved=dependencies_preserved,
        verification_passed=verification_passed,
        evidence={"stage": stage.name, **(evidence or {})}
    )


def synthesize_affine_xor_inverse(a: int, b: int, k: int):
    """Synthesize exact scalar inverse for y=((x*a+b) mod 2^32) XOR k.

    The inverse exists on all uint32 values iff a is odd. The returned
    callables close over the normalized parameters; callers should retain
    those parameters in provenance/evidence when registering the stage.
    """
    a &= MASK32
    b &= MASK32
    k &= MASK32
    a_inv = inverse32(a)

    def forward(x: int) -> int:
        x = int(x) & MASK32
        return (((x * a) + b) & MASK32) ^ k

    def inverse(y: int) -> int:
        y = int(y) & MASK32
        unmasked = (y ^ k) & MASK32
        return ((unmasked - b) * a_inv) & MASK32

    return forward, inverse


def verify_inverse(forward: Callable[[int], int],
                   inverse: Callable[[int], int],
                   samples: Sequence[int]) -> dict:
    """Return explicit round-trip records for scalar uint32 samples."""
    results = []
    for original in samples:
        original = int(original) & MASK32
        transformed = forward(original)
        recovered = inverse(transformed)
        results.append({
            "original": original,
            "transformed": transformed,
            "recovered": recovered,
            "verified": recovered == original,
        })
    return {
        "passed": all(record["verified"] for record in results),
        "samples": results,
    }
