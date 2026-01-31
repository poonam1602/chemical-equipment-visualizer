from rest_framework import serializers
from .models import EquipmentUpload

class EquipmentUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = EquipmentUpload
        fields = ['id', 'upload_date', 'file_name', 'total_count',
                  'avg_flowrate', 'avg_pressure', 'avg_temperature',
                  'type_distribution']

class CSVUploadSerializer(serializers.Serializer):
    file = serializers.FileField()