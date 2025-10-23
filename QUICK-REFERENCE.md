# Stock MCP Server - Quick Reference

## ⚡ Quick Start

```bash
# 1. Ensure it's built
npm run build

# 2. Test it works
node test-api.js

# 3. Restart Claude Desktop

# 4. Try it!
# In Claude Desktop: "Run my daily stock review"
```

## 🎯 Example Queries for Claude

### Daily Review
```
Run my daily stock review
```
```
Give me the morning stock analysis
```

### Single Stock Analysis
```
Analyze Tesla stock
```
```
What do the technical indicators say about NVDA?
```
```
Should I buy Apple stock right now?
```

### Quick Price Check
```
What's Amazon trading at?
```
```
Current price of META?
```

### Compare Stocks
```
Compare AAPL, MSFT, and GOOGL
```
```
Show me NVDA vs AMD
```

### Custom Stock Lists
```
Run a daily review of TSLA, NVDA, AMD, and INTC
```

## 📋 Technical Indicators Reference

| Indicator | What It Means | Buy Signal | Sell Signal |
|-----------|---------------|------------|-------------|
| **RSI** | Overbought/Oversold | < 30 (oversold) | > 70 (overbought) |
| **MACD** | Momentum | Positive crossover | Negative crossover |
| **SMA 50/200** | Trend | Price above | Price below |
| **Golden Cross** | Long-term bullish | SMA 50 > SMA 200 | - |
| **Death Cross** | Long-term bearish | - | SMA 50 < SMA 200 |
| **Bollinger Bands** | Volatility extremes | Price < Lower Band | Price > Upper Band |

## 🎨 Signal Meanings

| Signal | Meaning | What to Do |
|--------|---------|------------|
| **STRONG_BUY** | Multiple bullish indicators | Consider buying (do your research) |
| **BUY** | Moderately bullish | Potential opportunity |
| **HOLD** | Neutral/mixed signals | Wait and see |
| **SELL** | Moderately bearish | Consider reducing position |
| **STRONG_SELL** | Multiple bearish indicators | Consider selling (do your research) |

## 🛠️ Default Tech Stocks

- AAPL (Apple)
- MSFT (Microsoft)
- GOOGL (Google)
- AMZN (Amazon)
- META (Meta/Facebook)
- NVDA (NVIDIA)
- TSLA (Tesla)
- AMD (AMD)
- NFLX (Netflix)
- INTC (Intel)

## 🔧 Troubleshooting Commands

```bash
# Test API
node test-api.js

# Rebuild
npm run build

# Check config path
./configure-claude.sh

# Clean rebuild
rm -rf build node_modules
npm install
npm run build
```

## 📁 Config Location

**macOS:**
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Windows:**
```
%APPDATA%\Claude\claude_desktop_config.json
```

## 🚀 MCP Tools

| Tool | Purpose | Parameters |
|------|---------|------------|
| `analyze_stock` | Full analysis | `symbol` (e.g., "AAPL") |
| `daily_review` | Batch analysis | `symbols` (optional array) |
| `get_stock_quote` | Quick price | `symbol` |
| `compare_stocks` | Side-by-side | `symbols` (array) |

## 📊 Understanding the Analysis

Each stock analysis includes:

1. **Current Data**
   - Price, change, volume
   - Market cap
   - 52-week range

2. **Technical Indicators**
   - RSI, MACD, Moving Averages
   - Bollinger Bands
   - Trend analysis

3. **Signal with Reasoning**
   - Overall recommendation
   - Specific reasons based on indicators
   - Context and explanations

## ⚠️ Important Reminders

- **Not Financial Advice** - Always do your own research
- **Delayed Data** - A few minutes behind real-time
- **Requires History** - Won't work for very new stocks
- **Rate Limits** - Don't analyze 100 stocks at once
- **Market Hours** - Best during 9:30 AM - 4:00 PM ET

## 💡 Pro Tips

1. **Morning Routine**: Ask for daily review right after market open
2. **Deep Dive**: Follow up with questions about specific indicators
3. **Watchlist**: Create your own list of stocks to monitor
4. **Context**: Ask Claude to explain indicators you don't understand
5. **Trends**: Ask Claude to compare today vs. previous analyses

## 📚 Documentation

- **README.md** - Full documentation
- **QUICKSTART.md** - Detailed setup guide
- **TROUBLESHOOTING.md** - Common issues and solutions
- **STATUS.md** - Current status and what's been fixed
- **SUMMARY.md** - Project overview

## 🆘 Need Help?

1. Check **TROUBLESHOOTING.md**
2. Run **test-api.js**
3. Verify **Claude Desktop config**
4. Check **Claude logs** at `~/Library/Logs/Claude/`

---

**Ready to trade smarter? Restart Claude Desktop and ask about your stocks!**
