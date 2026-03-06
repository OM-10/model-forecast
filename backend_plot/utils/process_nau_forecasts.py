"""
Process NAU model forecast CSV files and create JSON output.

This script is similar in spirit to `utils/process_influ_hospitalization.py`,
but is tailored for the NAU models:
  - NAU-vulpes  (file path uses 'vuIPES')
  - NAU-epymorph

It:
  - Reads all CSV files in the corresponding `data/NAU/<model>/raw_data` folders
  - Uses `data/locations.json` to map FIPS/location codes to state names
  - For each model and CSV, creates JSON with the structure:

        {
          "State Name": {
            "dates": ["YYYY-MM-DD", ...],
            "values": [
              {
                "0.025": <value>,
                "0.25": <value>,
                "0.5": <value>,
                "0.75": <value>,
                "0.975": <value>
              },
              ...
            ]
          },
          ...
        }

    where the `dates` list and `values` list are aligned by index.

  - Writes one JSON per CSV into `data/NAU/<model>/processed`
"""

import json
from collections import defaultdict
from datetime import datetime
from pathlib import Path
from typing import Dict, List

import pandas as pd


# Quantiles to keep in the output
QUANTILES: List[str] = ["0.025", "0.25", "0.5", "0.75", "0.975"]


def load_location_mapping(locations_path: Path) -> Dict[str, str]:
    """
    Load location mapping from data/locations.json.

    Returns a dict mapping location codes (e.g., "01", "US") to state names.
    """
    with locations_path.open("r") as f:
        data = json.load(f)

    mapping: Dict[str, str] = {}
    for item in data.get("location", []):
        code = str(item.get("value"))
        text = item.get("text")
        if code and text:
            mapping[code] = text

    return mapping


def build_json_from_quantile_dict(
    state_date_quantiles: Dict[str, Dict[str, Dict[str, float]]]
) -> Dict[str, Dict[str, List]]:
    """
    Convert a nested dict of the form:
        {state_name: {date_str: {quantile: value}}}
    into the desired JSON structure:
        {state_name: {"dates": [...], "values": [ {...}, ... ]}}
    """
    result: Dict[str, Dict[str, List]] = {}

    for state_name, dates_dict in state_date_quantiles.items():
        # Sort dates to ensure deterministic ordering
        sorted_dates = sorted(dates_dict.keys())
        dates_list = sorted_dates

        values_list: List[Dict[str, float]] = []
        for date_str in sorted_dates:
            qmap = dates_dict[date_str]
            # Ensure all requested quantiles are present; missing ones become None
            values_list.append({q: qmap.get(q) for q in QUANTILES})

        result[state_name] = {
            "dates": dates_list,
            "values": values_list,
        }

    return result


def process_nau_model_data(model_name: str) -> None:
    """
    Process all CSV files for a given NAU model and write JSON outputs.

    Parameters
    ----------
    model_name : str
        Either "vuIPES" or "epymorph" (matching the folder under data/NAU).
    """
    base_dir = Path(__file__).parent.parent

    # Paths for this model
    input_dir = base_dir / "data" / "NAU" / model_name / "raw_data"
    output_dir = base_dir / "data" / "NAU" / model_name / "processed"
    locations_path = base_dir / "data" / "locations.json"

    output_dir.mkdir(parents=True, exist_ok=True)

    # Load location (FIPS -> state name) mapping
    location_mapping = load_location_mapping(locations_path)

    # Collect all CSV files
    csv_files = sorted(input_dir.glob("*.csv"))
    if not csv_files:
        print(f"[{model_name}] No CSV files found in {input_dir}")
        return

    print(f"[{model_name}] Found {len(csv_files)} CSV files to process\n")

    for csv_file in csv_files:
        print(f"[{model_name}] Processing {csv_file.name}...")

        try:
            # Read CSV; ensure location is read as string to preserve leading zeros
            df = pd.read_csv(csv_file, dtype={"location": str})

            # Basic sanity filter:
            #  - keep only quantile rows
            #  - keep only the hospitalization target (exclude ED visit proportions, peaks, etc.)
            #  - keep only the desired quantile levels
            df = df[df["output_type"] == "quantile"].copy()
            df = df[df["target"] == "wk inc flu hosp"].copy()
            df["output_type_id_str"] = df["output_type_id"].astype(str)
            df = df[df["output_type_id_str"].isin(QUANTILES)].copy()

            if df.empty:
                print(f"  [WARN] No matching quantile rows in {csv_file.name}")
                continue

            # Build a canonical date column:
            # - Prefer target_end_date when present
            # - Fallback to reference_date (useful for peak targets where target_end_date is 'NA')
            df["reference_date_dt"] = pd.to_datetime(df["reference_date"])

            # Normalize 'NA' / missing target_end_date to NaN, then parse
            df["target_end_date"] = df["target_end_date"].replace(
                {"NA": pd.NA, "na": pd.NA, "NaN": pd.NA}
            )
            df["target_end_date_dt"] = pd.to_datetime(
                df["target_end_date"], errors="coerce"
            )

            # Final date column
            df["date_dt"] = df["target_end_date_dt"].fillna(df["reference_date_dt"])

            # Nested dict for *this file* only
            file_state_date_quantiles: Dict[
                str, Dict[str, Dict[str, float]]
            ] = defaultdict(lambda: defaultdict(dict))

            for _, row in df.iterrows():
                # Location code (FIPS or 'US'); ensure proper zero-padding
                loc = str(row["location"])
                if loc != "US":
                    loc = loc.zfill(2)

                state_name = location_mapping.get(loc, loc)

                date: datetime = row["date_dt"]
                date_str = date.strftime("%Y-%m-%d")

                # Quantile level (as string, e.g., "0.25")
                q = str(row["output_type_id"])
                # Use the original VALUE column from the CSV (last column in the file),
                # not the last column of the mutated DataFrame.
                value = row["value"]
                # Convert numpy scalars to plain Python types when possible
                try:
                    value = value.item()  # type: ignore[attr-defined]
                except Exception:
                    pass

                # Store per-file
                file_state_date_quantiles[state_name][date_str][q] = value

            # Build JSON structure for this CSV and save
            file_result = build_json_from_quantile_dict(file_state_date_quantiles)

            json_filename = csv_file.stem + ".json"
            individual_output_file = output_dir / json_filename
            with individual_output_file.open("w") as f:
                json.dump(file_result, f, indent=2)

            print(f"  [OK] Saved per-file JSON: {json_filename}")

        except Exception as e:
            print(f"  [ERROR] Error processing {csv_file.name}: {e}")
            continue


def process_all_nau_models() -> None:
    """
    Process both NAU-vulpes and NAU-epymorph models.
    """
    # Folder names under data/NAU
    models = ["vuIPES", "epymorph"]
    for model in models:
        process_nau_model_data(model)
        print("\n" + "=" * 60 + "\n")


if __name__ == "__main__":
    process_all_nau_models()


