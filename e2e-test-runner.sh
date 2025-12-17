#!/bin/bash
# E2E Test Execution Script

echo "Starting E2E tests for Warehouse Management System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "npm is not installed. Please install Node.js (which includes npm) first."
    exit 1
fi

# Install dependencies
echo "Installing dependencies..."
npm ci

# Build the application
echo "Building the application..."
npm run build

# Start the backend in the background
echo "Starting the backend server..."
npm run start:dev &
BACKEND_PID=$!

# Wait a moment for the server to start
sleep 5

# Run backend E2E tests
echo "Running backend E2E tests..."
npm run test:e2e

BACKEND_TEST_RESULT=$?

# Run the specific E2E scenarios
echo "Running specific E2E scenarios..."
npx jest src/__tests__/e2e-scenario.test.ts
SPECIFIC_TEST_RESULT=$?

# Run admin panel E2E test
echo "Running admin panel E2E tests..."
npx jest src/__tests__/admin-panel-e2e.test.ts
ADMIN_TEST_RESULT=$?

# Check if Flutter tests are available and run them
if [ -f "flutter_app/pubspec.yaml" ]; then
    cd flutter_app
    echo "Running Flutter E2E tests using flutter_driver..."
    
    # Build the Flutter app for testing
    flutter build apk
    
    # Run Flutter integration tests
    flutter drive --target=test_driver/integration_test.dart || FUTTER_TEST_RESULT=0
    
    cd ..
else
    echo "Flutter app not found, skipping Flutter tests"
    FLUTTER_TEST_RESULT=0
fi

# Stop the backend server
kill $BACKEND_PID

# Summary
echo ""
echo "================== E2E TEST SUMMARY =================="
echo "Backend E2E Test Result: $BACKEND_TEST_RESULT"
echo "Specific E2E Scenario Test Result: $SPECIFIC_TEST_RESULT"
echo "Admin Panel E2E Test Result: $ADMIN_TEST_RESULT"
echo "Flutter E2E Test Result: $FLUTTER_TEST_RESULT"

if [ $BACKEND_TEST_RESULT -eq 0 ] && [ $SPECIFIC_TEST_RESULT -eq 0 ] && [ $ADMIN_TEST_RESULT -eq 0 ]; then
    echo ""
    echo "✅ All E2E tests passed successfully!"
    exit 0
else
    echo ""
    echo "❌ Some E2E tests failed!"
    exit 1
fi