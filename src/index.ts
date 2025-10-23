#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import YahooFinanceClass from 'yahoo-finance2';
import * as indicators from 'technicalindicators';

// Initialize Yahoo Finance client (suppress survey notice)
const yahooFinance = new YahooFinanceClass({ suppressNotices: ['yahooSurvey'] });

// Default tech stocks to monitor
const DEFAULT_TECH_STOCKS = [
  'AAPL',  // Apple
  'MSFT',  // Microsoft
  'GOOGL', // Google
  'AMZN',  // Amazon
  'META',  // Meta
  'NVDA',  // NVIDIA
  'TSLA',  // Tesla
  'AMD',   // AMD
  'NFLX',  // Netflix
  'INTC',  // Intel
];

interface StockData {
  symbol: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
}

interface TechnicalIndicators {
  rsi: number;
  macd: {
    macd: number;
    signal: number;
    histogram: number;
  };
  sma20: number;
  sma50: number;
  sma200: number;
  ema12: number;
  ema26: number;
  bollingerBands: {
    upper: number;
    middle: number;
    lower: number;
  };
}

interface StockAnalysis {
  symbol: string;
  stockData: StockData;
  technicalIndicators: TechnicalIndicators;
  signals: {
    overall: 'BUY' | 'SELL' | 'HOLD' | 'STRONG_BUY' | 'STRONG_SELL';
    reasons: string[];
  };
}

// Fetch historical data for a stock
async function fetchHistoricalData(symbol: string, period: string = '1y'): Promise<any[]> {
  try {
    // Fetch 1 year of data to ensure we have at least 200 trading days
    // (200 trading days ≈ 280 calendar days considering weekends/holidays)
    const queryOptions = {
      period1: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
      interval: '1d' as const,
    };
    const result = await yahooFinance.chart(symbol, queryOptions);

    if (!result || !result.quotes || result.quotes.length === 0) {
      throw new Error(`No historical data available for ${symbol}`);
    }

    console.error(`Fetched ${result.quotes.length} data points for ${symbol}`);

    return result.quotes;
  } catch (error: any) {
    console.error(`Error fetching historical data for ${symbol}:`, error);
    throw new Error(`Failed to fetch historical data for ${symbol}: ${error.message || error}`);
  }
}

// Get current stock quote
async function getStockQuote(symbol: string): Promise<StockData> {
  try {
    const quote: any = await yahooFinance.quote(symbol);

    if (!quote) {
      throw new Error(`No quote data available for ${symbol}`);
    }

    return {
      symbol: quote.symbol || symbol,
      currentPrice: quote.regularMarketPrice || quote.price || 0,
      change: quote.regularMarketChange || 0,
      changePercent: quote.regularMarketChangePercent || 0,
      volume: quote.regularMarketVolume || quote.volume || 0,
      marketCap: quote.marketCap || 0,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh || 0,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow || 0,
    };
  } catch (error: any) {
    console.error(`Error fetching quote for ${symbol}:`, error);
    throw new Error(`Failed to fetch quote for ${symbol}: ${error.message || error}`);
  }
}

// Calculate technical indicators
async function calculateIndicators(symbol: string): Promise<TechnicalIndicators> {
  const historicalData = await fetchHistoricalData(symbol);

  const closePrices = historicalData.map(d => d.close).filter(p => p !== null);
  const highPrices = historicalData.map(d => d.high).filter(p => p !== null);
  const lowPrices = historicalData.map(d => d.low).filter(p => p !== null);

  if (closePrices.length < 200) {
    throw new Error(`Insufficient data for ${symbol}. Need at least 200 data points.`);
  }

  // RSI (14-period)
  const rsiInput = {
    values: closePrices,
    period: 14,
  };
  const rsiResults = indicators.RSI.calculate(rsiInput);
  const rsi = rsiResults[rsiResults.length - 1] || 50;

  // MACD
  const macdInput = {
    values: closePrices,
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9,
    SimpleMAOscillator: false,
    SimpleMASignal: false,
  };
  const macdResults = indicators.MACD.calculate(macdInput);
  const latestMacd = macdResults[macdResults.length - 1] || { MACD: 0, signal: 0, histogram: 0 };

  // Simple Moving Averages
  const sma20Results = indicators.SMA.calculate({ period: 20, values: closePrices });
  const sma50Results = indicators.SMA.calculate({ period: 50, values: closePrices });
  const sma200Results = indicators.SMA.calculate({ period: 200, values: closePrices });

  // Exponential Moving Averages
  const ema12Results = indicators.EMA.calculate({ period: 12, values: closePrices });
  const ema26Results = indicators.EMA.calculate({ period: 26, values: closePrices });

  // Bollinger Bands
  const bbInput = {
    period: 20,
    values: closePrices,
    stdDev: 2,
  };
  const bbResults = indicators.BollingerBands.calculate(bbInput);
  const latestBB = bbResults[bbResults.length - 1] || { upper: 0, middle: 0, lower: 0 };

  return {
    rsi,
    macd: {
      macd: latestMacd.MACD ?? 0,
      signal: latestMacd.signal ?? 0,
      histogram: latestMacd.histogram ?? 0,
    },
    sma20: sma20Results[sma20Results.length - 1] || 0,
    sma50: sma50Results[sma50Results.length - 1] || 0,
    sma200: sma200Results[sma200Results.length - 1] || 0,
    ema12: ema12Results[ema12Results.length - 1] || 0,
    ema26: ema26Results[ema26Results.length - 1] || 0,
    bollingerBands: {
      upper: latestBB.upper ?? 0,
      middle: latestBB.middle ?? 0,
      lower: latestBB.lower ?? 0,
    },
  };
}

