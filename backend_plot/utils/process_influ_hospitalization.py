"""
Process influenza hospitalization CSV files and create aggregated JSON output.
Processes all CSV files in data/CDC/raw_data_influ_hospitalization folder
and creates a JSON file with dates and values for each location.
Also creates individual JSON files for each CSV file.
"""

import os
import json
import pandas as pd
from datetime import datetime
from pathlib import Path
from collections import defaultdict


def build_json_structure(df_filtered):
    """
    Build JSON structure from filtered dataframe.
    Returns a dictionary with location_name as keys and dates/values as values.
    """
    location_data = defaultdict(dict)
    
    # Group by location_name and process
    for _, row in df_filtered.iterrows():
        location_name = row['location_name']
        date = row['week_ending_date']
        value = row['value']
        
        # Convert date to string format (YYYY-MM-DD)
        date_str = date.strftime('%Y-%m-%d')
        
        # Store the value for this location and date
        location_data[location_name][date_str] = value
    
    # Build the JSON structure
    result = {}
    
    for location_name, date_values in location_data.items():
        # Sort dates
        sorted_dates = sorted(date_values.keys())
        
        # Create lists for dates and values
        dates_list = sorted_dates
        values_list = [date_values[date] for date in sorted_dates]
        
        # Convert 'NA' strings to None for JSON
        values_list = [None if (isinstance(v, str) and v.upper() == 'NA') or pd.isna(v) else v for v in values_list]
        
        result[location_name] = {
            "dates": dates_list,
            "values": values_list
        }
    
    return result


def process_influ_hospitalization_data():
    """
    Process all CSV files in the raw_data_influ_hospitalization folder
    and create a JSON file with dates and values for each location.
    """
    # Define paths
    base_dir = Path(__file__).parent.parent
    input_dir = base_dir / "data" / "CDC" / "raw_data_influ_hospitalization"
    output_dir = base_dir / "data" / "CDC" / "processed_influ_hospitalization"
    
    # Create output directory if it doesn't exist
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Start date filter (10/04/2025)
    start_date = datetime(2025, 10, 4)
    
    # Dictionary to store aggregated data for each location
    # Structure: {location_name: {date: value}}
    aggregated_location_data = defaultdict(dict)
    
    # Get all CSV files in the input directory
    csv_files = sorted(input_dir.glob("*.csv"))
    
    if not csv_files:
        print(f"No CSV files found in {input_dir}")
        return
    
    print(f"Found {len(csv_files)} CSV files to process\n")
    
    # Process each CSV file
    for csv_file in csv_files:
        print(f"Processing {csv_file.name}...")
        try:
            df = pd.read_csv(csv_file)
            
            # Convert week_ending_date to datetime
            df['week_ending_date'] = pd.to_datetime(df['week_ending_date'])
            
            # Filter dates >= 2025-10-04
            df_filtered = df[df['week_ending_date'] >= start_date].copy()
            
            # Build JSON structure for this CSV file
            file_result = build_json_structure(df_filtered)
            
            # Save individual JSON file for this CSV
            json_filename = csv_file.stem + ".json"
            individual_output_file = output_dir / json_filename
            with open(individual_output_file, 'w') as f:
                json.dump(file_result, f, indent=2)
            print(f"  [OK] Saved: {json_filename}")
            
            # Aggregate data for the combined JSON
            # Since we process files in sorted order, later files will overwrite earlier ones
            for location_name, location_info in file_result.items():
                for date, value in zip(location_info['dates'], location_info['values']):
                    aggregated_location_data[location_name][date] = value
        
        except Exception as e:
            print(f"  [ERROR] Error processing {csv_file.name}: {str(e)}")
            continue
    
    # Build the aggregated JSON structure
    aggregated_result = {}
    
    for location_name, date_values in aggregated_location_data.items():
        # Sort dates
        sorted_dates = sorted(date_values.keys())
        
        # Create lists for dates and values
        dates_list = sorted_dates
        values_list = [date_values[date] for date in sorted_dates]
        
        aggregated_result[location_name] = {
            "dates": dates_list,
            "values": values_list
        }
    
    # Save aggregated JSON file
    aggregated_output_file = output_dir / "influ_hospitalization_data.json"
    with open(aggregated_output_file, 'w') as f:
        json.dump(aggregated_result, f, indent=2)
    
    print(f"\n{'='*60}")
    print(f"Processing complete!")
    print(f"  - Individual JSON files: {len(csv_files)} files")
    print(f"  - Aggregated JSON file: {aggregated_output_file.name}")
    print(f"  - Total locations processed: {len(aggregated_result)}")
    
    # Print some statistics
    if aggregated_result:
        sample_location = list(aggregated_result.keys())[0]
        print(f"\nSample location '{sample_location}':")
        print(f"  - Number of dates: {len(aggregated_result[sample_location]['dates'])}")
        print(f"  - Date range: {aggregated_result[sample_location]['dates'][0]} to {aggregated_result[sample_location]['dates'][-1]}")


if __name__ == "__main__":
    process_influ_hospitalization_data()

