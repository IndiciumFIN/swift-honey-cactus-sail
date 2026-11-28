"""Fail closed on OPA 1.4.2 JSON test report, including absent test populations."""
import json
import sys

EXPECTED_PACKAGES = {
    "data.cko.kernel_admission": 14,
    "data.cko.import_read": 10,
    "data.cko.kernel_candidate_v2": 5,
}

def validate(results):
    if not isinstance(results, list) or not results:
        raise ValueError("OPA_TEST_POPULATION_EMPTY")
    counts = {}
    seen = set()
    for item in results:
        if not isinstance(item, dict):
            raise ValueError("OPA_TEST_RESULT_INVALID")
        package, name = item.get("package"), item.get("name")
        if package not in EXPECTED_PACKAGES or not isinstance(name, str) or not name.startswith("test_"):
            raise ValueError("OPA_TEST_ID_INVALID")
        if (package, name) in seen:
            raise ValueError("OPA_TEST_DUPLICATE")
        seen.add((package, name))
        if item.get("fail") or item.get("skip") or item.get("error"):
            raise ValueError("OPA_TEST_NOT_PASS: " + package + "." + name)
        counts[package] = counts.get(package, 0) + 1
    if any(counts.get(p, 0) < minimum for p, minimum in EXPECTED_PACKAGES.items()):
        raise ValueError("OPA_TEST_POPULATION_INCOMPLETE: " + str(counts))
    print("PASS OPA population:", len(results), counts)

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as report:
        validate(json.load(report))
