#!/bin/bash

# Scraping API Endpoints Test Script
# This script tests all the new scraping endpoints using curl

BASE_URL="http://localhost:3001/api/shopify"
TOKEN="your-jwt-token-here"  # Replace with actual JWT token

echo "🚀 Testing Scraping API Endpoints"
echo "=================================="
echo ""

# Test 1: Server Health Check
echo "🧪 Test 1: Server Health Check"
echo "GET /api/health"
curl -s -X GET "http://localhost:3001/api/health" \
  -H "Content-Type: application/json" | jq '.'
echo ""
echo ""

# Test 2: Get Test Articles
echo "🧪 Test 2: Get Test Articles"
echo "GET /api/shopify/test/scraped-articles"
curl -s -X GET "${BASE_URL}/test/scraped-articles?limit=3" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" | jq '.'
echo ""
echo ""

# Test 3: Get Test Products
echo "🧪 Test 3: Get Test Products"
echo "GET /api/shopify/test/scraped-products"
curl -s -X GET "${BASE_URL}/test/scraped-products?limit=3" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" | jq '.'
echo ""
echo ""

# Test 4: Scrape Articles
echo "🧪 Test 4: Scrape and Store Articles"
echo "POST /api/shopify/scrape/articles"
curl -s -X POST "${BASE_URL}/scrape/articles" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"limit": 3, "forceUpdate": true}' | jq '.'
echo ""
echo ""

# Test 5: Scrape Products
echo "🧪 Test 5: Scrape and Store Products"
echo "POST /api/shopify/scrape/products"
curl -s -X POST "${BASE_URL}/scrape/products" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"limit": 3, "forceUpdate": true}' | jq '.'
echo ""
echo ""

echo "✅ All tests completed!"
echo ""
echo "📋 Endpoints tested:"
echo "   ✓ GET  /api/health"
echo "   ✓ GET  /api/shopify/test/scraped-articles"
echo "   ✓ GET  /api/shopify/test/scraped-products"
echo "   ✓ POST /api/shopify/scrape/articles"
echo "   ✓ POST /api/shopify/scrape/products"
echo ""
echo "🔧 To run this script:"
echo "   1. Make sure the server is running: npm run dev"
echo "   2. Replace TOKEN with your actual JWT token"
echo "   3. Run: bash test/curl-test-scraping.sh"
