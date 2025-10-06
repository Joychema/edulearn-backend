// Test script for Courses API
// Run this with: node test-courses.js

const testCoursesAPI = async () => {
  console.log("--- Testing Courses API ---\n");

  // Test 1: GET courses (public access)
  console.log("1. Testing GET /api/courses (public access)...");
  try {
    const getResponse = await fetch("http://localhost:3000/api/courses", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const getResult = await getResponse.json();
    
    console.log("Status:", getResponse.status);
    console.log("Response:", JSON.stringify(getResult, null, 2));
    
    if (getResponse.ok) {
      console.log("✅ GET courses test passed!\n");
    } else {
      console.log("❌ GET courses test failed!\n");
    }
  } catch (error) {
    console.error("GET test error:", error);
  }

  // Test 2: POST course without authentication
  console.log("2. Testing POST /api/courses without authentication...");
  try {
    const postResponse = await fetch("http://localhost:3000/api/courses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Test Course",
        description: "This is a test course description",
        category: "Programming"
      }),
    });

    const postResult = await postResponse.json();
    
    console.log("Status:", postResponse.status);
    console.log("Response:", JSON.stringify(postResult, null, 2));
    
    if (postResponse.status === 401) {
      console.log("✅ POST without auth test passed!\n");
    } else {
      console.log("❌ POST without auth test failed!\n");
    }
  } catch (error) {
    console.error("POST without auth test error:", error);
  }

  // Test 3: Login as instructor and create course
  console.log("3. Testing POST /api/courses with instructor authentication...");
  try {
    // First, login as instructor (you'll need to create an instructor account first)
    const loginResponse = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "instructor@example.com", // You'll need to create this account
        password: "password123"
      }),
    });

    const loginResult = await loginResponse.json();
    
    if (!loginResponse.ok) {
      console.log("❌ Instructor login failed:", loginResult);
      console.log("Note: You need to create an instructor account first\n");
      return;
    }

    console.log("✅ Instructor login successful!");

    // Now create a course
    const createCourseResponse = await fetch("http://localhost:3000/api/courses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${loginResult.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Advanced JavaScript",
        description: "Learn advanced JavaScript concepts including closures, prototypes, and async programming",
        category: "Programming"
      }),
    });

    const createCourseResult = await createCourseResponse.json();
    
    console.log("Status:", createCourseResponse.status);
    console.log("Response:", JSON.stringify(createCourseResult, null, 2));
    
    if (createCourseResponse.ok) {
      console.log("✅ POST course with auth test passed!\n");
    } else {
      console.log("❌ POST course with auth test failed!\n");
    }
  } catch (error) {
    console.error("POST with auth test error:", error);
  }

  // Test 4: POST course with student role (should fail)
  console.log("4. Testing POST /api/courses with student role...");
  try {
    // Login as student
    const studentLoginResponse = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "john@example.com", // Student account
        password: "password123"
      }),
    });

    const studentLoginResult = await studentLoginResponse.json();
    
    if (!studentLoginResponse.ok) {
      console.log("❌ Student login failed:", studentLoginResult);
      return;
    }

    // Try to create a course as student
    const studentCreateResponse = await fetch("http://localhost:3000/api/courses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${studentLoginResult.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Student Course",
        description: "This should fail because student cannot create courses",
        category: "Test"
      }),
    });

    const studentCreateResult = await studentCreateResponse.json();
    
    console.log("Status:", studentCreateResponse.status);
    console.log("Response:", JSON.stringify(studentCreateResult, null, 2));
    
    if (studentCreateResponse.status === 403) {
      console.log("✅ Student role restriction test passed!");
    } else {
      console.log("❌ Student role restriction test failed!");
    }
  } catch (error) {
    console.error("Student role test error:", error);
  }
};

// Run the tests
testCoursesAPI().catch(console.error);
