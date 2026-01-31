import pandas as pd
from .models import EquipmentUpload


def process_csv_file(file_path, original_filename):
    """Process CSV file and return summary statistics"""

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

        # Keep only last 5 uploads
        all_uploads = EquipmentUpload.objects.all().order_by('-upload_date')
        if all_uploads.count() >= 5:
            # Delete older uploads
            for upload in all_uploads[4:]:
                upload.delete()

        return summary, df

    except Exception as e:
        print(f"Error processing CSV: {e}")
        return None, None