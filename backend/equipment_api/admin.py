from django.contrib import admin
from .models import EquipmentUpload

@admin.register(EquipmentUpload)
class EquipmentUploadAdmin(admin.ModelAdmin):
    list_display = ('file_name', 'upload_date', 'total_count', 'avg_flowrate')
    list_filter = ('upload_date',)
    search_fields = ('file_name',)
    readonly_fields = ('upload_date',)