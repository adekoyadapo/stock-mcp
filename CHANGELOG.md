# Changelog

All notable changes to the Stock Trading MCP Server project.

## [1.0.2] - 2025-10-23

### Fixed
- **Critical:** Insufficient historical data issue resolved
  - Changed data fetch period from 3 months (90 days) to 1 year (365 days)
  - Now fetches ~250 trading days instead of ~63 trading days
  - Ensures sufficient data for all technical indicators, especially SMA 200
  - Error "Insufficient data for [SYMBOL]. Need at least 200 data points" is now resolved

### Changed
- `fetchHistoricalData()` function now fetches 365 calendar days by default
- Added logging to show number of data points fetched per symbol

### Verified
- Test shows 250 data points for AAPL ✅
- All default tech stocks can now be analyzed successfully ✅
- Daily review functionality working properly ✅

## [1.0.1] - 2025-10-23

### Fixed
- **Critical:** Yahoo Finance API integration issue resolved
  - Fixed incorrect import and usage of `yahoo-finance2` library
  - Changed from direct method calls to proper class instantiation
  - Added `suppressNotices` option to hide survey messages

### Added
- Better error handling with detailed error messages
- Console logging for debugging
- Test script (`test-api.js`) to verify API connectivity

### Changed
- Updated from `import yahooFinance from 'yahoo-finance2'` to proper class usage
- Improved error messages to show actual API errors

## [1.0.0] - 2025-10-23

### Added
- Initial MCP server implementation
- Four MCP tools: analyze_stock, daily_review, get_stock_quote, compare_stocks
- Technical indicators: RSI, MACD, SMA, EMA, Bollinger Bands
- Smart buy/sell signal generation
- Default tech stock list (10 major stocks)
- Comprehensive documentation

### Known Issues
- ❌ Yahoo Finance API not properly instantiated (fixed in 1.0.1)
- ❌ Insufficient historical data fetched (fixed in 1.0.2)

---

## Testing Verification

### v1.0.2 Test Results
```bash
$ node test-api.js
Testing Yahoo Finance API...

1. Testing quote for AAPL...
✅ Quote successful!
   Symbol: AAPL
   Price: 258.45

2. Testing historical data for AAPL (1 year)...
✅ Historical data successful!
   Data points: 250
   Has enough for SMA 200? ✅ Yes

3. Testing multiple symbols...
   ✅ MSFT: $520.54
   ✅ GOOGL: $251.69
   ✅ NVDA: $180.28

🎉 All tests passed!
```

## Migration Guide

### From 1.0.0 or 1.0.1 to 1.0.2

Simply rebuild and restart:
```bash
npm run build
# Restart Claude Desktop
```

No configuration changes needed. The fix is automatic.

## Breaking Changes

None. All versions maintain the same API and configuration structure.

## Future Roadmap

Potential features for future releases:
- [ ] Customizable data fetch periods
- [ ] Additional technical indicators (Stochastic, Fibonacci)
- [ ] News sentiment integration
- [ ] Portfolio tracking
- [ ] Earnings calendar
- [ ] Export functionality
- [ ] Historical performance analysis
- [ ] Backtesting capabilities
