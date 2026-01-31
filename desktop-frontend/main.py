import sys
import os
import pandas as pd
import numpy as np
from PyQt5.QtWidgets import *
from PyQt5.QtCore import Qt, QThread, pyqtSignal
from PyQt5.QtGui import QFont, QColor
import matplotlib.pyplot as plt
from matplotlib.backends.backend_qt5agg import FigureCanvasQTAgg as FigureCanvas
from matplotlib.figure import Figure


class CSVLoader(QThread):
    finished = pyqtSignal(pd.DataFrame)
    error = pyqtSignal(str)

    def __init__(self, file_path):
        super().__init__()
        self.file_path = file_path

    def run(self):
        try:
            df = pd.read_csv(self.file_path)
            self.finished.emit(df)
        except Exception as e:
            self.error.emit(str(e))


class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Chemical Equipment Visualizer")
        self.setGeometry(100, 100, 1200, 800)

        # Set style
        self.setStyleSheet("""
            QMainWindow {
                background-color: #f0f2f5;
            }
            QPushButton {
                background-color: #1890ff;
                color: white;
                border: none;
                padding: 10px 15px;
                font-size: 14px;
                border-radius: 4px;
                font-weight: bold;
            }
            QPushButton:hover {
                background-color: #40a9ff;
            }
            QPushButton:pressed {
                background-color: #096dd9;
            }
            QPushButton#demo {
                background-color: #52c41a;
            }
            QPushButton#demo:hover {
                background-color: #73d13d;
            }
            QPushButton#exit {
                background-color: #f5222d;
            }
            QPushButton#exit:hover {
                background-color: #ff4d4f;
            }
            QTableWidget {
                background-color: white;
                gridline-color: #d9d9d9;
                font-size: 12px;
            }
            QTableWidget::item {
                padding: 6px;
            }
            QHeaderView::section {
                background-color: #fafafa;
                padding: 8px;
                border: 1px solid #d9d9d9;
                font-weight: bold;
            }
            QTabWidget::pane {
                border: 1px solid #d9d9d9;
                background-color: white;
            }
            QTabBar::tab {
                background-color: #fafafa;
                padding: 10px 20px;
                margin-right: 2px;
                font-weight: bold;
            }
            QTabBar::tab:selected {
                background-color: white;
                color: #1890ff;
                border-bottom: 2px solid #1890ff;
            }
            QTextEdit {
                background-color: white;
                border: 1px solid #d9d9d9;
                font-family: 'Consolas', monospace;
                font-size: 12px;
            }
        """)

        # Central widget
        central_widget = QWidget()
        self.setCentralWidget(central_widget)
        main_layout = QVBoxLayout()
        main_layout.setContentsMargins(15, 15, 15, 15)
        main_layout.setSpacing(15)

        # Header
        header = QLabel("🧪 Chemical Equipment Data Analysis")
        header_font = QFont()
        header_font.setPointSize(22)
        header_font.setBold(True)
        header.setFont(header_font)
        header.setAlignment(Qt.AlignCenter)
        header.setStyleSheet("color: #1d39c4; padding: 10px; background-color: white; border-radius: 8px;")
        main_layout.addWidget(header)

        # Status bar
        self.status_label = QLabel("👈 Click 'Load CSV' to start")
        self.status_label.setStyleSheet("""
            QLabel {
                background-color: #e6f7ff;
                color: #0050b3;
                padding: 10px;
                border-radius: 4px;
                border-left: 4px solid #1890ff;
                font-weight: bold;
            }
        """)
        main_layout.addWidget(self.status_label)

        # Buttons toolbar
        toolbar = QWidget()
        toolbar_layout = QHBoxLayout()
        toolbar_layout.setSpacing(10)

        buttons = [
            ("📁 Load CSV", self.load_csv, None),
            ("📊 Demo Data", self.load_demo, "demo"),
            ("📈 View Charts", self.show_charts, None),
            ("📋 View Summary", self.show_summary, None),
            ("💾 Export Data", self.export_data, None),
            ("❌ Exit", self.close, "exit")
        ]

        for text, slot, style_id in buttons:
            btn = QPushButton(text)
            btn.clicked.connect(slot)
            if style_id:
                btn.setObjectName(style_id)
            btn.setMinimumHeight(40)
            toolbar_layout.addWidget(btn)

        toolbar.setLayout(toolbar_layout)
        main_layout.addWidget(toolbar)

        # Progress bar
        self.progress_bar = QProgressBar()
        self.progress_bar.setVisible(False)
        self.progress_bar.setStyleSheet("""
            QProgressBar {
                border: 1px solid #d9d9d9;
                border-radius: 4px;
                text-align: center;
                height: 20px;
            }
            QProgressBar::chunk {
                background-color: #1890ff;
                border-radius: 4px;
            }
        """)
        main_layout.addWidget(self.progress_bar)

        # Tab widget
        self.tabs = QTabWidget()

        # Table tab
        self.table_tab = QWidget()
        table_layout = QVBoxLayout()
        self.table_widget = QTableWidget()
        self.table_widget.setAlternatingRowColors(True)
        table_layout.addWidget(self.table_widget)
        self.table_tab.setLayout(table_layout)
        self.tabs.addTab(self.table_tab, "📋 Data Table")

        # Chart tab
        self.chart_tab = QWidget()
        self.chart_layout = QVBoxLayout()
        self.chart_tab.setLayout(self.chart_layout)
        self.tabs.addTab(self.chart_tab, "📈 Charts")

        # Summary tab
        self.summary_tab = QWidget()
        summary_layout = QVBoxLayout()
        self.summary_text = QTextEdit()
        self.summary_text.setReadOnly(True)
        summary_layout.addWidget(self.summary_text)
        self.summary_tab.setLayout(summary_layout)
        self.tabs.addTab(self.summary_tab, "📊 Summary")

        main_layout.addWidget(self.tabs)
        central_widget.setLayout(main_layout)

        # Data
        self.current_df = None
        self.file_path = None

        # Thread
        self.loader_thread = None

    def load_csv(self):
        file_path, _ = QFileDialog.getOpenFileName(
            self, "Select CSV File",
            "D:/SEM_8/chemical-equipment-visualizer/",
            "CSV Files (*.csv);;All Files (*.*)"
        )

        if file_path:
            self.file_path = file_path
            self.status_label.setText(f"📂 Loading: {os.path.basename(file_path)}...")
            self.progress_bar.setVisible(True)
            self.progress_bar.setRange(0, 0)  # Indeterminate

            # Load in thread
            self.loader_thread = CSVLoader(file_path)
            self.loader_thread.finished.connect(self.on_csv_loaded)
            self.loader_thread.error.connect(self.on_csv_error)
            self.loader_thread.start()

    def on_csv_loaded(self, df):
        self.current_df = df
        self.progress_bar.setVisible(False)

        # Display data
        self.display_table(df)
        self.display_summary(df)
        self.display_charts(df)

        # Update status
        file_name = os.path.basename(self.file_path) if self.file_path else "CSV"
        self.status_label.setText(f"✅ Loaded {len(df)} records from {file_name}")

        # Switch to table tab
        self.tabs.setCurrentWidget(self.table_tab)

        # Show success
        QMessageBox.information(
            self, "Success",
            f"Successfully loaded {len(df)} equipment records!"
        )

    def on_csv_error(self, error_msg):
        self.progress_bar.setVisible(False)
        QMessageBox.critical(
            self, "Error",
            f"Failed to load CSV:\n\n{error_msg}\n\n"
            "Please check if the file is a valid CSV format."
        )
        self.status_label.setText("❌ Failed to load CSV")

    def load_demo(self):
        # Create demo data matching your CSV format
        data = {
            'Equipment Name': [
                'Pump-1', 'Compressor-1', 'Valve-1', 'HeatExchanger-1',
                'Pump-2', 'Valve-2', 'Reactor-1', 'Pump-3',
                'Condenser-1', 'Compressor-2', 'HeatExchanger-2',
                'Valve-3', 'Pump-4', 'Reactor-2', 'Condenser-2'
            ],
            'Type': [
                'Pump', 'Compressor', 'Valve', 'HeatExchanger',
                'Pump', 'Valve', 'Reactor', 'Pump',
                'Condenser', 'Compressor', 'HeatExchanger',
                'Valve', 'Pump', 'Reactor', 'Condenser'
            ],
            'Flowrate': [120, 95, 60, 150, 132, 58, 140, 125, 160, 100, 155, 62, 130, 145, 165],
            'Pressure': [5.2, 8.4, 4.1, 6.2, 5.6, 4.0, 7.5, 5.3, 6.8, 8.0, 6.3, 4.2, 5.9, 7.2, 6.9],
            'Temperature': [110, 95, 105, 130, 118, 102, 140, 115, 125, 98, 132, 107, 119, 138, 128]
        }

        self.current_df = pd.DataFrame(data)
        self.display_table(self.current_df)
        self.display_summary(self.current_df)
        self.display_charts(self.current_df)

        self.status_label.setText("✅ Demo data loaded (15 records)")
        self.tabs.setCurrentWidget(self.table_tab)

        QMessageBox.information(self, "Demo Data", "15 demo records loaded successfully!")

    def display_table(self, df):
        self.table_widget.setRowCount(df.shape[0])
        self.table_widget.setColumnCount(df.shape[1])
        self.table_widget.setHorizontalHeaderLabels(df.columns.tolist())

        # Color mapping for equipment types
        type_colors = {
            'Reactor': '#ffcccc',
            'Pump': '#ccffcc',
            'Valve': '#ccccff',
            'Filter': '#ffffcc',
            'Mixer': '#ffccff',
            'HeatExchanger': '#ccffff',
            'Compressor': '#ccff99',
            'Separator': '#99ccff',
            'Cooler': '#ffcc99',
            'Heater': '#ff9999',
            'Condenser': '#d4f1f9'
        }

        # Get column names as list
        columns = df.columns.tolist()

        # Find type column
        type_col = None
        for col in columns:
            if 'type' in str(col).lower():
                type_col = col
                break

        # Find numeric columns for highlighting
        flowrate_col = None
        temp_col = None
        for col in columns:
            col_lower = str(col).lower()
            if 'flow' in col_lower or 'rate' in col_lower:
                flowrate_col = col
            elif 'temp' in col_lower:
                temp_col = col

        for i in range(df.shape[0]):  # For each row
            for j in range(df.shape[1]):  # For each column
                value = df.iloc[i, j]
                item_text = str(value) if not pd.isna(value) else ""
                item = QTableWidgetItem(item_text)

                # Apply color based on equipment type
                col_name = columns[j]
                if type_col and col_name == type_col and value in type_colors:
                    item.setBackground(QColor(type_colors[value]))

                # Highlight high/low values for numeric columns
                if flowrate_col and col_name == flowrate_col and isinstance(value, (int, float)):
                    if value > 150:
                        item.setForeground(QColor('#cf1322'))  # Red for high
                    elif value < 50:
                        item.setForeground(QColor('#389e0d'))  # Green for low

                if temp_col and col_name == temp_col and isinstance(value, (int, float)):
                    if value > 130:
                        item.setBackground(QColor('#fff1f0'))  # Light red for high temp

                self.table_widget.setItem(i, j, item)

        self.table_widget.resizeColumnsToContents()

    def display_summary(self, df):
        summary = "📊 EQUIPMENT DATA SUMMARY\n"
        summary += "=" * 50 + "\n\n"

        summary += f"📁 Total Records: {len(df):,}\n"
        summary += f"📂 File: {self.file_path or 'Demo Data'}\n\n"

        # Find columns
        def find_column(df, keywords):
            for keyword in keywords:
                for col in df.columns:
                    if keyword.lower() in str(col).lower():
                        return col
            return None

        equipment_col = find_column(df, ['equipment', 'equipment name', 'name'])
        type_col = find_column(df, ['type', 'equipment type'])
        flowrate_col = find_column(df, ['flowrate', 'flow rate', 'flow'])
        pressure_col = find_column(df, ['pressure', 'press'])
        temp_col = find_column(df, ['temperature', 'temp'])

        # Equipment Type Distribution
        if type_col:
            type_counts = df[type_col].value_counts()
            summary += "🏷️ EQUIPMENT TYPES:\n"
            for equip_type, count in type_counts.items():
                percentage = (count / len(df)) * 100
                summary += f"  • {equip_type}: {count} ({percentage:.1f}%)\n"
            summary += "\n"

        # Numeric columns statistics
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        if len(numeric_cols) > 0:
            summary += "📈 NUMERIC STATISTICS:\n"
            for col in numeric_cols:
                if col in df.columns:
                    summary += f"\n  {col}:\n"
                    summary += f"    Min: {df[col].min():.2f}\n"
                    summary += f"    Max: {df[col].max():.2f}\n"
                    summary += f"    Avg: {df[col].mean():.2f}\n"
                    summary += f"    Std: {df[col].std():.2f}\n"

        # Column information
        summary += "\n📋 COLUMN INFORMATION:\n"
        for col in df.columns:
            dtype = str(df[col].dtype)
            non_null = df[col].count()
            total = len(df)
            missing = total - non_null
            summary += f"  • {col} ({dtype}): {non_null}/{total} non-null"
            if missing > 0:
                summary += f", {missing} missing"
            summary += "\n"

        self.summary_text.setText(summary)

    def display_charts(self, df):
        # Clear previous charts
        for i in reversed(range(self.chart_layout.count())):
            widget = self.chart_layout.itemAt(i).widget()
            if widget:
                widget.deleteLater()

        if df.empty:
            # Show message if no data
            label = QLabel("No data available for charts. Load CSV or Demo Data first.")
            label.setAlignment(Qt.AlignCenter)
            label.setStyleSheet("font-size: 16px; color: #999; padding: 50px;")
            self.chart_layout.addWidget(label)
            return

        # Find column names
        def find_col(df, keywords):
            for keyword in keywords:
                for col in df.columns:
                    if keyword.lower() in str(col).lower():
                        return col
            return None

        equipment_col = find_col(df, ['equipment', 'equipment name', 'name'])
        type_col = find_col(df, ['type', 'equipment type'])
        flowrate_col = find_col(df, ['flowrate', 'flow rate', 'flow'])
        pressure_col = find_col(df, ['pressure', 'press'])
        temp_col = find_col(df, ['temperature', 'temp'])

        # Create figure
        fig = Figure(figsize=(10, 8))

        # Plot 1: Equipment Type Distribution (Bar chart)
        ax1 = fig.add_subplot(221)
        if type_col:
            type_counts = df[type_col].value_counts()
            colors = plt.cm.Set3(np.linspace(0, 1, len(type_counts)))
            bars = ax1.bar(type_counts.index, type_counts.values, color=colors)
            ax1.set_title('Equipment Type Distribution', fontweight='bold')
            ax1.set_xlabel('Equipment Type')
            ax1.set_ylabel('Count')
            ax1.tick_params(axis='x', rotation=45)

            # Add count labels on bars
            for bar, count in zip(bars, type_counts.values):
                height = bar.get_height()
                ax1.text(bar.get_x() + bar.get_width() / 2., height,
                         f'{count}', ha='center', va='bottom')

        # Plot 2: Flowrate Distribution (Histogram)
        if flowrate_col:
            ax2 = fig.add_subplot(222)
            ax2.hist(df[flowrate_col].dropna(), bins=10, edgecolor='black', alpha=0.7, color='skyblue')
            ax2.set_title('Flowrate Distribution', fontweight='bold')
            ax2.set_xlabel(flowrate_col)
            ax2.set_ylabel('Frequency')
            if len(df[flowrate_col].dropna()) > 0:
                mean_val = df[flowrate_col].mean()
                ax2.axvline(mean_val, color='red', linestyle='dashed', linewidth=2)
                ax2.text(mean_val * 1.05, ax2.get_ylim()[1] * 0.9,
                         f'Mean: {mean_val:.1f}', color='red')

        # Plot 3: Pressure vs Temperature (Scatter)
        if pressure_col and temp_col:
            ax3 = fig.add_subplot(223)

            if type_col:
                # Color by equipment type
                unique_types = df[type_col].unique()
                colors = plt.cm.tab10(np.linspace(0, 1, len(unique_types)))

                for i, equip_type in enumerate(unique_types):
                    mask = df[type_col] == equip_type
                    if mask.any():
                        ax3.scatter(df.loc[mask, pressure_col],
                                    df.loc[mask, temp_col],
                                    label=equip_type, alpha=0.7, s=50, color=colors[i])
                ax3.legend(bbox_to_anchor=(1.05, 1), loc='upper left')
            else:
                # No type column, use single color
                ax3.scatter(df[pressure_col], df[temp_col], alpha=0.7, s=50, color='blue')

            ax3.set_title('Pressure vs Temperature', fontweight='bold')
            ax3.set_xlabel(pressure_col)
            ax3.set_ylabel(temp_col)
            ax3.grid(True, alpha=0.3)

        # Plot 4: Average values by equipment type
        ax4 = fig.add_subplot(224)
        if type_col and flowrate_col:
            avg_by_type = df.groupby(type_col)[flowrate_col].mean().sort_values()
            if not avg_by_type.empty:
                bars = ax4.barh(range(len(avg_by_type)), avg_by_type.values, color='lightgreen')
                ax4.set_title('Average Flowrate by Equipment Type', fontweight='bold')
                ax4.set_xlabel('Average Flowrate')
                ax4.set_yticks(range(len(avg_by_type)))
                ax4.set_yticklabels(avg_by_type.index)

                # Add value labels
                for i, (bar, val) in enumerate(zip(bars, avg_by_type.values)):
                    ax4.text(val * 1.01, i, f'{val:.1f}', va='center')

        fig.tight_layout()

        # Embed in Qt
        canvas = FigureCanvas(fig)
        self.chart_layout.addWidget(canvas)

    def show_charts(self):
        if self.current_df is not None:
            self.tabs.setCurrentWidget(self.chart_tab)
        else:
            QMessageBox.warning(self, "No Data", "Please load data first!")

    def show_summary(self):
        if self.current_df is not None:
            self.tabs.setCurrentWidget(self.summary_tab)
        else:
            QMessageBox.warning(self, "No Data", "Please load data first!")

    def export_data(self):
        if self.current_df is None:
            QMessageBox.warning(self, "No Data", "Please load data first!")
            return

        file_path, _ = QFileDialog.getSaveFileName(
            self, "Export Data",
            "D:/SEM_8/chemical-equipment-visualizer/exported_data.csv",
            "CSV Files (*.csv);;Excel Files (*.xlsx)"
        )

        if file_path:
            try:
                if file_path.endswith('.xlsx'):
                    self.current_df.to_excel(file_path, index=False)
                else:
                    self.current_df.to_csv(file_path, index=False)

                QMessageBox.information(self, "Success", f"Data exported to:\n{file_path}")
                self.status_label.setText(f"💾 Exported to {os.path.basename(file_path)}")
            except Exception as e:
                QMessageBox.critical(self, "Error", f"Export failed:\n{str(e)}")


def main():
    app = QApplication(sys.argv)

    # Set application font
    font = QFont("Segoe UI", 10)
    app.setFont(font)

    window = MainWindow()
    window.show()

    sys.exit(app.exec_())


if __name__ == "__main__":
    main()