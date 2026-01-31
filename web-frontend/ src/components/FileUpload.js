import React, { useState } from 'react';
import axios from 'axios';

const FileUpload = ({ onUploadSuccess }) => {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState('');
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('admin123');

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type !== 'text/csv') {
            setMessage('Please select a CSV file');
            setFile(null);
            return;
        }
        setFile(selectedFile);
        setMessage('');
    };

    const handleUpload = async () => {
        if (!file) {
            setMessage('Please select a CSV file first');
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        setMessage('');

        try {
            const response = await axios.post('http://localhost:8000/api/upload/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': 'Basic ' + btoa(username + ':' + password)
                }
            });

            setMessage('✅ File uploaded successfully!');
            if (onUploadSuccess) {
                onUploadSuccess(response.data);
            }
        } catch (error) {
            console.error('Upload error:', error);
            if (error.response && error.response.status === 401) {
                setMessage('❌ Authentication failed. Please check username/password.');
            } else {
                setMessage('❌ Upload failed: ' + (error.response?.data?.error || error.message));
            }
        } finally {
            setUploading(false);
        }
    };

    const handleDemoUpload = async () => {
        // This would trigger a demo with sample data
        setMessage('📊 Using demo mode with sample data...');

        // Simulate upload success with demo data
        setTimeout(() => {
            const demoData = {
                upload_id: 999,
                summary: {
                    total_count: 10,
                    avg_flowrate: 81.55,
                    avg_pressure: 14.41,
                    avg_temperature: 52.62,
                    type_distribution: {
                        'Reactor': 3,
                        'Pump': 3,
                        'Valve': 2,
                        'HeatExchanger': 1,
                        'Mixer': 1
                    }
                },
                data: [
                    { "Equipment Name": "Reactor-101", "Type": "Reactor", "Flowrate": 150.5, "Pressure": 25.3, "Temperature": 85.2 },
                    { "Equipment Name": "Pump-202", "Type": "Pump", "Flowrate": 45.2, "Pressure": 12.8, "Temperature": 32.1 },
                    { "Equipment Name": "Valve-303", "Type": "Valve", "Flowrate": 12.8, "Pressure": 8.5, "Temperature": 28.4 }
                ]
            };

            setMessage('✅ Demo data loaded successfully!');
            if (onUploadSuccess) {
                onUploadSuccess(demoData);
            }
        }, 1000);
    };

    return (
        <div className="file-upload-container">
            <div className="auth-section" style={{ marginBottom: '20px' }}>
                <h4>Authentication</h4>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                    />
                </div>
            </div>

            <div className="upload-area" style={{
                border: '2px dashed #4CAF50',
                borderRadius: '10px',
                padding: '30px',
                textAlign: 'center',
                backgroundColor: '#f9fff9',
                marginBottom: '20px'
            }}>
                <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>Select CSV File</h3>
                <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    style={{
                        margin: '15px 0',
                        padding: '10px',
                        border: '1px solid #ddd',
                        borderRadius: '5px',
                        width: '100%',
                        maxWidth: '400px'
                    }}
                    id="fileInput"
                />

                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                        onClick={handleUpload}
                        disabled={uploading || !file}
                        style={{
                            padding: '12px 30px',
                            backgroundColor: uploading ? '#ccc' : '#4CAF50',
                            color: 'white',
                            border: 'none',
                            borderRadius: '25px',
                            cursor: uploading || !file ? 'not-allowed' : 'pointer',
                            fontSize: '16px',
                            fontWeight: '600',
                            minWidth: '150px'
                        }}
                    >
                        {uploading ? '📤 Uploading...' : '📁 Upload CSV'}
                    </button>

                    <button
                        onClick={handleDemoUpload}
                        style={{
                            padding: '12px 30px',
                            backgroundColor: '#2196F3',
                            color: 'white',
                            border: 'none',
                            borderRadius: '25px',
                            cursor: 'pointer',
                            fontSize: '16px',
                            fontWeight: '600',
                            minWidth: '150px'
                        }}
                    >
                        🚀 Try Demo
                    </button>
                </div>

                {file && (
                    <div style={{ marginTop: '15px', color: '#666' }}>
                        <strong>Selected File:</strong> {file.name} ({Math.round(file.size / 1024)} KB)
                    </div>
                )}
            </div>

            {message && (
                <div style={{
                    padding: '15px',
                    borderRadius: '8px',
                    backgroundColor: message.includes('✅') ? '#e8f5e8' : '#ffeaea',
                    border: `1px solid ${message.includes('✅') ? '#4CAF50' : '#f44336'}`,
                    color: message.includes('✅') ? '#2e7d32' : '#c62828',
                    marginTop: '15px',
                    textAlign: 'center'
                }}>
                    {message}
                </div>
            )}

            <div style={{
                backgroundColor: '#f0f8ff',
                padding: '15px',
                borderRadius: '8px',
                marginTop: '20px',
                fontSize: '0.9em'
            }}>
                <p style={{ margin: '5px 0' }}>💡 <strong>Tip:</strong> Use the sample data or upload your own CSV file</p>
                <p style={{ margin: '5px 0' }}>📝 <strong>Required Columns:</strong> Equipment Name, Type, Flowrate, Pressure, Temperature</p>
            </div>
        </div>
    );
};

export default FileUpload;