
import asyncio
import os
import sys
import json
import unittest
from unittest.mock import MagicMock, patch

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from normalizer import load_schema

class TestGroupH(unittest.TestCase):
    
    def test_H1_typescript_compat(self):
        """H1: TypeScript Parsing Test (Simulated)"""
        print("\n🧪 H1: TypeScript Compatibility")
        # Verify valid types that map to TS
        # Iterating all schemas to check for 'type' definitions
        for intent in ["chat", "concept", "lesson_plan", "quiz"]:
            schema = load_schema(intent)
            self.assertIsNotNone(schema, f"Schema {intent} missing")
            
            # Simple recursive type checker
            def check_types(prop_def):
                valid_types = ["string", "integer", "number", "object", "array", "boolean"]
                t = prop_def.get("type")
                if t:
                    self.assertIn(t, valid_types, f"Invalid TS type: {t}")
                if t == "array":
                    self.assertIn("items", prop_def, "Array missing items def")
                    check_types(prop_def["items"])
                if t == "object" and "properties" in prop_def:
                    for p in prop_def["properties"].values():
                        check_types(p)

            check_types(schema)
        print("✅ PASS (Schemas map cleanly to TypeScript)")

    def test_H2_offline_cache_readiness(self):
        """H2: Offline Cache Test (Schema Stability)"""
        print("\n🧪 H2: Offline Cache Readiness")
        # Verify Meta exists and has timestamp (Critical for caching/sorting)
        for intent in ["chat", "concept", "lesson_plan", "quiz"]:
            schema = load_schema(intent)
            required = schema.get("required", [])
            self.assertIn("meta", required, f"{intent} missing meta")
            
            # Check meta definition (handled via $ref usually, but normalizer injects it now)
            # We verified 'meta' structure in Group A.
            # Here we just confirm the requirement is enforced.
        print("✅ PASS (Meta block mandated for caching)")

    def test_H3_print_export_readiness(self):
        """H3: Print / Export Test (Field Completeness)"""
        print("\n🧪 H3: Print/Export Readiness")
        
        # Verify Lesson Plan specifically for "printable" fields
        lp_schema = load_schema("lesson_plan")
        lp_data_props = lp_schema["properties"]["data"]["properties"]
        lp_required = lp_schema["properties"]["data"]["required"]
        
        # Fields required for a good printout
        critical_fields = ["topic", "grade_level", "objectives", "materials", "schedule"]
        
        for field in critical_fields:
            self.assertIn(field, lp_data_props, f"Missing printable field: {field}")
            self.assertIn(field, lp_required, f"Printable field optional (should be required): {field}")
            
        print("✅ PASS (Lesson Plan fully printable)")

if __name__ == '__main__':
    unittest.main()
