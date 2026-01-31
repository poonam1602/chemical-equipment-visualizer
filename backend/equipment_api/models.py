from django.db import models
import os


class EquipmentUpload(models.Model):
    upload_date = models.DateTimeField(auto_now_add=True)
    csv_file = models.FileField(upload_to='uploads/')
    file_name = models.CharField(max_length=255)

    # Store summary as JSON
    total_count = models.IntegerField(default=0)
    avg_flowrate = models.FloatField(default=0.0)
    avg_pressure = models.FloatField(default=0.0)
    avg_temperature = models.FloatField(default=0.0)
    type_distribution = models.JSONField(default=dict)

    def __str__(self):
        return f"{self.file_name} - {self.upload_date.strftime('%Y-%m-%d %H:%M')}"

    def delete(self, *args, **kwargs):
        if self.csv_file:
            if os.path.isfile(self.csv_file.path):
                os.remove(self.csv_file.path)
        super().delete(*args, **kwargs)