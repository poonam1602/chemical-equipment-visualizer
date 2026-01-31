from django.urls import path
from . import views

urlpatterns = [
    path('upload/', views.UploadCSVView.as_view(), name='upload-csv'),
    path('summary/', views.GetSummaryView.as_view(), name='get-summary'),
    path('history/', views.GetHistoryView.as_view(), name='get-history'),
    path('generate-pdf/<int:upload_id>/', views.GeneratePDFView.as_view(), name='generate-pdf'),
]