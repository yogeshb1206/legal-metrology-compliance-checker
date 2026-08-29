import sys
import json
import os

from rule_engine import validate_product


def main():
    try:
        input_data = json.load(sys.stdin)

        extracted_data = input_data.get("extractedData", {})
        cv_data = input_data.get("visualCheck", {})
        category = input_data.get("category", "DEFAULT")

        # Always locate rules_database.json beside this Python script
        script_directory = os.path.dirname(os.path.abspath(__file__))
        rules_database_path = os.path.join(
            script_directory,
            "rules_database.json"
        )

        results = validate_product(
            extracted_data,
            cv_data,
            category,
            rules_db_path=rules_database_path
        )

        print(json.dumps({
            "success": True,
            "results": results
        }))

    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": str(e)
        }))


if __name__ == "__main__":
    main()