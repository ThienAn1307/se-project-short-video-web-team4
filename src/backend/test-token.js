// Test token generation and verification
require("dotenv").config();
const jwt = require("jsonwebtoken");
const fs = require("fs");
const { generateAccessToken } = require("./src/utils/jwt");

console.log("=== TOKEN TEST ===\n");

// Check environment variables
console.log("Environment variables:");
console.log("- ACCESS_TOKEN_SECRET:", process.env.ACCESS_TOKEN_SECRET ? "✅ EXISTS" : "❌ MISSING");
console.log("- JWT_TOKEN_SECRET:", process.env.JWT_TOKEN_SECRET ? "✅ EXISTS" : "❌ MISSING");
console.log("");

// Generate a test token
const testPayload = { id: 1, username: "test" };
console.log("Generating token for:", testPayload);

const token = generateAccessToken(testPayload);
console.log("Generated token:", token.substring(0, 50) + "...");
console.log("");

// Save token to file
fs.writeFileSync(".test-token.txt", token);
console.log("✅ Token saved to .test-token.txt");
console.log("");

// Try to verify with both secrets
console.log("Verification tests:");

try {
  const secret1 = process.env.ACCESS_TOKEN_SECRET;
  const decoded1 = jwt.verify(token, secret1);
  console.log("✅ Token verified with ACCESS_TOKEN_SECRET");
  console.log("   Decoded payload:", decoded1);
} catch (err) {
  console.log("❌ Token verification FAILED with ACCESS_TOKEN_SECRET");
  console.log("   Error:", err.message);
}

console.log("");

try {
  const secret2 = process.env.JWT_TOKEN_SECRET;
  const decoded2 = jwt.verify(token, secret2);
  console.log("✅ Token verified with JWT_TOKEN_SECRET");
  console.log("   Decoded payload:", decoded2);
} catch (err) {
  console.log("❌ Token verification FAILED with JWT_TOKEN_SECRET");
  console.log("   Error:", err.message);
}

console.log("\n=== TEST COMPLETE ===");
