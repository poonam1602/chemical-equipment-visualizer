import React from 'react';
import axios from 'axios';

const Summary = ({ summary, uploadId }) => {
    if (!summary) {
        return null;
    }

    const generatePDF = async () => {
        if (!uploadId) {
            alert('No upload ID available for PDF generation');
            return;
        }

        try {
            const username = 'admin';
            const password = 'admin123';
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
            link.setAttribute('download', `equipment_report_${uploadId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            // Show success message
            alert('PDF report downloaded successfully!');
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF. Please try again.');
        }
    };

    const stats = [
        {
            title: 'Total Equipment',
            value: summary.total_count,
            icon: '🏭',
            color: '#2196F3',
            bgColor: '#e3f2fd'
        },
        {
            title: 'Avg Flowrate',
            value: summary.avg_flowrate.toFixed(2),
            icon: '🌊',
            color: '#4CAF50',
            bgColor: '#e8f5e9'
        },
        {
            title: 'Avg Pressure',
            value: summary.avg_pressure.toFixed(2),
            icon: '📊',
            color: '#FF9800',
            bgColor: '#fff3e0'
        },
        {
            title: 'Avg Temperature',
            value: summary.avg_temperature.toFixed(2),
            icon: '🌡️',
            color: '#F44336',
            bgColor: '#ffebee'
        }
    ];

    return (
        <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '15px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            margin: '30px 0'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <h3 style={{ color: '#2c3e50', margin: 0 }}>📊 Summary Statistics</h3>
                <button
                    onClick={generatePDF}
                    style={{
                        padding: '10px 25px',
                        backgroundColor: '#9C27B0',
                        color: 'white',
                        border: 'none',
                        borderRadius: '25px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontWeight: '600',
                        transition: 'all 0.3s ease'
                    }}
                >
                    📄 Generate PDF Report
                </button>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '20px',
                marginBottom: '25px'
            }}>
                {stats.map((stat, index) => (
                    <div
                        key={index}
                        style={{
                            textAlign: 'center',
                            padding: '25px 15px',
                            backgroundColor: stat.bgColor,
                            borderRadius: '12px',
                            transition: 'transform 0.3s ease',
                            border: `2px solid ${stat.color}20`
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        <div style={{
                            fontSize: '2.5rem',
                            marginBottom: '10px'
                        }}>
                            {stat.icon}
                        </div>
                        <h4 style={{
                            margin: '0 0 10px 0',
                            color: '#666',
                            fontSize: '0.9rem',
                            textTransform: 'uppercase',
                            letterSpacing: '1px'
                        }}>
                            {stat.title}
                        </h4>
                        <p style={{
                            fontSize: '2.2rem',
                            margin: '10px 0',
                            fontWeight: 'bold',
                            color: stat.color
                        }}>
                            {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Type Distribution */}
            {summary.type_distribution && Object.keys(summary.type_distribution).length > 0 && (
                <div style={{
                    backgroundColor: '#f8f9fa',
                    padding: '20px',
                    borderRadius: '10px',
                    marginTop: '20px'
                }}>
                    <h4 style={{ color: '#2c3e50', marginBottom: '15px' }}>🏷️ Equipment Type Breakdown</h4>
                    <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '10px',
                        justifyContent: 'center'
                    }}>
                        {Object.entries(summary.type_distribution).map(([type, count]) => (
                            <div
                                key={type}
                                style={{
                                    backgroundColor: '#fff',
                                    padding: '10px 20px',
                                    borderRadius: '20px',
                                    border: '2px solid #e0e0e0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                }}
                            >
                                <span style={{
                                    backgroundColor: '#2196F3',
                                    color: 'white',
                                    width: '24px',
                                    height: '24px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.8rem'
                                }}>
                                    {count}
                                </span>
                                <span style={{ fontWeight: '600', color: '#333' }}>{type}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Insights */}
            <div style={{
                marginTop: '25px',
                padding: '15px',
                backgroundColor: '#e8f4f8',
                borderRadius: '8px',
                borderLeft: '4px solid #2196F3'
            }}>
                <p style={{ margin: 0, color: '#1565C0' }}>
                    <strong>📈 Analysis Complete:</strong> The system has processed the data and generated comprehensive statistics.
                    Click "Generate PDF Report" to download a detailed analysis.
                </p>
            </div>
        </div>
    );
};

export default Summary;