# 📊 Stock Market Data Analysis Dashboard

A comprehensive financial analytics dashboard built using **Excel**, **SQL**, and an **Interactive Web Dashboard** to analyze stock market performance across multiple sectors.

![Dashboard Preview](screenshots/overview.png)

## 🎯 Project Objective

Convert raw stock market data into actionable visual insights that help track performance, compare sectors, identify top gainers/losers, and analyze trends.

## 🛠️ Tools & Technologies

| Tool | Purpose |
|------|---------|
| **Excel** | Data cleaning & validation |
| **SQL** | Data querying & analysis |
| **HTML/CSS/JS** | Interactive dashboard |
| **Chart.js** | Data visualization |
| **Power BI** | Enterprise dashboard (optional) |

## 📁 Project Structure

```
Stock-Market-Dashboard/
├── datasets/
│   └── stock_market_data.csv       # 120 records, 10 stocks, 5 sectors
├── sql_queries/
│   ├── 01_create_table.sql         # Table schema & indexes
│   ├── 02_data_cleaning.sql        # Validation queries
│   └── 03_analysis_queries.sql     # Analysis (gainers, sectors, trends)
├── excel_cleaning/
│   └── cleaning_steps.md           # Step-by-step Excel cleaning guide
├── dashboard/
│   ├── index.html                  # Dashboard UI
│   ├── styles.css                  # Dark theme design system
│   └── app.js                      # Charts, KPIs, filtering logic
├── screenshots/                    # Dashboard screenshots
└── README.md
```

## 📈 Dataset

- **10 Companies**: AAPL, MSFT, GOOGL, JPM, BAC, JNJ, PFE, XOM, CVX, HUL, ITC
- **5 Sectors**: Technology, Banking, Pharma, Energy, FMCG
- **Period**: January 2024 – May 2024
- **120 Records** with: Open, Close, High, Low, Volume, Market Cap

## 🔍 Key Features

### 1. Market Overview
- KPI cards: Total Stocks, Avg Return, Top Gainer/Loser, Total Volume
- Top Gainers vs Losers bar chart
- Volume distribution doughnut chart
- Performance leaderboard table

### 2. Sector Analysis
- Sector average returns (horizontal bar)
- Sector volume share (doughnut)
- Monthly sector performance trends (line chart)
- Individual sector summary cards

### 3. Stock Trends
- Monthly price movement (Open, Close, High, Low)
- Volume trend with gain/loss coloring
- Volatility analysis across stocks

### 4. All Stocks Data
- Full searchable data table
- Color-coded returns (green/red)
- Interactive sector & month filters

## 🚀 How to Run

### Web Dashboard
```bash
# Option 1: Using npx serve
npx serve . -l 3000
# Then open: http://localhost:3000/dashboard/

# Option 2: Using Python
python -m http.server 3000
# Then open: http://localhost:3000/dashboard/

# Option 3: VS Code Live Server
# Right-click dashboard/index.html → Open with Live Server
```

### SQL Queries
1. Import `datasets/stock_market_data.csv` into your SQL database
2. Run `sql_queries/01_create_table.sql` to create the schema
3. Run `sql_queries/02_data_cleaning.sql` to validate data
4. Run `sql_queries/03_analysis_queries.sql` for analysis

### Excel Cleaning
Follow the steps in `excel_cleaning/cleaning_steps.md`

## 📊 Sample SQL Queries

```sql
-- Top 10 Performing Stocks
SELECT company_name,
  ROUND(((close_price-open_price)/open_price)*100, 2) AS return_percent
FROM stocks_data
ORDER BY return_percent DESC
LIMIT 10;

-- Sector Average Return
SELECT sector,
  AVG(((close_price-open_price)/open_price)*100) AS avg_return
FROM stocks_data
GROUP BY sector;
```

## 📝 Resume Description

> **Stock Market Data Analysis Dashboard** — Built a financial analytics dashboard using Excel, SQL, and interactive web technologies. Cleaned and validated stock market datasets across 10 companies and 5 sectors. Analyzed sector-wise performance, daily returns, and volume trends. Developed an interactive dark-themed dashboard with Chart.js visualizations, KPI cards, and filterable data tables.

## 👤 Author

Hitesh — Data Analytics Portfolio Project
