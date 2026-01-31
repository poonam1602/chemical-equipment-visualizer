import React, { useState, useEffect } from 'react';
import axios from 'axios';

const History = ({ onSelectHistory }) => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [username] = useState('admin');
    const [password] = useState('admin123');

    const fetchHistory = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await axios.get('http://localhost:8000/api/history/', {
                headers: {
                    'Authorization': 'Basic ' + btoa(username + ':' + password)
                }
            });
            setHistory(response.data);
        } catch (error) {
            console.error('Error fetching history:', error);
            if (error.response && error.response.status === 401) {
                setError('Authentication failed. Please check credentials.');
            } else {
                setError('Failed to load history. Make sure backend is running.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const handleSelect = (upload) => {
        if (onSelectHistory) {
            onSelectHistory(upload);
        }
    };

    const generatePDF = async (uploadId, fileName) => {
        try {
            const response = await axios.get(`http://localhost:8000/api/generate-pdf/${uploadId}/`, {
                headers: {
                    'Authorization': 'Basic ' + btoa(username + ':' + password)
                },
                responseType: 'blob'
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `report_${fileName.replace('.csv', '')}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            // Show success toast
            alert(`PDF report for "${fileName}" downloaded successfully!`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF. Please try again.');
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div style={{
                padding: '40px',
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: '10px'
            }}>
                <div style={{ fontSize: '2rem', marginBottom: '15px' }}>⏳</div>
                <h3>Loading History...</h3>
                <p>Fetching your recent uploads</p>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{
                padding: '30px',
                textAlign: 'center',
                backgroundColor: '#ffebee',
                borderRadius: '10px',
                border: '1px solid #f44336'
            }}>
                <div style={{ fontSize: '2rem', marginBottom: '15px', color: '#f44336' }}>❌</div>
                <h3 style={{ color: '#c62828' }}>Error Loading History</h3>
                <p style={{ color: '#666', marginBottom: '20px' }}>{error}</p>
                <button
                    onClick={fetchHistory}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#2196F3',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                    }}
                >
                    🔄 Retry
                </button>
            </div>
        );
    }

    if (history.length === 0) {
        return (
            <div style={{
                padding: '40px',
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: '10px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
                <div style={{ fontSize: '3rem', marginBottom: '20px', opacity: 0.5 }}>📭</div>
                <h3 style={{ color: '#666' }}>No Upload History</h3>
                <p>Upload your first CSV file to see it here</p>
            </div>
        );
    }

    return (
        <div>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '25px'
            }}>
                <h3 style={{ color: '#2c3e50', margin: 0 }}>📜 Upload History (Last 5)</h3>
                <button
                    onClick={fetchHistory}
                    style={{
                        padding: '8px 16px',
                        backgroundColor: '#f0f0f0',
                        color: '#666',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}
                >
                    🔄 Refresh
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {history.map((upload, index) => (
                    <div
                        key={upload.id}
                        style={{
                            border: '1px solid #e0e0e0',
                            padding: '20px',
                            borderRadius: '10px',
                            backgroundColor: index === 0 ? '#f0f8ff' : 'white',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)'}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                                    <div style={{
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        backgroundColor: index === 0 ? '#2196F3' : '#4CAF50',
                                        color: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 'bold'
                                    }}>
                                        {index + 1}
                                    </div>
                                    <div>
                                        <h4 style={{ margin: '0 0 5px 0', color: '#333' }}>{upload.file_name}</h4>
                                        <p style={{ margin: 0, color: '#666', fontSize: '0.9em' }}>
                                            📅 Uploaded: {formatDate(upload.upload_date)}
                                        </p>
                                    </div>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '15px',
                                    marginTop: '15px'
                                }}>
                                    <div style={{
                                        backgroundColor: '#e8f5e9',
                                        padding: '8px 15px',
                                        borderRadius: '15px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>🏭</span>
                                        <span style={{ fontWeight: '600' }}>{upload.total_count} Equipment</span>
                                    </div>

                                    <div style={{
                                        backgroundColor: '#e3f2fd',
                                        padding: '8px 15px',
                                        borderRadius: '15px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <span style={{ color: '#2196F3', fontWeight: 'bold' }}>🌊</span>
                                        <span>Flow: {upload.avg_flowrate.toFixed(2)}</span>
                                    </div>

                                    <div style={{
                                        backgroundColor: '#fff3e0',
                                        padding: '8px 15px',
                                        borderRadius: '15px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}>
                                        <span style={{ color: '#FF9800', fontWeight: 'bold' }}>📊</span>
                                        <span>Pressure: {upload.avg_pressure.toFixed(2)}</span>
                                    </div>
                                </div>

                                {/* Type Distribution Preview */}
                                {upload.type_distribution && (
                                    <div style={{ marginTop: '15px' }}>
                                        <p style={{ margin: '0 0 8px 0', fontSize: '0.9em', color: '#666' }}>
                                            <strong>Types:</strong> {Object.keys(upload.type_distribution).join(', ')}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                                <button
                                    onClick={() => handleSelect(upload)}
                                    style={{
                                        padding: '8px 20px',
                                        backgroundColor: '#2196F3',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '20px',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    👁️ View
                                </button>
                                <button
                                    onClick={() => generatePDF(upload.id, upload.file_name)}
                                    style={{
                                        padding: '8px 20px',
                                        backgroundColor: '#9C27B0',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '20px',
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    📄 PDF
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div style={{
                marginTop: '25px',
                padding: '15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                textAlign: 'center'
            }}>
                <p style={{ margin: 0, color: '#666', fontSize: '0.9em' }}>
                    💾 The system automatically keeps your last 5 uploads. Click "View" to analyze or "PDF" to download reports.
                </p>
            </div>
        </div>
    );
};

export default History;