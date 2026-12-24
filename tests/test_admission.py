import unittest
from core.axs_carrytrace.engine import admit_inverse

class AdmissionGateTests(unittest.TestCase):
    def test_all_four_gates_required(self):
        result = admit_inverse(
            bijective=True, parameters_preserved=True,
            dependencies_preserved=True, verification_passed=True,
            evidence={"roundtrip": "exact"}
        )
        self.assertTrue(result.admitted)
        self.assertEqual(result.status, "ADMITTED")

    def test_each_failed_gate_blocks_admission(self):
        for gate in ("bijective", "parameters_preserved",
                     "dependencies_preserved", "verification_passed"):
            values = dict(bijective=True, parameters_preserved=True,
                          dependencies_preserved=True, verification_passed=True)
            values[gate] = False
            self.assertFalse(admit_inverse(**values).admitted)

    def test_non_bijective_is_rejected(self):
        result = admit_inverse(
            bijective=False, parameters_preserved=True,
            dependencies_preserved=True, verification_passed=True
        )
        self.assertEqual(result.status, "REJECTED_NON_BIJECTIVE")

    def test_other_failed_gates_hold(self):
        result = admit_inverse(
            bijective=True, parameters_preserved=False,
            dependencies_preserved=True, verification_passed=True
        )
        self.assertEqual(result.status, "HOLD_INCOMPLETE_PROOF")

    def test_gate_values_must_be_explicit_booleans(self):
        with self.assertRaises(TypeError):
            admit_inverse(bijective=True, parameters_preserved=True,
                          dependencies_preserved=True, verification_passed=1)

if __name__ == "__main__":
    unittest.main()
