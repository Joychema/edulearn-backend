// Test script for JWT authentication
// Run this with: node test-auth.js

const testAuth = async () => {
  console.log("--- Testing JWT Authentication ---\n");

  // First, login to get a token
  console.log("1. Logging in to get JWT token...");
  const loginResponse = await fetch("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: "john@example.com",
      password: "password123"
    }),
  });

  const loginResult = await loginResponse.json();
  
  if (!loginResponse.ok) {
    console.log("❌ Login failed:", loginResult);
    return;
  }

  console.log("✅ Login successful!");
  console.log("Token:", loginResult.token.substring(0, 50) + "...\n");

  // Test protected route with valid token
  console.log("2. Testing protected route with valid token...");
  const protectedResponse = await fetch("http://localhost:3000/api/profile", {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${loginResult.token}`,
      "Content-Type": "application/json",
    },
  });

  const protectedResult = await protectedResponse.json();
  
  console.log("Status:", protectedResponse.status);
  console.log("Response:", JSON.stringify(protectedResult, null, 2));
  
  if (protectedResponse.ok) {
    console.log("✅ Protected route test passed!\n");
  } else {
    console.log("❌ Protected route test failed!\n");
  }

  // Test protected route without token
  console.log("3. Testing protected route without token...");
  const noTokenResponse = await fetch("http://localhost:3000/api/profile", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const noTokenResult = await noTokenResponse.json();
  
  console.log("Status:", noTokenResponse.status);
  console.log("Response:", JSON.stringify(noTokenResult, null, 2));
  
  if (noTokenResponse.status === 401) {
    console.log("✅ No token test passed!\n");
  } else {
    console.log("❌ No token test failed!\n");
  }

  // Test protected route with invalid token
  console.log("4. Testing protected route with invalid token...");
  const invalidTokenResponse = await fetch("http://localhost:3000/api/profile", {
    method: "GET",
    headers: {
      "Authorization": "Bearer invalid_token_here",
      "Content-Type": "application/json",
    },
  });

  const invalidTokenResult = await invalidTokenResponse.json();
  
  console.log("Status:", invalidTokenResponse.status);
  console.log("Response:", JSON.stringify(invalidTokenResult, null, 2));
  
  if (invalidTokenResponse.status === 401) {
    console.log("✅ Invalid token test passed!");
  } else {
    console.log("❌ Invalid token test failed!");
  }
};

// Run the tests
testAuth().catch(console.error);
