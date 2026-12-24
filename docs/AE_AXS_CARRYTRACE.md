# AE.AXS.CARRYTRACE — Reversible Arithmetic Intelligence

**Status:** additive research implementation; testable Python reference engine.  
**Branch:** `main`  
**Scope:** explicit bijections over eight 32-bit lanes.

## Contract

CARRYTRACE admits an inverse only when the operation is bijective over its stated domain and all parameters needed by the inverse are retained. A stage records its name, domain, inverse, and preconditions. Reverse execution applies stages in reverse order and verifies exact equality with the original state.

## Arithmetic domains

- In \(\mathbb Z/2^{32}\mathbb Z\), addition by a known constant is inverted by subtraction.
- Multiplication has a unique inverse exactly when the multiplier is odd.
- XOR masks and fixed rotations are bijections.
- Lane permutations require a permutation; a stride must be coprime to lane count.
- In a prime field \(\mathbb F_P\), every nonzero multiplier has an inverse. This implementation deliberately does not silently coerce binary-ring values into a prime field; a future field module must specify encoding and range semantics.

## Carry telemetry

`carry_trace_add32` emits carry bits \(c_0\ldots c_{32}\) for diagnostic inspection. The carry trace is not needed to invert a known modular addition and does not recover an unknown operand from a sum. The exact inverse still requires the addend.

## Eight-lane ARX cascade

The forward cascade updates lanes sequentially. Its inverse walks the lane indices in reverse, so each dependency is read in the state in which it was used during the forward pass. Round constants and step values are parameters and must match exactly.

## Seed mapping

The included `expand_seeds` maps a uint32 seed to eight lanes. Lane zero can be inverted because its multiplier (104729) is odd. Recovery is specific to this mapping; it is not generic inversion of a 256-bit digest.

## Target sieve

`target_mask_256` performs a lexicographic unsigned comparison of all eight words in big-endian order. A threshold on lane zero alone is not a 256-bit proof-of-work target check.

## Explicit non-goals

This engine is not SHA-256, does not implement SHA-256 compression, does not invert SHA-256, does not increase cryptographic preimage probability, and does not claim a mining speedup. Its value is exact reverse execution, diagnostics, deterministic traversal support, and auditable recovery of transformations that were designed to be bijective.

## Test

Run from repository root:

```sh
python -m unittest discover -s tests -v
```

Requires NumPy. The tests cover carry telemetry, odd/even multiplier behavior, affine-XOR inversion, eight-lane ARX round trips, seed recovery, and full-width target comparison.

## Inverse admission gate

Every inverse must satisfy the four-part admission predicate:

\[
\operatorname{ADMIT}(F^{-1}) = B \land P \land D \land V
\]

- **B — Bijectivity:** prove the forward operation is one-to-one and onto on its declared domain (or prove a valid inverse for a declared restricted domain).
- **P — Parameters:** preserve and bind every key, constant, modulus, round number, seed, and configuration value required by the inverse.
- **D — Dependencies:** preserve operation order, lane dependencies, domain/encoding conversions, and state needed by reverse execution.
- **V — Verification:** pass independent round-trip or differential verification against the original input.

All four gates are mandatory. A failed B gate is REJECTED_NON_BIJECTIVE. Other failed or incomplete gates produce HOLD_INCOMPLETE_PROOF. Neither state is eligible for reverse-execution promotion. The admission receipt records gate values and supplied evidence; it does not claim a cryptographic signature or immutable storage unless a separate signing/ledger system verifies that property.


## Scalar affine-XOR inverse synthesizer

The function synthesize_affine_xor_inverse(a, b, k) returns forward and inverse callables for

\[
F(x)=((ax+b)\bmod 2^{32})\oplus k.
\]

The synthesizer normalizes all parameters to uint32 and rejects an even multiplier because it has no unique multiplicative inverse modulo 2^32. For odd a, the inverse removes the XOR mask, subtracts b, and multiplies by a inverse modulo 2^32. The verify_inverse function emits per-sample original/transformed/recovered records and an aggregate pass flag.

The new tests/test_affine_xor_inverse.py checks the five reference vectors, even-multiplier rejection, uint32 parameter normalization, and integration of the verification result into the four-gate admission receipt. Sample round trips are executable evidence for V; the odd-multiplier modular argument establishes B over the full declared uint32 domain. P and D remain explicit admission assertions and must be backed by retained parameters and operation-order evidence.


## Mining-system adoption register

The affine-XOR inverse/admission primitive has additive, behaviorally aligned package surfaces in:

- [CRYPTIC](https://github.com/Azazeleous/CRYPTIC): `src/mining/carrytrace.py`, exported by `src/mining/__init__.py`; reference tests in `tests/test_carrytrace_inverse.py`. Source commit: `ba63ffc820b82cd7b1aaad89d1c98297cd711123`; mining-receipt integration: `a1e4ee6f5ba2e83b68231aefb9d3ba59477628a4`; test commit: `515b6a39cd4f7fc5e4ff02e59dbacdfa3cfc95db`.
- [NEXUS NCBRE](https://github.com/Azazeleous/nexus-ncbre-provenance-ledger-): `src/nexus_ncbre/carrytrace.py`, exported by `src/nexus_ncbre/__init__.py`; reference tests in `tests/test_carrytrace_inverse.py`. Source commit: `b4acd418a1b0e6d69b5019fe38c7a6cad536fb0f845bbf1fd1bd200aac11c8f2`; test commit: `a460075089afa1104a0c1cd5269cc1b88bb1c688014df3fbbc43a514cda2cf8a`.

The central CARRYTRACE implementation remains the canonical mathematical reference. These local package surfaces are additive adapters, not separate definitions of SHA-256d. They are not inserted into consensus-critical header or nonce bytes. CI execution, target-device execution, and Cloudflare deployment remain separate evidence gates and are not implied by source commits.