// Analyze stock and generate buy/sell signals
function analyzeStock(stockData: StockData, indicators: TechnicalIndicators): StockAnalysis['signals'] {
  const reasons: string[] = [];
  let buyScore = 0;
  let sellScore = 0;

  const currentPrice = stockData.currentPrice;

  // RSI Analysis
  if (indicators.rsi < 30) {
    buyScore += 2;
    reasons.push(`RSI (${indicators.rsi.toFixed(2)}) indicates oversold condition - potential buy signal`);
  } else if (indicators.rsi > 70) {
    sellScore += 2;
    reasons.push(`RSI (${indicators.rsi.toFixed(2)}) indicates overbought condition - potential sell signal`);
  } else if (indicators.rsi >= 40 && indicators.rsi <= 60) {
    reasons.push(`RSI (${indicators.rsi.toFixed(2)}) is neutral`);
  }

  // MACD Analysis
  if (indicators.macd.histogram > 0 && indicators.macd.macd > indicators.macd.signal) {
    buyScore += 1;
    reasons.push('MACD shows bullish momentum (MACD above signal line)');
  } else if (indicators.macd.histogram < 0 && indicators.macd.macd < indicators.macd.signal) {
    sellScore += 1;
    reasons.push('MACD shows bearish momentum (MACD below signal line)');
  }

  // Moving Average Analysis
  if (currentPrice > indicators.sma20 && currentPrice > indicators.sma50 && currentPrice > indicators.sma200) {
    buyScore += 2;
    reasons.push('Price above all major moving averages (SMA 20, 50, 200) - strong uptrend');
  } else if (currentPrice < indicators.sma20 && currentPrice < indicators.sma50 && currentPrice < indicators.sma200) {
    sellScore += 2;
    reasons.push('Price below all major moving averages - strong downtrend');
  } else if (currentPrice > indicators.sma50) {
    buyScore += 1;
    reasons.push('Price above SMA 50 - moderate uptrend');
  } else if (currentPrice < indicators.sma50) {
    sellScore += 1;
    reasons.push('Price below SMA 50 - moderate downtrend');
  }

  // Golden Cross / Death Cross
  if (indicators.sma50 > indicators.sma200) {
    buyScore += 1;
    reasons.push('Golden Cross pattern (SMA 50 > SMA 200) - bullish long-term trend');
  } else if (indicators.sma50 < indicators.sma200) {
    sellScore += 1;
    reasons.push('Death Cross pattern (SMA 50 < SMA 200) - bearish long-term trend');
  }

  // Bollinger Bands Analysis
  if (currentPrice < indicators.bollingerBands.lower) {
    buyScore += 1;
    reasons.push('Price below lower Bollinger Band - potentially oversold');
  } else if (currentPrice > indicators.bollingerBands.upper) {
    sellScore += 1;
    reasons.push('Price above upper Bollinger Band - potentially overbought');
  }

  // 52-week high/low analysis
  const distanceFromHigh = ((stockData.fiftyTwoWeekHigh - currentPrice) / stockData.fiftyTwoWeekHigh) * 100;
  const distanceFromLow = ((currentPrice - stockData.fiftyTwoWeekLow) / stockData.fiftyTwoWeekLow) * 100;

  if (distanceFromLow < 10) {
    buyScore += 1;
    reasons.push(`Price near 52-week low (${distanceFromLow.toFixed(1)}% above) - potential value opportunity`);
  } else if (distanceFromHigh < 5) {
    sellScore += 1;
    reasons.push(`Price near 52-week high (${distanceFromHigh.toFixed(1)}% below) - potential resistance`);
  }

  // Determine overall signal
  let overall: StockAnalysis['signals']['overall'];
  const scoreDiff = buyScore - sellScore;

  if (scoreDiff >= 4) {
    overall = 'STRONG_BUY';
  } else if (scoreDiff >= 2) {
    overall = 'BUY';
  } else if (scoreDiff <= -4) {
    overall = 'STRONG_SELL';
  } else if (scoreDiff <= -2) {
    overall = 'SELL';
  } else {
    overall = 'HOLD';
  }

  return { overall, reasons };
}

