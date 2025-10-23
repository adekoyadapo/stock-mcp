# Troubleshooting Guide

## Issue Fixed: Yahoo Finance API Integration

### The Problem
The initial implementation had an incorrect way of importing and using the `yahoo-finance2` library. The error was:
```
yahooFinance.quote is not a function
```

### The Solution
The `yahoo-finance2` library exports a class that needs to be instantiated, not a ready-to-use object.

**Incorrect (old code):**
```typescript
import yahooFinance from 'yahoo-finance2';
const quote = await yahooFinance.quote('AAPL');  // ERROR: not a function
```

**Correct (fixed code):**
```typescript
import YahooFinanceClass from 'yahoo-finance2';
const yahooFinance = new YahooFinanceClass();
const quote = await yahooFinance.quote('AAPL');  // ✅ Works!
```

### Verification
You can verify the fix works by running:
```bash
npm run build
node test-api.js
```

You should see output like:
```
Testing Yahoo Finance API...

1. Testing quote for AAPL...
✅ Quote successful!
   Symbol: AAPL
   Price: 258.45
   ...

🎉 All tests passed!
```

## Common Issues

### 1. MCP Server Not Showing in Claude Desktop

**Symptoms:**
- Tools don't appear when you ask Claude about stocks
- No stock-trading server visible in Claude Desktop

**Solutions:**
1. Verify the build completed:
   ```bash
   ls -la build/index.js
   ```

2. Check Claude Desktop config:
   ```bash
   cat ~/Library/Application\ Support/Claude/claude_desktop_config.json
   ```

3. Ensure the path in config is absolute and correct:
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

4. Restart Claude Desktop completely (quit and reopen)

### 2. "No historical data available"

**Symptoms:**
- Error when analyzing stocks
- Message: "Insufficient data for [SYMBOL]"

**Causes:**
- Stock ticker is invalid or delisted
- Stock is too new (less than 200 trading days)
- Yahoo Finance doesn't have data for that symbol

**Solutions:**
- Verify the ticker symbol is correct
- Try a more established stock (AAPL, MSFT, etc.)
- Check if the stock trades on major exchanges

### 3. Rate Limiting

**Symptoms:**
- Errors after analyzing many stocks
- "Too many requests" errors

**Solutions:**
- Wait 1-2 minutes before trying again
- Analyze fewer stocks at once
- Use the daily_review with default stocks instead of custom large lists

### 4. Cookies/Authentication Issues

**Symptoms:**
- Errors about cookies or authentication

**Solutions:**
- The library stores cookies in `~/.yf2-cookies.json`
- If issues persist, try deleting this file:
  ```bash
  rm ~/.yf2-cookies.json
  ```
- Run the test again to regenerate

### 5. Build Errors

**Symptoms:**
- TypeScript compilation errors
- `npm run build` fails

**Solutions:**
1. Clean and reinstall:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   npm run build
   ```

2. Verify Node.js version (should be 18+):
   ```bash
   node --version
   ```

3. Check for syntax errors in src/index.ts

## Testing the Server

### Quick Test
```bash
# Build the project
npm run build

# Test the API directly
node test-api.js
```

### Test in Claude Desktop

After configuring and restarting Claude Desktop, try these phrases:

1. **Simple quote:**
   ```
   What's Apple's current stock price?
   ```

2. **Full analysis:**
   ```
   Analyze NVDA stock
   ```

3. **Daily review:**
   ```
   Run my daily stock review
   ```

4. **Custom comparison:**
   ```
   Compare AAPL, MSFT, and GOOGL
   ```

## Checking Logs

### MCP Server Logs
Claude Desktop logs can help diagnose issues:

**macOS:**
```bash
tail -f ~/Library/Logs/Claude/mcp*.log
```

Look for lines containing "stock-trading" or error messages.

### Console Errors
The MCP server writes errors to stderr, which should appear in Claude Desktop logs.

## Getting Help

If you're still experiencing issues:

1. Check the logs (see above)
2. Verify all prerequisites:
   - Node.js 18+ installed
   - `npm run build` completes successfully
   - Config file has correct absolute path
   - Claude Desktop restarted after config change

3. Test the API directly:
   ```bash
   node test-api.js
   ```

4. Create a minimal test case and check the yahoo-finance2 GitHub issues:
   https://github.com/gadicc/yahoo-finance2/issues

## Version Information

This was built and tested with:
- Node.js: v20+
- yahoo-finance2: 3.10.0
- @modelcontextprotocol/sdk: 1.20.1
- TypeScript: Latest

## Changelog

### v1.0.1 (Fixed)
- ✅ Fixed Yahoo Finance API integration
- ✅ Proper class instantiation
- ✅ Added suppressNotices option
- ✅ Better error handling
- ✅ Added test script

### v1.0.0 (Initial)
- ❌ Incorrect Yahoo Finance usage
- Basic MCP server structure
