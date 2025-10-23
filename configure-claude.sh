#!/bin/bash

# Configuration helper for Claude Desktop MCP Server

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
BUILD_PATH="$SCRIPT_DIR/build/index.js"

echo "Stock Trading MCP Server - Claude Desktop Configuration Helper"
echo "=============================================================="
echo ""

# Check if build exists
if [ ! -f "$BUILD_PATH" ]; then
    echo "❌ Build not found! Please run 'npm run build' first."
    exit 1
fi

echo "✅ Build found at: $BUILD_PATH"
echo ""

# Detect OS and config location
if [[ "$OSTYPE" == "darwin"* ]]; then
    CONFIG_PATH="$HOME/Library/Application Support/Claude/claude_desktop_config.json"
    echo "📍 Detected macOS"
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    CONFIG_PATH="$APPDATA/Claude/claude_desktop_config.json"
    echo "📍 Detected Windows"
else
    CONFIG_PATH="$HOME/.config/Claude/claude_desktop_config.json"
    echo "📍 Detected Linux"
fi

echo "📁 Config location: $CONFIG_PATH"
echo ""

# Check if config exists
if [ ! -f "$CONFIG_PATH" ]; then
    echo "⚠️  Claude Desktop config not found at expected location."
    echo "   Please create it manually or verify Claude Desktop is installed."
    echo ""
fi

# Generate config
echo "📝 Add this to your Claude Desktop configuration:"
echo ""
echo "{"
echo "  \"mcpServers\": {"
echo "    \"stock-trading\": {"
echo "      \"command\": \"node\","
echo "      \"args\": ["
echo "        \"$BUILD_PATH\""
echo "      ]"
echo "    }"
echo "  }"
echo "}"
echo ""
echo "⚠️  Note: If you already have other MCP servers configured,"
echo "   merge this into your existing mcpServers object."
echo ""
echo "🔄 After updating the config, restart Claude Desktop."
echo ""
echo "💡 Test in Claude Desktop by asking:"
echo "   'Run my daily stock review'"
echo "   or"
echo "   'Analyze AAPL stock'"
