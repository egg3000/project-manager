#!/bin/bash
echo "Testing /api/users endpoint..."
curl -i http://localhost:5001/api/users

echo -e "\n\nCreating a test user..."
curl -i -X POST http://localhost:5001/api/users \
  -H "Content-Type: application/json" \
  -d '{"username": "test_user", "email": "test@example.com"}'

echo -e "\n\nGetting users again..."
curl -i http://localhost:5001/api/users
