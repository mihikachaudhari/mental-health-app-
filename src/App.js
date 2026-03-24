// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

// Screens
import HomeScreen from "./screens/HomeScreen";
import MoodTrackerScreen from "./screens/MoodTrackerScreen";
import MeditationScreen from "./screens/MeditationScreen";
import AIChatScreen from "./screens/AIChatScreen";
import ResourcesScreen from "./screens/ResourcesScreen";
import JournalScreen from "./screens/JournalScreen";
import HabitTrackerScreen from "./screens/HabitTrackerScreen";
import WebcamMoodScreen from "./screens/WebcamMoodScreen";
import AppointmentScreen from "./screens/AppointmentScreen"; // ✅ Added
import MentorScreen from "./screens/MentorScreen"; // ✅ Added
import ProgressScreen from "./screens/ProgressScreen";

function App() {
  return (
    <Router>
      <div style={styles.navbar}>
        <h2 style={{ margin: 0 }}>Mental Health App 🌸</h2>
        <div>
          <Link to="/" style={styles.navLink}>Home</Link>
          <Link to="/mood-tracker" style={styles.navLink}>Mood Tracker</Link>
          <Link to="/meditation" style={styles.navLink}>Meditation</Link>
          <Link to="/ai-chat" style={styles.navLink}>AI Chat</Link>
          <Link to="/resources" style={styles.navLink}>Resources</Link>
          <Link to="/journal" style={styles.navLink}>Journal</Link>
          <Link to="/habit-tracker" style={styles.navLink}>Habit Tracker</Link>
          <Link to="/webcam-mood" style={styles.navLink}>Webcam Mood</Link>
          <Link to="/appointments" style={styles.navLink}>Appointments</Link> {/* ✅ New */}
          <Link to="/mentor" style={styles.navLink}>Mentor</Link> {/* ✅ New */}
          <Link to="/progress" style={styles.navLink}>My Progress</Link>
        </div>
      </div>

      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/mood-tracker" element={<MoodTrackerScreen />} />
        <Route path="/meditation" element={<MeditationScreen />} />
        <Route path="/ai-chat" element={<AIChatScreen />} />
        <Route path="/resources" element={<ResourcesScreen />} />
        <Route path="/journal" element={<JournalScreen />} />
        <Route path="/habit-tracker" element={<HabitTrackerScreen />} />
        <Route path="/webcam-mood" element={<WebcamMoodScreen />} />
        <Route path="/appointments" element={<AppointmentScreen />} /> {/* ✅ New */}
        <Route path="/mentor" element={<MentorScreen />} /> {/* ✅ New */}
        <Route path="/progress" element={<ProgressScreen />} />
      </Routes>
    </Router>
  );
}

const styles = {
  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 20px",
    backgroundColor: "#3498db",
    color: "#fff",
  },
  navLink: {
    marginLeft: "15px",
    textDecoration: "none",
    color: "#fff",
    fontWeight: "bold",
  },
};

export default App;