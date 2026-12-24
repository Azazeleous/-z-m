import unittest

from core.axs_carrytrace.engine import (
    admit_inverse,
    synthesize_affine_xor_inverse,
    verify_inverse,
)


class AffineXorInverseTests(unittest.TestCase):
    def setUp(self):
        self.params = {
            "a": 104729,
            "b": 0xA5A5A5A5,
            "k": 0x6A09E667,
        }
        self.forward, self.inverse = synthesize_affine_xor_inverse(**self.params)

    def test_supplied_vectors_round_trip(self):
        samples = [0, 1, 104729, 0x7FFFFFFF, 0xFFFFFFFF]
        receipt = verify_inverse(self.forward, self.inverse, samples)
        self.assertTrue(receipt["passed"])
        self.assertEqual(
            [r["transformed"] for r in receipt["samples"]],
            [0xCFAC43C2, 0xCFAED8D9, 0x596F6C71, 0x4FADEAEB, 0xCFADEAEB],
        )
        self.assertTrue(all(r["verified"] for r in receipt["samples"]))

    def test_even_multiplier_rejected(self):
        with self.assertRaises(ValueError):
            synthesize_affine_xor_inverse(104728, 0, 0)

    def test_parameters_are_normalized_to_uint32(self):
        f1, i1 = synthesize_affine_xor_inverse(
            self.params["a"] + (1 << 32),
            self.params["b"] - (1 << 32),
            self.params["k"] + (1 << 32),
        )
        for x in (0, 1, 0xFFFFFFFF):
            self.assertEqual(f1(x), self.forward(x))
            self.assertEqual(i1(f1(x)), x)

    def test_verification_receipt_can_feed_four_gate_admission(self):
        samples = [0, 1, 104729, 0x7FFFFFFF, 0xFFFFFFFF]
        verification = verify_inverse(self.forward, self.inverse, samples)
        admission = admit_inverse(
            bijective=True,  # odd multiplier over Z/(2^32)Z
            parameters_preserved=True,
            dependencies_preserved=True,
            verification_passed=verification["passed"],
            evidence={
                "operation": "AFFINE_XOR",
                "domain": "Z/(2^32)Z",
                "parameters": self.params,
                "sample_count": len(verification["samples"]),
                "verification": verification,
            },
        )
        self.assertTrue(admission.admitted)
        self.assertEqual(admission.status, "ADMITTED")


if __name__ == "__main__":
    unittest.main()
