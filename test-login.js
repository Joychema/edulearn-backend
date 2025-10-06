// Test script for login API
// Run this with: node test-login.js

const testLogin = async () => {
  const testData = {
    email: "john@example.com",
    password: "password123"
  };

  try {
    const response = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testData),
    });

    const result = await response.json();
    
    console.log("Status:", response.status);
    console.log("Response:", JSON.stringify(result, null, 2));
    
    if (response.ok) {
      console.log("✅ Login test passed!");
      console.log("JWT Token:", result.token);
    } else {
      console.log("❌ Login test failed!");
    }
  } catch (error) {
    console.error("Test error:", error);
  }
};

// Test with invalid credentials
const testInvalidLogin = async () => {
  const testData = {
    email: "john@example.com",
    password: "wrongpassword"
  };

  try {
    const response = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testData),
    });

    const result = await response.json();
    
    console.log("\n--- Testing Invalid Credentials ---");
    console.log("Status:", response.status);
    console.log("Response:", JSON.stringify(result, null, 2));
    
    if (response.status === 401) {
      console.log("✅ Invalid login test passed!");
    } else {
      console.log("❌ Invalid login test failed!");
    }
  } catch (error) {
    console.error("Test error:", error);
  }
};

// Run the tests
console.log("--- Testing Login API ---");
testLogin().then(() => testInvalidLogin());
