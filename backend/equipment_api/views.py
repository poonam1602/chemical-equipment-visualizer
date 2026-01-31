from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authentication import BasicAuthentication
from rest_framework.permissions import IsAuthenticated
import pandas as pd
import json
from .models import EquipmentUpload
from .serializers import EquipmentUploadSerializer, CSVUploadSerializer
from reportlab.pdfgen import canvas
from django.http import HttpResponse
import io


class UploadCSVView(APIView):
    authentication_classes = [BasicAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CSVUploadSerializer(data=request.data)
        if serializer.is_valid():
            file = serializer.validated_data['file']

            try:
                # Read CSV file
                df = pd.read_csv(file)

                # Process data (assuming these columns exist)
                summary = {
                    'total_count': len(df),
                    'avg_flowrate': float(df['Flowrate'].mean()) if 'Flowrate' in df.columns else 0,
                    'avg_pressure': float(df['Pressure'].mean()) if 'Pressure' in df.columns else 0,
                    'avg_temperature': float(df['Temperature'].mean()) if 'Temperature' in df.columns else 0,
                    'type_distribution': df['Type'].value_counts().to_dict() if 'Type' in df.columns else {}
                }

                # Save to database
                upload = EquipmentUpload.objects.create(
                    csv_file=file,
                    file_name=file.name,
                    total_count=summary['total_count'],
                    avg_flowrate=summary['avg_flowrate'],
                    avg_pressure=summary['avg_pressure'],
                    avg_temperature=summary['avg_temperature'],
                    type_distribution=summary['type_distribution']
                )

                return Response({
                    'message': 'File uploaded successfully',
                    'upload_id': upload.id,
                    'summary': summary,
                    'data_preview': df.head().to_dict('records')
                }, status=status.HTTP_201_CREATED)

            except Exception as e:
                return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class GetSummaryView(APIView):
    authentication_classes = [BasicAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        latest_upload = EquipmentUpload.objects.last()
        if latest_upload:
            serializer = EquipmentUploadSerializer(latest_upload)
            return Response(serializer.data)
        return Response({'message': 'No data available'})


class GetHistoryView(APIView):
    authentication_classes = [BasicAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        uploads = EquipmentUpload.objects.all().order_by('-upload_date')
        serializer = EquipmentUploadSerializer(uploads, many=True)
        return Response(serializer.data)


class GeneratePDFView(APIView):
    authentication_classes = [BasicAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request, upload_id):
        try:
            upload = EquipmentUpload.objects.get(id=upload_id)

            # Create PDF
            buffer = io.BytesIO()
            p = canvas.Canvas(buffer)

            # Add content to PDF
            p.drawString(100, 800, f"Equipment Report: {upload.file_name}")
            p.drawString(100, 780, f"Upload Date: {upload.upload_date}")
            p.drawString(100, 760, f"Total Equipment: {upload.total_count}")
            p.drawString(100, 740, f"Average Flowrate: {upload.avg_flowrate:.2f}")
            p.drawString(100, 720, f"Average Pressure: {upload.avg_pressure:.2f}")
            p.drawString(100, 700, f"Average Temperature: {upload.avg_temperature:.2f}")

            # Save PDF
            p.showPage()
            p.save()

            buffer.seek(0)
            return HttpResponse(buffer, content_type='application/pdf')

        except EquipmentUpload.DoesNotExist:
            return Response({'error': 'Upload not found'}, status=status.HTTP_404_NOT_FOUND)