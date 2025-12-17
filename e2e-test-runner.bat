@echo off
REM E2E Test Execution Script for Windows

echo Starting E2E tests for Warehouse Management System...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Node.js is not installed. Please install Node.js first.
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo npm is not installed. Please install Node.js (which includes npm) first.
    exit /b 1
)

REM Install dependencies
echo Installing dependencies...
call npm ci

REM Build the application
echo Building the application...
call npm run build

REM Start the backend in the background
echo Starting the backend server...
start /min cmd /c "npm run start:dev"

REM Wait a moment for the server to start
timeout /t 5 /nobreak >nul

REM Run backend E2E tests
echo Running backend E2E tests...
call npm run test:e2e
set BACKEND_TEST_RESULT=%ERRORLEVEL%

REM Run the specific E2E scenarios
echo Running specific E2E scenarios...
npx jest src/__tests__/e2e-scenario.test.ts
set SPECIFIC_TEST_RESULT=%ERRORLEVEL%

REM Run admin panel E2E test
echo Running admin panel E2E tests...
npx jest src/__tests__/admin-panel-e2e.test.ts
set ADMIN_TEST_RESULT=%ERRORLEVEL%

REM Check if Flutter tests are available and run them
if exist "flutter_app\pubspec.yaml" (
    cd flutter_app
    echo Running Flutter E2E tests using flutter_driver...
    
    REM Build the Flutter app for testing
    flutter build apk
    
    REM Run Flutter integration tests
    flutter drive --target=test_driver/integration_test.dart
    set FLUTTER_TEST_RESULT=%ERRORLEVEL%
    cd ..
) else (
    echo Flutter app not found, skipping Flutter tests
    set FLUTTER_TEST_RESULT=0
)

REM Summary
echo.
echo ================== E2E TEST SUMMARY ==================
echo Backend E2E Test Result: %BACKEND_TEST_RESULT%
echo Specific E2E Scenario Test Result: %SPECIFIC_TEST_RESULT%
echo Admin Panel E2E Test Result: %ADMIN_TEST_RESULT%
echo Flutter E2E Test Result: %FLUTTER_TEST_RESULT%

if %BACKEND_TEST_RESULT% EQU 0 (
    if %SPECIFIC_TEST_RESULT% EQU 0 (
        if %ADMIN_TEST_RESULT% EQU 0 (
            echo.
            echo ✅ All E2E tests passed successfully!
            exit /b 0
        )
    )
)

echo.
echo ❌ Some E2E tests failed!
exit /b 1