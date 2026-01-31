import React, { useState } from 'react';

const DataTable = ({ data }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    if (!data || data.length === 0) {
        return (
            <div style={{
                padding: '40px',
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: '10px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}>
                <h3 style={{ color: '#666' }}>No data to display</h3>
                <p>Upload a CSV file to see the data table here</p>
            </div>
        );
    }

    const columns = Object.keys(data[0]);
    const totalPages = Math.ceil(data.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentData = data.slice(startIndex, endIndex);

    return (
        <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '15px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
            margin: '30px 0'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ color: '#2c3e50', margin: 0 }}>📋 Equipment Data Table</h3>
                <span style={{
                    backgroundColor: '#e8f4f8',
                    padding: '5px 15px',
                    borderRadius: '20px',
                    color: '#2196F3',
                    fontWeight: '600'
                }}>
                    Total Records: {data.length}
                </span>
            </div>

            <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid #e0e0e0' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#2c3e50', color: 'white' }}>
                            {columns.map((col, index) => (
                                <th key={index} style={{
                                    padding: '15px 12px',
                                    textAlign: 'left',
                                    fontWeight: '600',
                                    fontSize: '14px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}>
                                    {col}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {currentData.map((row, rowIndex) => (
                            <tr key={rowIndex} style={{
                                backgroundColor: rowIndex % 2 === 0 ? '#fff' : '#f8f9fa',
                                borderBottom: '1px solid #e0e0e0',
                                transition: 'background-color 0.2s'
                            }}>
                                {columns.map((col, colIndex) => (
                                    <td key={colIndex} style={{
                                        padding: '12px',
                                        fontSize: '14px',
                                        color: '#333'
                                    }}>
                                        {row[col]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: '25px',
                    gap: '10px'
                }}>
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: currentPage === 1 ? '#f0f0f0' : '#2196F3',
                            color: currentPage === 1 ? '#999' : 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                        }}
                    >
                        ← Previous
                    </button>

                    <span style={{
                        padding: '8px 16px',
                        backgroundColor: '#e8f4f8',
                        borderRadius: '5px',
                        fontWeight: '600',
                        color: '#2196F3'
                    }}>
                        Page {currentPage} of {totalPages}
                    </span>

                    <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: currentPage === totalPages ? '#f0f0f0' : '#2196F3',
                            color: currentPage === totalPages ? '#999' : 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                        }}
                    >
                        Next →
                    </button>
                </div>
            )}

            <div style={{
                marginTop: '15px',
                textAlign: 'center',
                color: '#666',
                fontSize: '14px'
            }}>
                Showing {startIndex + 1} to {Math.min(endIndex, data.length)} of {data.length} entries
            </div>
        </div>
    );
};

export default DataTable;