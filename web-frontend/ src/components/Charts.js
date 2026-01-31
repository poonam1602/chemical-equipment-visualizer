import React, { useRef, useEffect } from 'react';
import { Chart, registerables } from 'chart.js';

// Register all Chart.js components
Chart.register(...registerables);

const Charts = ({ summary, data }) => {
    const pieChartRef = useRef(null);
    const barChartRef = useRef(null);
    const lineChartRef = useRef(null);

    let pieChartInstance = null;
    let barChartInstance = null;
    let lineChartInstance = null;

    useEffect(() => {
        // Cleanup function to destroy charts
        return () => {
            if (pieChartInstance) {
                pieChartInstance.destroy();
            }
            if (barChartInstance) {
                barChartInstance.destroy();
            }
            if (lineChartInstance) {
                lineChartInstance.destroy();
            }
        };
    }, []);

    useEffect(() => {
        if (!summary) return;

        // Destroy existing charts
        if (pieChartInstance) {
            pieChartInstance.destroy();
        }
        if (barChartInstance) {
            barChartInstance.destroy();
        }
        if (lineChartInstance) {
            lineChartInstance.destroy();
        }

        // Create Pie Chart for Type Distribution
        if (pieChartRef.current && summary.type_distribution) {
            const typeLabels = Object.keys(summary.type_distribution);
            const typeData = Object.values(summary.type_distribution);

            const pieCtx = pieChartRef.current.getContext('2d');
            pieChartInstance = new Chart(pieCtx, {
                type: 'pie',
                data: {
                    labels: typeLabels,
                    datasets: [{
                        data: typeData,
                        backgroundColor: [
                            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
                            '#9966FF', '#FF9F40', '#C9CBCF', '#7CBF4F'
                        ],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: {
                                padding: 20,
                                usePointStyle: true,
                                font: {
                                    size: 12
                                }
                            }
                        },
                        title: {
                            display: true,
                            text: 'Equipment Type Distribution',
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.parsed;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = Math.round((value / total) * 100);
                                    return `${label}: ${value} (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        }

        // Create Bar Chart for Averages
        if (barChartRef.current) {
            const barCtx = barChartRef.current.getContext('2d');
            barChartInstance = new Chart(barCtx, {
                type: 'bar',
                data: {
                    labels: ['Flowrate', 'Pressure', 'Temperature'],
                    datasets: [{
                        label: 'Average Values',
                        data: [
                            summary.avg_flowrate || 0,
                            summary.avg_pressure || 0,
                            summary.avg_temperature || 0
                        ],
                        backgroundColor: [
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 99, 132, 0.7)',
                            'rgba(255, 206, 86, 0.7)'
                        ],
                        borderColor: [
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 99, 132, 1)',
                            'rgba(255, 206, 86, 1)'
                        ],
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Value'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'Average Parameters',
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.parsed.y.toFixed(2)}`;
                                }
                            }
                        }
                    }
                }
            });
        }

        // Create Line Chart if we have actual data points
        if (lineChartRef.current && data && data.length > 0) {
            const lineCtx = lineChartRef.current.getContext('2d');

            // Sample data for line chart (first 10 entries or all)
            const sampleData = data.slice(0, Math.min(10, data.length));
            const equipmentNames = sampleData.map(item => item['Equipment Name']);
            const flowrates = sampleData.map(item => item.Flowrate || 0);
            const pressures = sampleData.map(item => item.Pressure || 0);
            const temperatures = sampleData.map(item => item.Temperature || 0);

            lineChartInstance = new Chart(lineCtx, {
                type: 'line',
                data: {
                    labels: equipmentNames,
                    datasets: [
                        {
                            label: 'Flowrate',
                            data: flowrates,
                            borderColor: '#36A2EB',
                            backgroundColor: 'rgba(54, 162, 235, 0.1)',
                            borderWidth: 3,
                            tension: 0.1,
                            fill: true
                        },
                        {
                            label: 'Pressure',
                            data: pressures,
                            borderColor: '#FF6384',
                            backgroundColor: 'rgba(255, 99, 132, 0.1)',
                            borderWidth: 3,
                            tension: 0.1,
                            fill: true
                        },
                        {
                            label: 'Temperature',
                            data: temperatures,
                            borderColor: '#FFCE56',
                            backgroundColor: 'rgba(255, 206, 86, 0.1)',
                            borderWidth: 3,
                            tension: 0.1,
                            fill: true
                        }
                    ]
                },
                options: {
                    responsive: true,
                    interaction: {
                        mode: 'index',
                        intersect: false,
                    },
                    scales: {
                        x: {
                            title: {
                                display: true,
                                text: 'Equipment'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Value'
                            }
                        }
                    },
                    plugins: {
                        title: {
                            display: true,
                            text: 'Parameter Trends (Sample)',
                            font: {
                                size: 16,
                                weight: 'bold'
                            }
                        }
                    }
                }
            });
        }

    }, [summary, data]);

    if (!summary) {
        return (
            <div style={{
                padding: '40px',
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: '10px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                margin: '30px 0'
            }}>
                <h3 style={{ color: '#666' }}>📊 No Chart Data Available</h3>
                <p>Upload a CSV file to visualize the data</p>
            </div>
        );
    }

    return (
        <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '15px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            margin: '30px 0'
        }}>
            <h3 style={{
                color: '#2c3e50',
                marginBottom: '25px',
                textAlign: 'center',
                fontSize: '1.8rem'
            }}>
                📈 Data Visualizations
            </h3>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
                gap: '30px',
                marginBottom: '30px'
            }}>
                <div className="chart-container">
                    <div style={{ height: '300px' }}>
                        <canvas ref={pieChartRef}></canvas>
                    </div>
                </div>

                <div className="chart-container">
                    <div style={{ height: '300px' }}>
                        <canvas ref={barChartRef}></canvas>
                    </div>
                </div>
            </div>

            {data && data.length > 0 && (
                <div className="chart-container" style={{ marginTop: '20px' }}>
                    <div style={{ height: '350px' }}>
                        <canvas ref={lineChartRef}></canvas>
                    </div>
                </div>
            )}

            <div style={{
                marginTop: '25px',
                padding: '15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                borderLeft: '4px solid #2196F3'
            }}>
                <p style={{ margin: 0, color: '#555' }}>
                    <strong>💡 Insights:</strong> These charts help visualize equipment distribution and parameter averages.
                    Hover over charts for detailed values.
                </p>
            </div>
        </div>
    );
};

export default Charts;