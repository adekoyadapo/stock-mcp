# Stock Trading MCP Server - Project Summary

## What We Built

A complete Model Context Protocol (MCP) server that integrates with Claude Desktop to provide intelligent stock trading analysis with technical indicators.

## Key Features

1. **4 MCP Tools:**
   - `analyze_stock` - Deep analysis of a single stock
   - `daily_review` - Batch analysis of multiple stocks
   - `get_stock_quote` - Quick price check
   - `compare_stocks` - Side-by-side comparison

2. **Technical Indicators:**
   - RSI (14-period)
   - MACD (12, 26, 9)
   - Moving Averages (SMA 20, 50, 200 & EMA 12, 26)
   - Bollinger Bands (20-period, 2 std dev)
   - 52-week high/low analysis

3. **Smart Buy/Sell Signals:**
   - Automated scoring system
   - Multiple indicator confirmation
   - 5-level signal system (Strong Buy → Strong Sell)
   - Detailed reasoning for each signal

4. **Default Tech Stocks:**
   AAPL, MSFT, GOOGL, AMZN, META, NVDA, TSLA, AMD, NFLX, INTC

## Project Structure

```
stock-mcp/
├── src/
│   └── index.ts           # Main MCP server implementation
├── build/                 # Compiled JavaScript
│   ├── index.js
│   └── index.d.ts
├── package.json
├── tsconfig.json
├── README.md             # Full documentation
├── QUICKSTART.md         # Quick setup guide
├── LICENSE               # MIT License
└── example-claude-config.json
```

## Technologies Used

- **MCP SDK**: @modelcontextprotocol/sdk v1.20.1
- **Stock Data**: yahoo-finance2 v3.10.0 (free, no API key needed)
- **Technical Indicators**: technicalindicators v3.1.0
- **TypeScript**: Full type safety with ES2022 target
- **Node.js**: ES Modules with Node16 module resolution

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the project:
   ```bash
   npm run build
   ```

3. Add to Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json`):
   ```json
   {
     "mcpServers": {
       "stock-trading": {
         "command": "node",
         "args": ["/FULL/PATH/TO/stock-mcp/build/index.js"]
       }
     }
   }
   ```

4. Restart Claude Desktop

## Usage Examples

### Daily Morning Routine
```
Good morning! Run my daily stock review
```

### Specific Analysis
```
What do the technical indicators say about Tesla?
```

### Custom Watchlist
```
Analyze NVDA, AMD, and INTC for me
```

### Quick Check
```
What's Apple trading at?
```

## Signal Interpretation

The analysis combines multiple indicators to generate buy/sell signals:

- **Strong Buy (Score: +4 or higher)**
  - RSI < 30 (oversold)
  - Price above all moving averages
  - Positive MACD crossover
  - Golden cross pattern
  - Near 52-week lows

- **Buy (Score: +2 to +3)**
  - Some bullish indicators
  - Moderate positive momentum

- **Hold (Score: -1 to +1)**
  - Mixed or neutral signals

- **Sell (Score: -2 to -3)**
  - Some bearish indicators
  - Moderate negative momentum

- **Strong Sell (Score: -4 or lower)**
  - RSI > 70 (overbought)
  - Price below all moving averages
  - Negative MACD crossover
  - Death cross pattern
  - Near 52-week highs

## Why This Is Useful

1. **Automated Analysis**: No need to manually check multiple indicators
2. **Comprehensive**: Combines 6+ technical indicators
3. **Context-Aware**: Claude can explain the analysis in plain English
4. **Customizable**: Easy to add new stocks or modify indicators
5. **Free Data**: Uses Yahoo Finance (no API key required)
6. **Daily Routine**: Perfect for morning market reviews

## Limitations & Disclaimers

- Requires 200 days of historical data (won't work for very new stocks)
- Data is delayed by a few minutes (not real-time tick data)
- **NOT FINANCIAL ADVICE** - for informational purposes only
- Always do your own research and consult a financial advisor
- Past performance doesn't guarantee future results

## Future Enhancements

Potential additions:
- News sentiment analysis
- Earnings date tracking
- Dividend information
- Portfolio tracking
- Backtesting capabilities
- Additional indicators (Stochastic, Fibonacci, etc.)
- Alerts for specific conditions
- Export to CSV/Excel

## Support

For issues or questions:
- Check README.md for detailed documentation
- Review QUICKSTART.md for setup help
- Verify Claude Desktop logs if MCP server doesn't appear

## License

MIT License - Feel free to modify and use as needed.

---

**Enjoy your daily stock analysis with Claude!**
