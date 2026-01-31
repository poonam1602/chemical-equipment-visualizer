import requests
from requests.auth import HTTPBasicAuth
import json
import pandas as pd
from io import StringIO


class APIClient:
    def __init__(self, base_url="http://localhost:8000/api"):
        self.base_url = base_url

    def upload_csv(self, file_path, username, password):
        try:
            with open(file_path, 'rb') as f:
                files = {'file': f}
                response = requests.post(
                    f"{self.base_url}/upload/",
                    files=files,
                    auth=HTTPBasicAuth(username, password)
                )

            if response.status_code == 201:
                return {
                    'success': True,
                    'data': response.json()
                }
            else:
                return {
                    'success': False,
                    'message': f"API Error: {response.status_code} - {response.text}"
                }
        except Exception as e:
            return {
                'success': False,
                'message': f"Connection error: {str(e)}"
            }

    def get_history(self, username, password):
        try:
            response = requests.get(
                f"{self.base_url}/history/",
                auth=HTTPBasicAuth(username, password)
            )

            if response.status_code == 200:
                return {
                    'success': True,
                    'data': response.json()
                }
            else:
                return {
                    'success': False,
                    'message': f"API Error: {response.status_code}"
                }
        except Exception as e:
            return {
                'success': False,
                'message': f"Connection error: {str(e)}"
            }