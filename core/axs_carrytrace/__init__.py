"""AE.AXS.CARRYTRACE: verified reversible arithmetic primitives."""
from .engine import (
    MASK32, MOD32, Stage, carry_trace_add32, make_affine_xor_stage,
    make_arx_cascade_stage, make_xor_stage, make_rotate_stage,
    make_lane_permutation_stage, inverse32, recover_seed32,
    target_mask_256, roundtrip_verify,
)

__all__ = [
    "MASK32", "MOD32", "Stage", "carry_trace_add32",
    "make_affine_xor_stage", "make_arx_cascade_stage",
    "make_xor_stage", "make_rotate_stage", "make_lane_permutation_stage",
    "inverse32", "recover_seed32", "target_mask_256", "roundtrip_verify",
]

from .engine import (InverseAdmission, admit_inverse, admit_stage,\n                     synthesize_affine_xor_inverse, verify_inverse)
__all__ += ["InverseAdmission", "admit_inverse", "admit_stage",\n            "synthesize_affine_xor_inverse", "verify_inverse"]
