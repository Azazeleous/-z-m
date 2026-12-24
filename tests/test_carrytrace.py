import unittest
import numpy as np
from core.axs_carrytrace.engine import (
    carry_trace_add32, inverse32, make_affine_xor_stage,
    make_arx_cascade_stage, make_xor_stage, make_rotate_stage,
    make_lane_permutation_stage, roundtrip_verify, expand_seeds,
    recover_seed32, target_mask_256,
)

class CarryTraceTests(unittest.TestCase):
    def test_carry_trace(self):
        value, carries = carry_trace_add32(0xFFFFFFFF, 1)
        self.assertEqual(value, 0)
        self.assertEqual(carries[0], 0)
        self.assertEqual(carries[-1], 1)
        self.assertEqual(len(carries), 33)

    def test_odd_multiplier_inverse_and_even_rejection(self):
        self.assertEqual((104729 * inverse32(104729)) & 0xFFFFFFFF, 1)
        with self.assertRaises(ValueError): inverse32(6)

    def test_affine_xor_roundtrip(self):
        stage = make_affine_xor_stage(104729, 0xA5A5A5A5, 0x6A09E667)
        x = np.arange(4096, dtype=np.uint32).reshape(-1,1)
        x = np.repeat(x, 8, axis=1)
        result = roundtrip_verify([stage], x)
        self.assertTrue(result["exact"])

    def test_pipeline_roundtrip(self):
        stages = [make_xor_stage(), make_rotate_stage(), make_lane_permutation_stage(5), make_arx_cascade_stage()]
        x = np.random.default_rng(7).integers(0, 2**32, size=(2048,8), dtype=np.uint32)
        self.assertTrue(roundtrip_verify(stages, x, batch_id=1)["exact"])

    def test_seed_recovery(self):
        seeds = np.array([0,1,104729,0xFFFFFFFF], dtype=np.uint32)
        blocks = expand_seeds(seeds)
        recovered = [recover_seed32(int(row[0])) for row in blocks]
        self.assertEqual(recovered, [int(x) for x in seeds])

    def test_full_256_bit_target(self):
        states = np.array([[0]*8, [0,0,0,0,0,0,0,1], [1,0,0,0,0,0,0,0]], dtype=np.uint32)
        target = [0,0,0,0,0,0,0,1]
        self.assertEqual(target_mask_256(states,target).tolist(), [True,True,False])

if __name__ == "__main__": unittest.main()