// Main analysis function
async function analyzeStockSymbol(symbol: string): Promise<StockAnalysis> {
  const stockData = await getStockQuote(symbol);
  const technicalIndicators = await calculateIndicators(symbol);
  const signals = analyzeStock(stockData, technicalIndicators);

  return {
    symbol,
    stockData,
    technicalIndicators,
    signals,
  };
}

// Format analysis for display
function formatAnalysis(analysis: StockAnalysis): string {
  const { symbol, stockData, technicalIndicators, signals } = analysis;

  return `
📊 **${symbol} Stock Analysis** 📊

**Current Price:** $${stockData.currentPrice.toFixed(2)}
**Daily Change:** ${stockData.change >= 0 ? '+' : ''}${stockData.change.toFixed(2)} (${stockData.changePercent >= 0 ? '+' : ''}${stockData.changePercent.toFixed(2)}%)
**Volume:** ${(stockData.volume / 1000000).toFixed(2)}M
**Market Cap:** $${(stockData.marketCap / 1000000000).toFixed(2)}B
**52W Range:** $${stockData.fiftyTwoWeekLow.toFixed(2)} - $${stockData.fiftyTwoWeekHigh.toFixed(2)}

**Technical Indicators:**
• RSI (14): ${technicalIndicators.rsi.toFixed(2)}
• MACD: ${technicalIndicators.macd.macd.toFixed(2)} (Signal: ${technicalIndicators.macd.signal.toFixed(2)}, Histogram: ${technicalIndicators.macd.histogram.toFixed(2)})
• SMA 20: $${technicalIndicators.sma20.toFixed(2)}
• SMA 50: $${technicalIndicators.sma50.toFixed(2)}
• SMA 200: $${technicalIndicators.sma200.toFixed(2)}
• Bollinger Bands: Upper $${technicalIndicators.bollingerBands.upper.toFixed(2)}, Middle $${technicalIndicators.bollingerBands.middle.toFixed(2)}, Lower $${technicalIndicators.bollingerBands.lower.toFixed(2)}

**Signal: ${signals.overall}**

**Analysis:**
${signals.reasons.map(r => `• ${r}`).join('\n')}
`;
}

// Create MCP server
const server = new Server(
  {
    name: 'stock-trading-analyzer',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
const tools: Tool[] = [
  {
    name: 'analyze_stock',
    description: 'Analyze a single stock with current price, technical indicators, and buy/sell signals',
    inputSchema: {
      type: 'object',
      properties: {
        symbol: {
          type: 'string',
          description: 'Stock ticker symbol (e.g., AAPL, MSFT, GOOGL)',
        },
      },
      required: ['symbol'],
    },
  },
  {
    name: 'daily_review',
    description: 'Run a comprehensive daily review of default tech stocks with technical analysis',
    inputSchema: {
      type: 'object',
      properties: {
        symbols: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional array of stock symbols to analyze. If not provided, uses default tech stocks.',
        },
      },
    },
  },
  {
    name: 'get_stock_quote',
    description: 'Get current price and basic information for a stock',
    inputSchema: {
      type: 'object',
      properties: {
        symbol: {
          type: 'string',
          description: 'Stock ticker symbol',
        },
      },
      required: ['symbol'],
    },
  },
  {
    name: 'compare_stocks',
    description: 'Compare multiple stocks side-by-side with their technical indicators',
    inputSchema: {
      type: 'object',
      properties: {
        symbols: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of stock symbols to compare',
        },
      },
      required: ['symbols'],
    },
  },
];

