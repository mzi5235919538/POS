@echo off
REM POS System - Setup Script for Windows
REM This script sets up the POS system for development

echo.
echo ========================================
echo  POS System - Setup Script
echo ========================================
echo.

REM Check if Node.js is installed
echo Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    echo Then run this script again.
    pause
    exit /b 1
)

echo Node.js is installed: 
node --version

REM Check if npm is installed
echo.
echo Checking npm installation...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: npm is not installed!
    pause
    exit /b 1
)

echo npm is installed:
npm --version

REM Navigate to project directory
echo.
echo Setting up POS System...
cd /d "%~dp0"

REM Clear node_modules if it exists
if exist node_modules (
    echo Clearing existing node_modules...
    rmdir /s /q node_modules
)

REM Install dependencies
echo.
echo Installing dependencies (this may take a few minutes)...
echo.
call npm install

if errorlevel 1 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)

REM Installation successful
echo.
echo ========================================
echo  Installation Complete!
echo ========================================
echo.
echo To start development, run:
echo   npm start
echo.
echo To build for production, run:
echo   npm run electron-build
echo.
echo For more information, see:
echo   README.md
echo   QUICKSTART.md
echo.
pause
