import React, { useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config";
import "./SignupScreen.css";

export default function SignupScreen({ onSignupSuccess }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = async () => {
    if (!username || !email || !password) {
      alert("All fields are required!");
      return;
    }

    try {
      const res = await axios.post(`${BASE_URL}/api/auth/signup`, {
        username,
        email,
        password,
      });

      if (res.status === 200) {
        alert("Signup Successful! You can now log in.");
        onSignupSuccess(); // callback to redirect to login
      }
    } catch (err) {
      console.log("Signup error:", err.response?.data || err.message);
      alert("Signup Failed! Please try again.");
    }
  };

  return (
    <div className="signup-container">
      <h1>Create Account ✨</h1>
      <h3>Join us on your mental wellness journey 🌸</h3>

      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleSignup}>Sign Up</button>
      <p className="link" onClick={() => alert("Redirect to Login")}>
        Already have an account? Log In
      </p>
    </div>
  );
}
