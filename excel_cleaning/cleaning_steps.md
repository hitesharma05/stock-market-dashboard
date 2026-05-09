# Excel Data Cleaning Steps
## Stock Market Data Analysis

### Step 1: Import Raw Data
1. Open Excel → Data → From Text/CSV
2. Select `datasets/stock_market_data.csv`
3. Check delimiter is set to "Comma"
4. Click "Load"

### Step 2: Remove Duplicates
1. Select entire data range (Ctrl+A)
2. Go to Data → Remove Duplicates
3. Check columns: stock_symbol + trade_date
4. Click OK — note how many duplicates removed

### Step 3: Handle Missing Values
1. Select all data → Ctrl+G → Special → Blanks
2. For numeric columns: Fill with column average
   - Formula: `=AVERAGE(E:E)` for open_price column
3. For text columns: Fill with "Unknown"
4. Verify: Use `=COUNTBLANK(A:A)` for each column

### Step 4: Validate Data Types
1. Open_price, Close_price, High, Low → Format as Number (2 decimals)
2. Volume, Market_cap → Format as Number (0 decimals)
3. Trade_date → Format as Date (YYYY-MM-DD)
4. Stock_symbol, Company_name, Sector → Format as Text

### Step 5: Create Calculated Columns
Add these columns after the raw data:

| Column | Formula | Description |
|--------|---------|-------------|
| K: Daily Return % | `=ROUND(((E2-D2)/D2)*100,2)` | Daily percentage return |
| L: Price Range | `=F2-G2` | High minus Low |
| M: Volatility % | `=ROUND(((F2-G2)/D2)*100,2)` | Range as % of open |
| N: Trade Month | `=TEXT(J2,"YYYY-MM")` | Month grouping |
| O: Gain/Loss | `=IF(E2>D2,"Gain","Loss")` | Simple classification |

### Step 6: Create Pivot Tables
1. **Sector Summary**: Rows=Sector, Values=AVG of Daily Return %, SUM of Volume
2. **Monthly Trend**: Rows=Trade Month, Columns=Stock Symbol, Values=AVG of Close Price
3. **Top Performers**: Sort by Daily Return % descending

### Step 7: Data Validation Rules
1. Select Open_price column → Data → Validation → Decimal > 0
2. Select Volume column → Data → Validation → Whole Number > 0
3. Select Trade_date → Data → Validation → Date between 2024-01-01 and 2024-12-31

### Step 8: Conditional Formatting
1. Daily Return % column:
   - Green for positive values (Gain)
   - Red for negative values (Loss)
2. Volume column:
   - Data bars to show relative volume

### Step 9: Save Cleaned Data
1. Save as `.xlsx` for Excel use
2. Export as `.csv` for SQL import
