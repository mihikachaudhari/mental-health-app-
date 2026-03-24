// src/screens/HomeScreen.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import "./HomeScreen.css";

const fallbackQuotes = [
  { content: "Every day is a new beginning 🌅", author: "sonal" },
  { content: "You are stronger than you think 💪", author: "bhoomi" },
  { content: "Keep going, you’re doing great! 🌟", author: "moni" },
  { content: "Small steps every day lead to big changes 🚀", author: "sonal" },
  { content: "Breathe. Believe. Achieve. 🌿", author: "alok" },
];

export default function HomeScreen() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = new Date().toLocaleDateString();
    const storedQuote = Cookies.get("quoteOfTheDay");
    const storedDate = Cookies.get("quoteDate");

    if (storedQuote && storedDate === today) {
      setQuote(JSON.parse(storedQuote));
      setLoading(false);
    } else {
      axios
        .get("https://api.quotable.io/random?tags=motivational")
        .then((res) => {
          setQuote(res.data);
          setLoading(false);
          Cookies.set("quoteOfTheDay", JSON.stringify(res.data), { expires: 1 });
          Cookies.set("quoteDate", today, { expires: 1 });
        })
        .catch(() => {
          const random = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
          setQuote(random);
          setLoading(false);
          Cookies.set("quoteOfTheDay", JSON.stringify(random), { expires: 1 });
          Cookies.set("quoteDate", today, { expires: 1 });
        });
    }
  }, []);

  return (
    <div className="container">
      <h1>🌸 Welcome Back!</h1>
      <h3>Your Mental Health Matters 💙</h3>

      <div className="quote-container">
        {loading ? (
          <p>Loading quote...</p>
        ) : (
          <>
            <p className="quote-text">"{quote?.content}"</p>
            <p className="quote-author">— {quote?.author}</p>
          </>
        )}
      </div>

      <div className="cards-container">
        <div className="card" onClick={() => (window.location.href = "/mood-tracker")}>
          <span className="emoji">📝</span>
          <h4>Mood Tracker</h4>
          <p>Track your daily emotions</p>
        </div>
        <div className="card" onClick={() => (window.location.href = "/meditation")}>
          <span className="emoji">🧘</span>
          <h4>Meditation</h4>
          <p>Calm your mind</p>
        </div>
        <div className="card" onClick={() => (window.location.href = "/ai-chat")}>
          <span className="emoji">🤖</span>
          <h4>AI Chat</h4>
          <p>Talk with our AI helper</p>
        </div>
        <div className="card" onClick={() => (window.location.href = "/resources")}>
          <span className="emoji">📚</span>
          <h4>Resources</h4>
          <p>Learn about self-care</p>
        </div>
        <div className="card" onClick={() => (window.location.href = "/journal")}>
          <span className="emoji">✍️</span>
          <h4>Journal</h4>
          <p>Write your thoughts daily</p>
        </div>
        <div className="card" onClick={() => (window.location.href = "/habit-tracker")}>
          <span className="emoji">✅</span>
          <h4>Habit Tracker</h4>
          <p>Track and build positive habits</p>
        </div>

        {/* 🔥 New Mentor & Appointment Features */}
        <div className="card" onClick={() => (window.location.href = "/mentor")}>
          <span className="emoji">🎓</span>
          <h4>Mentor</h4>
          <p>View your mentor & assignments</p>
        </div>
        <div className="card" onClick={() => (window.location.href = "/appointments")}>
          <span className="emoji">📅</span>
          <h4>Appointments</h4>
          <p>Manage your mentor meetings</p>
        </div>
      </div>
    </div>
  );
}