// Handle tool list requests
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'analyze_stock': {
        const { symbol } = args as { symbol: string };
        const analysis = await analyzeStockSymbol(symbol.toUpperCase());
        return {
          content: [
            {
              type: 'text',
              text: formatAnalysis(analysis),
            },
          ],
        };
      }

      case 'daily_review': {
        const { symbols } = args as { symbols?: string[] };
        const stocksToAnalyze = symbols && symbols.length > 0
          ? symbols.map(s => s.toUpperCase())
          : DEFAULT_TECH_STOCKS;

        let report = `# 📈 Daily Stock Trading Review - ${new Date().toLocaleDateString()}\n\n`;
        report += `Analyzing ${stocksToAnalyze.length} stocks...\n\n`;

        const analyses: StockAnalysis[] = [];

        for (const symbol of stocksToAnalyze) {
          try {
            const analysis = await analyzeStockSymbol(symbol);
            analyses.push(analysis);
          } catch (error) {
            report += `⚠️ Failed to analyze ${symbol}: ${error}\n\n`;
          }
        }

        // Sort by signal strength
        const signalOrder = { 'STRONG_BUY': 0, 'BUY': 1, 'HOLD': 2, 'SELL': 3, 'STRONG_SELL': 4 };
        analyses.sort((a, b) => signalOrder[a.signals.overall] - signalOrder[b.signals.overall]);

        // Summary
        const strongBuys = analyses.filter(a => a.signals.overall === 'STRONG_BUY');
        const buys = analyses.filter(a => a.signals.overall === 'BUY');
        const holds = analyses.filter(a => a.signals.overall === 'HOLD');
        const sells = analyses.filter(a => a.signals.overall === 'SELL');
        const strongSells = analyses.filter(a => a.signals.overall === 'STRONG_SELL');

        report += `## Summary\n`;
        report += `🟢 Strong Buy: ${strongBuys.length} stocks\n`;
        report += `🟢 Buy: ${buys.length} stocks\n`;
        report += `🟡 Hold: ${holds.length} stocks\n`;
        report += `🔴 Sell: ${sells.length} stocks\n`;
        report += `🔴 Strong Sell: ${strongSells.length} stocks\n\n`;

        if (strongBuys.length > 0) {
          report += `### 🌟 Strong Buy Opportunities:\n`;
          strongBuys.forEach(a => {
            report += `**${a.symbol}**: $${a.stockData.currentPrice.toFixed(2)} (${a.stockData.changePercent >= 0 ? '+' : ''}${a.stockData.changePercent.toFixed(2)}%)\n`;
          });
          report += `\n`;
        }

        // Detailed analyses
        report += `## Detailed Analysis\n\n`;
        analyses.forEach(analysis => {
          report += formatAnalysis(analysis);
          report += '\n---\n';
        });

        return {
          content: [
            {
              type: 'text',
              text: report,
            },
          ],
        };
      }

      case 'get_stock_quote': {
        const { symbol } = args as { symbol: string };
        const quote = await getStockQuote(symbol.toUpperCase());

        const quoteText = `
**${quote.symbol}** Stock Quote

Price: $${quote.currentPrice.toFixed(2)}
Change: ${quote.change >= 0 ? '+' : ''}${quote.change.toFixed(2)} (${quote.changePercent >= 0 ? '+' : ''}${quote.changePercent.toFixed(2)}%)
Volume: ${(quote.volume / 1000000).toFixed(2)}M
Market Cap: $${(quote.marketCap / 1000000000).toFixed(2)}B
52W Range: $${quote.fiftyTwoWeekLow.toFixed(2)} - $${quote.fiftyTwoWeekHigh.toFixed(2)}
`;

        return {
          content: [
            {
              type: 'text',
              text: quoteText,
            },
          ],
        };
      }

      case 'compare_stocks': {
        const { symbols } = args as { symbols: string[] };
        const upperSymbols = symbols.map(s => s.toUpperCase());

        let comparison = `# Stock Comparison\n\n`;
        comparison += `Comparing ${upperSymbols.length} stocks: ${upperSymbols.join(', ')}\n\n`;

        const analyses: StockAnalysis[] = [];

        for (const symbol of upperSymbols) {
          try {
            const analysis = await analyzeStockSymbol(symbol);
            analyses.push(analysis);
          } catch (error) {
            comparison += `⚠️ Failed to analyze ${symbol}: ${error}\n\n`;
          }
        }

        // Create comparison table
        comparison += `## Quick Comparison\n\n`;
        comparison += `| Symbol | Price | Change % | Signal | RSI | Price vs SMA50 |\n`;
        comparison += `|--------|-------|----------|--------|-----|----------------|\n`;

        analyses.forEach(a => {
          const priceVsSMA50 = ((a.stockData.currentPrice - a.technicalIndicators.sma50) / a.technicalIndicators.sma50 * 100).toFixed(1);
          comparison += `| ${a.symbol} | $${a.stockData.currentPrice.toFixed(2)} | ${a.stockData.changePercent >= 0 ? '+' : ''}${a.stockData.changePercent.toFixed(2)}% | ${a.signals.overall} | ${a.technicalIndicators.rsi.toFixed(1)} | ${priceVsSMA50}% |\n`;
        });

        comparison += `\n## Detailed Analysis\n\n`;
        analyses.forEach(analysis => {
          comparison += formatAnalysis(analysis);
          comparison += '\n---\n';
        });

        return {
          content: [
            {
              type: 'text',
              text: comparison,
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Stock Trading MCP Server started successfully');
    console.error('Available tools: analyze_stock, daily_review, get_stock_quote, compare_stocks');
  } catch (error) {
    console.error('Failed to start server:', error);
    throw error;
  }
}

main().catch((error) => {
  console.error('Fatal error in main:', error);
  process.exit(1);
});
