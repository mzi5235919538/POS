#!/bin/bash

# POS System - Setup Script for macOS/Linux
# This script sets up the POS system for development

echo ""
echo "========================================"
echo " POS System - Setup Script"
echo "========================================"
echo ""

# Check if Node.js is installed
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org"
    echo "Then run this script again."
    exit 1
fi

echo "Node.js is installed:"
node --version

# Check if npm is installed
echo ""
echo "Checking npm installation..."
if ! command -v npm &> /dev/null; then
    echo "ERROR: npm is not installed!"
    exit 1
fi

echo "npm is installed:"
npm --version

# Install dependencies
echo ""
echo "Installing dependencies (this may take a few minutes)..."
echo ""

if [ -d "node_modules" ]; then
    echo "Clearing existing node_modules..."
    rm -rf node_modules
fi

npm install

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies!"
    exit 1
fi

# Installation successful
echo ""
echo "========================================"
echo " Installation Complete!"
echo "========================================"
echo ""
echo "To start development, run:"
echo "  npm start"
echo ""
echo "To build for production, run:"
echo "  npm run electron-build"
echo ""
echo "For more information, see:"
echo "  README.md"
echo "  QUICKSTART.md"
echo ""
