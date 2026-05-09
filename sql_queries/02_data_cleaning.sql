-- ============================================
-- Data Cleaning & Validation Queries
-- ============================================

-- 1. Check for duplicate records
SELECT stock_symbol, trade_date, COUNT(*) AS duplicate_count
FROM stocks_data
GROUP BY stock_symbol, trade_date
HAVING COUNT(*) > 1;

-- 2. Remove duplicate records (keep the first occurrence)
DELETE s1 FROM stocks_data s1
INNER JOIN stocks_data s2
WHERE s1.id > s2.id
  AND s1.stock_symbol = s2.stock_symbol
  AND s1.trade_date = s2.trade_date;

-- 3. Check for NULL values
SELECT 
    SUM(CASE WHEN stock_symbol IS NULL THEN 1 ELSE 0 END) AS null_symbol,
    SUM(CASE WHEN company_name IS NULL THEN 1 ELSE 0 END) AS null_name,
    SUM(CASE WHEN sector IS NULL THEN 1 ELSE 0 END) AS null_sector,
    SUM(CASE WHEN open_price IS NULL THEN 1 ELSE 0 END) AS null_open,
    SUM(CASE WHEN close_price IS NULL THEN 1 ELSE 0 END) AS null_close,
    SUM(CASE WHEN volume IS NULL THEN 1 ELSE 0 END) AS null_volume
FROM stocks_data;

-- 4. Check for invalid prices (negative or zero)
SELECT * FROM stocks_data
WHERE open_price <= 0 OR close_price <= 0 OR high <= 0 OR low <= 0;

-- 5. Check price consistency (high should be >= open/close, low should be <= open/close)
SELECT * FROM stocks_data
WHERE high < open_price OR high < close_price
   OR low > open_price OR low > close_price;

-- 6. Check for negative volume
SELECT * FROM stocks_data
WHERE volume < 0;

-- 7. Verify date range
SELECT MIN(trade_date) AS earliest_date, MAX(trade_date) AS latest_date
FROM stocks_data;

-- 8. Count records per stock
SELECT stock_symbol, company_name, COUNT(*) AS record_count
FROM stocks_data
GROUP BY stock_symbol, company_name
ORDER BY record_count DESC;
