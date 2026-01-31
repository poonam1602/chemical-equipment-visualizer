import React, { useState } from 'react';
import './App.css';
import FileUpload from './components/FileUpload';
import DataTable from './components/DataTable';
import Charts from './components/Charts';
import Summary from './components/Summary';
import History from './components/History';

function App() {
    const [currentData, setCurrentData] = useState([]);
    const [currentSummary, setCurrentSummary] = useState(null);
    const [uploadId, setUploadId] = useState(null);

    const handleUploadSuccess = (responseData) => {
        setCurrentData(responseData.data || []);
        setCurrentSummary(responseData.summary);
        setUploadId(responseData.upload_id);
    };

    const handleSelectHistory = (upload) => {
        setCurrentSummary({
            total_count: upload.total_count,
            avg_flowrate: upload.avg_flowrate,
            avg_pressure: upload.avg_pressure,
            avg_temperature: upload.avg_temperature,
            type_distribution: upload.type_distribution
        });
        setCurrentData([]); // Clear table data when viewing history
        setUploadId(upload.id);
    };

    return (
        <div className="App">
            <header className="app-header">
                <h1>🧪 Chemical Equipment Parameter Visualizer</h1>
                <p>Upload CSV files to visualize and analyze chemical equipment data</p>
            </header>

            <div className="app-container">
                <div className="upload-section">
                    <h2>📤 Upload New Data</h2>
                    <p>Upload a CSV file with columns: Equipment Name, Type, Flowrate, Pressure, Temperature</p>
                    <FileUpload onUploadSuccess={handleUploadSuccess} />
                </div>

                {currentSummary && (
                    <>
                        <Summary summary={currentSummary} uploadId={uploadId} />
                        <Charts summary={currentSummary} data={currentData} />
                        {currentData.length > 0 && <DataTable data={currentData} />}
                    </>
                )}

                <div className="history-section">
                    <History onSelectHistory={handleSelectHistory} />
                </div>

                <footer className="app-footer">
                    <p>Chemical Equipment Visualizer • Hybrid Web + Desktop Application</p>
                    <p>React Frontend • Django Backend • PyQt5 Desktop</p>
                </footer>
            </div>
        </div>
    );
}

export default App;