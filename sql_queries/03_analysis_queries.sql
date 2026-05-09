-- ============================================
-- Stock Market Analysis Queries
-- ============================================

-- ==========================================
-- 1. TOP GAINERS & LOSERS
-- ==========================================

-- Top 10 Performing Stocks (by daily return %)
SELECT 
    company_name,
    stock_symbol,
    sector,
    trade_date,
    open_price,
    close_price,
    ROUND(((close_price - open_price) / open_price) * 100, 2) AS return_percent
FROM stocks_data
ORDER BY return_percent DESC
LIMIT 10;

-- Top 10 Worst Performing Stocks (Losers)
SELECT 
    company_name,
    stock_symbol,
    sector,
    trade_date,
    open_price,
    close_price,
    ROUND(((close_price - open_price) / open_price) * 100, 2) AS return_percent
FROM stocks_data
ORDER BY return_percent ASC
LIMIT 10;

-- Average Return by Stock
SELECT 
    stock_symbol,
    company_name,
    ROUND(AVG(((close_price - open_price) / open_price) * 100), 2) AS avg_return_percent,
    COUNT(*) AS trading_days
FROM stocks_data
GROUP BY stock_symbol, company_name
ORDER BY avg_return_percent DESC;


-- ==========================================
-- 2. SECTOR ANALYSIS
-- ==========================================

-- Sector Average Return
SELECT 
    sector,
    ROUND(AVG(((close_price - open_price) / open_price) * 100), 2) AS avg_return,
    COUNT(DISTINCT stock_symbol) AS num_stocks,
    SUM(volume) AS total_volume,
    ROUND(AVG(market_cap / 1000000000), 2) AS avg_market_cap_billion
FROM stocks_data
GROUP BY sector
ORDER BY avg_return DESC;

-- Sector Performance by Month
SELECT 
    sector,
    DATE_FORMAT(trade_date, '%Y-%m') AS trade_month,
    ROUND(AVG(((close_price - open_price) / open_price) * 100), 2) AS avg_monthly_return,
    SUM(volume) AS monthly_volume
FROM stocks_data
GROUP BY sector, DATE_FORMAT(trade_date, '%Y-%m')
ORDER BY sector, trade_month;

-- Best Sector Each Month
SELECT trade_month, sector, avg_return FROM (
    SELECT 
        DATE_FORMAT(trade_date, '%Y-%m') AS trade_month,
        sector,
        ROUND(AVG(((close_price - open_price) / open_price) * 100), 2) AS avg_return,
        ROW_NUMBER() OVER (PARTITION BY DATE_FORMAT(trade_date, '%Y-%m') ORDER BY AVG(((close_price - open_price) / open_price) * 100) DESC) AS rn
    FROM stocks_data
    GROUP BY DATE_FORMAT(trade_date, '%Y-%m'), sector
) ranked
WHERE rn = 1;


-- ==========================================
-- 3. MONTHLY TREND ANALYSIS
-- ==========================================

-- Monthly Price Summary per Stock
SELECT 
    stock_symbol,
    company_name,
    DATE_FORMAT(trade_date, '%Y-%m') AS trade_month,
    ROUND(AVG(open_price), 2) AS avg_open,
    ROUND(AVG(close_price), 2) AS avg_close,
    MAX(high) AS monthly_high,
    MIN(low) AS monthly_low,
    SUM(volume) AS monthly_volume,
    ROUND(AVG(((close_price - open_price) / open_price) * 100), 2) AS avg_daily_return
FROM stocks_data
GROUP BY stock_symbol, company_name, DATE_FORMAT(trade_date, '%Y-%m')
ORDER BY stock_symbol, trade_month;

-- Overall Market Monthly Trend
SELECT 
    DATE_FORMAT(trade_date, '%Y-%m') AS trade_month,
    ROUND(AVG(((close_price - open_price) / open_price) * 100), 2) AS market_avg_return,
    SUM(volume) AS total_volume,
    COUNT(*) AS total_trades
FROM stocks_data
GROUP BY DATE_FORMAT(trade_date, '%Y-%m')
ORDER BY trade_month;


-- ==========================================
-- 4. MARKET OVERVIEW KPIs
-- ==========================================

-- Summary Statistics
SELECT 
    COUNT(DISTINCT stock_symbol) AS total_stocks,
    COUNT(DISTINCT sector) AS total_sectors,
    COUNT(*) AS total_records,
    ROUND(AVG(((close_price - open_price) / open_price) * 100), 2) AS overall_avg_return,
    SUM(volume) AS total_trading_volume,
    MIN(trade_date) AS date_from,
    MAX(trade_date) AS date_to
FROM stocks_data;

-- Volatility Analysis (using price range)
SELECT 
    stock_symbol,
    company_name,
    ROUND(AVG(high - low), 2) AS avg_daily_range,
    ROUND(AVG(((high - low) / open_price) * 100), 2) AS avg_volatility_pct,
    MAX(high - low) AS max_daily_range
FROM stocks_data
GROUP BY stock_symbol, company_name
ORDER BY avg_volatility_pct DESC;

-- Volume Leaders
SELECT 
    stock_symbol,
    company_name,
    sector,
    SUM(volume) AS total_volume,
    ROUND(AVG(volume), 0) AS avg_daily_volume
FROM stocks_data
GROUP BY stock_symbol, company_name, sector
ORDER BY total_volume DESC;


-- ==========================================
-- 5. MOVING AVERAGES
-- ==========================================

-- 3-Day Moving Average (Close Price)
SELECT 
    stock_symbol,
    trade_date,
    close_price,
    ROUND(AVG(close_price) OVER (
        PARTITION BY stock_symbol 
        ORDER BY trade_date 
        ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ), 2) AS moving_avg_3day
FROM stocks_data
ORDER BY stock_symbol, trade_date;

-- 5-Day Moving Average (Close Price)
SELECT 
    stock_symbol,
    trade_date,
    close_price,
    ROUND(AVG(close_price) OVER (
        PARTITION BY stock_symbol 
        ORDER BY trade_date 
        ROWS BETWEEN 4 PRECEDING AND CURRENT ROW
    ), 2) AS moving_avg_5day
FROM stocks_data
ORDER BY stock_symbol, trade_date;
