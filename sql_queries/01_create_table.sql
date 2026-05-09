-- ============================================
-- Stock Market Data Analysis - Table Creation
-- ============================================

-- Create the main stocks_data table
CREATE TABLE stocks_data (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    stock_symbol    VARCHAR(10)     NOT NULL,
    company_name    VARCHAR(100)    NOT NULL,
    sector          VARCHAR(50)     NOT NULL,
    open_price      DECIMAL(10,2)   NOT NULL,
    close_price     DECIMAL(10,2)   NOT NULL,
    high            DECIMAL(10,2)   NOT NULL,
    low             DECIMAL(10,2)   NOT NULL,
    volume          BIGINT          NOT NULL,
    market_cap      BIGINT          NOT NULL,
    trade_date      DATE            NOT NULL
);

-- Create index for faster queries
CREATE INDEX idx_sector ON stocks_data(sector);
CREATE INDEX idx_trade_date ON stocks_data(trade_date);
CREATE INDEX idx_stock_symbol ON stocks_data(stock_symbol);

-- Load data from CSV (MySQL syntax)
-- LOAD DATA INFILE '/path/to/stock_market_data.csv'
-- INTO TABLE stocks_data
-- FIELDS TERMINATED BY ','
-- ENCLOSED BY '"'
-- LINES TERMINATED BY '\n'
-- IGNORE 1 ROWS
-- (stock_symbol, company_name, sector, open_price, close_price, high, low, volume, market_cap, trade_date);
