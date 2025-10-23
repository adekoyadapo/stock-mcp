#!/usr/bin/env node

// Quick test script to verify Yahoo Finance API is working

import YahooFinanceClass from 'yahoo-finance2';

const yahooFinance = new YahooFinanceClass();

console.log('Testing Yahoo Finance API...\n');

async function testAPI() {
  try {
    console.log('1. Testing quote for AAPL...');
    const quote = await yahooFinance.quote('AAPL');
    console.log('✅ Quote successful!');
    console.log('   Symbol:', quote.symbol);
    console.log('   Price:', quote.regularMarketPrice);
    console.log('   Change:', quote.regularMarketChange);
    console.log();

    console.log('2. Testing historical data for AAPL (1 year)...');
    const historical = await yahooFinance.chart('AAPL', {
      period1: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
      interval: '1d',
    });
    console.log('✅ Historical data successful!');
    console.log('   Data points:', historical.quotes.length);
    console.log('   Has enough for SMA 200?', historical.quotes.length >= 200 ? '✅ Yes' : '❌ No');
    console.log('   Latest close:', historical.quotes[historical.quotes.length - 1].close);
    console.log();

    console.log('3. Testing multiple symbols...');
    const symbols = ['MSFT', 'GOOGL', 'NVDA'];
    for (const symbol of symbols) {
      const q = await yahooFinance.quote(symbol);
      console.log(`   ✅ ${symbol}: $${q.regularMarketPrice?.toFixed(2) || 'N/A'}`);
    }
    console.log();

    console.log('🎉 All tests passed! Yahoo Finance API is working correctly.\n');
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

testAPI();
