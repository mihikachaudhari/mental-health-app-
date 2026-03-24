import React, { useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config"; // you can create config.js for BASE_URL
import "./LoginScreen.css";

export default function LoginScreen({ onLoginSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!username || !password) {
      alert("All fields are required!");
      return;
    }

    try {
      const res = await axios.post(`${BASE_URL}/api/auth/login`, {
        username,
        password,
      });

      if (res.status === 200) {
        alert(`Login Successful! Welcome, ${username}`);
        onLoginSuccess(); // callback to navigate to HomeScreen
      }
    } catch (err) {
      console.log("Login error:", err.response?.data || err.message);
      alert("Login Failed! Invalid username or password.");
    }
  };

  return (
    <div className="login-container">
      <h1>Welcome Back! 🌸</h1>
      <h3>Sign in to continue your mental wellness journey 💙</h3>

      <input
        type="text"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>Login</button>
      <p className="link" onClick={() => alert("Redirect to Signup")}>
        Don’t have an account? Sign Up
      </p>
    </div>
  );
}
