# Quick Start Guide

## Installation

1. **Install dependencies and build:**
   ```bash
   npm install
   npm run build
   ```

2. **Configure Claude Desktop:**

   Edit your Claude Desktop config file:
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

   Add this configuration (replace the path with your actual path):
   ```json
   {
     "mcpServers": {
       "stock-trading": {
         "command": "node",
         "args": [
           "/Users/ade/Documents/github/stock-mcp/build/index.js"
         ]
       }
     }
   }
   ```

3. **Restart Claude Desktop**

## Usage Examples

### Morning Routine - Daily Review
```
Good morning! Can you run my daily stock review?
```
This will analyze all default tech stocks (AAPL, MSFT, GOOGL, AMZN, META, NVDA, TSLA, AMD, NFLX, INTC) and provide:
- Strong Buy/Buy/Hold/Sell/Strong Sell signals
- Technical indicators (RSI, MACD, Moving Averages)
- Detailed analysis with reasoning

### Analyze a Specific Stock
```
What do the technical indicators say about NVIDIA (NVDA)?
```
or
```
Analyze Tesla stock for me
```

### Custom Stock List
```
Can you run a daily review of AAPL, TSLA, NVDA, and AMD?
```

### Compare Stocks
```
Compare Apple, Microsoft, and Google
```

### Quick Price Check
```
What's Amazon trading at right now?
```
or
```
Get me the current price of META
```

## What You'll Get

For each stock, the analysis includes:

**Current Data:**
- Current price and daily change
- Volume and market cap
- 52-week range

**Technical Indicators:**
- RSI (Relative Strength Index) - oversold/overbought levels
- MACD - momentum indicator
- Moving Averages (SMA 20, 50, 200)
- Bollinger Bands - volatility bands

**Trading Signal:**
- Overall recommendation (Strong Buy, Buy, Hold, Sell, Strong Sell)
- Detailed reasoning based on multiple indicators

## Understanding the Signals

### Strong Buy / Buy
Multiple indicators showing bullish signals:
- RSI < 30 (oversold)
- Price above moving averages
- Positive MACD momentum
- Near 52-week lows

### Hold
Mixed signals or neutral market conditions

### Sell / Strong Sell
Multiple indicators showing bearish signals:
- RSI > 70 (overbought)
- Price below moving averages
- Negative MACD momentum
- Near 52-week highs

## Pro Tips

1. **Best Time to Run**: During market hours (9:30 AM - 4:00 PM ET) or right after close for most accurate data

2. **Morning Routine**: Start your day with a daily review to see which stocks are showing buy signals

3. **Custom Watchlist**: Create your own watchlist by asking Claude to analyze specific stocks

4. **Comparison**: Use compare_stocks to see multiple stocks side-by-side

5. **Follow-up Questions**: Ask Claude to explain specific indicators or get more detail on particular signals

## Example Conversation Flow

```
You: Good morning! Run my daily stock review

Claude: [Runs daily_review tool with default stocks]
Here's your daily stock analysis for 10 stocks...

Summary:
- Strong Buy: 2 stocks (NVDA, AMD)
- Buy: 3 stocks (AAPL, MSFT, GOOGL)
- Hold: 4 stocks (...)
- Sell: 1 stock (...)

[Detailed analysis for each stock follows]

You: Tell me more about why NVDA is a strong buy

Claude: Based on the technical analysis:
- RSI is at 45, showing neutral momentum with room to grow
- Price is above all major moving averages (SMA 20, 50, 200)
- MACD shows positive momentum with the MACD line above the signal line
- Golden cross pattern indicates a bullish long-term trend
...
```

## Troubleshooting

**MCP Server not showing up:**
- Verify the path in your config is correct
- Make sure you ran `npm run build`
- Restart Claude Desktop completely

**"Insufficient data" errors:**
- Some stocks don't have enough historical data
- Try more established, high-volume stocks

**Rate limiting:**
- Yahoo Finance has usage limits
- Wait a few minutes between large batch analyses

## Next Steps

- Customize the DEFAULT_TECH_STOCKS list in `src/index.ts` to match your interests
- Rebuild with `npm run build` after changes
- Create your own morning routine by asking Claude to check your favorite stocks daily
