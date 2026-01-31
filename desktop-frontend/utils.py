import pandas as pd
import json
from datetime import datetime


class CSVProcessor:
    def __init__(self):
        pass

    def process_csv(self, file_path):
        """Process CSV file and return DataFrame and summary"""
        try:
            # Read CSV file
            df = pd.read_csv(file_path)

            # Calculate summary statistics
            summary = {
                'total_count': len(df),
                'avg_flowrate': float(df['Flowrate'].mean()) if 'Flowrate' in df.columns else 0,
                'avg_pressure': float(df['Pressure'].mean()) if 'Pressure' in df.columns else 0,
                'avg_temperature': float(df['Temperature'].mean()) if 'Temperature' in df.columns else 0,
                'type_distribution': df['Type'].value_counts().to_dict() if 'Type' in df.columns else {}
            }

            return df, summary

        except Exception as e:
            print(f"Error processing CSV: {e}")
            return None, None

    def validate_csv(self, file_path):
        """Validate CSV file has required columns"""
        try:
            df = pd.read_csv(file_path)
            required_columns = ['Equipment Name', 'Type', 'Flowrate', 'Pressure', 'Temperature']

            missing = [col for col in required_columns if col not in df.columns]
            if missing:
                return False, f"Missing columns: {', '.join(missing)}"

            return True, "CSV file is valid"

        except Exception as e:
            return False, f"Error reading CSV: {e}"