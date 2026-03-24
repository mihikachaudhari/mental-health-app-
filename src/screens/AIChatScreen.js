// src/screens/AIChatScreen.js
import React, { useState, useEffect, useRef } from "react";
import Cookies from "js-cookie";

export default function AIChatScreen() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [userName, setUserName] = useState("");
  const [typing, setTyping] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [aiPersonality, setAIPersonality] = useState("Friendly");
  const [sessions, setSessions] = useState([]);
  const messagesEndRef = useRef(null);

  // Load previous chat & user info from cookies
  useEffect(() => {
    const storedSessions = JSON.parse(Cookies.get("chatSessions") || "[]");
    const storedName = Cookies.get("userName");
    const storedTheme = Cookies.get("darkMode");
    const storedPersonality = Cookies.get("aiPersonality");

    if (storedSessions.length) setSessions(storedSessions);
    if (storedName) setUserName(storedName);
    if (storedTheme) setDarkMode(storedTheme === "true");
    if (storedPersonality) setAIPersonality(storedPersonality);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const saveSession = (newMessages) => {
    let updatedSessions = [...sessions];
    if (updatedSessions.length === 0 || updatedSessions[updatedSessions.length - 1].closed) {
      updatedSessions.push({ timestamp: new Date().toISOString(), messages: newMessages, closed: false });
    } else {
      updatedSessions[updatedSessions.length - 1].messages = newMessages;
    }
    setSessions(updatedSessions);
    Cookies.set("chatSessions", JSON.stringify(updatedSessions), { expires: 7 });
  };

  const handleNewChat = () => {
    if (window.confirm("Start a new chat? This will close the current session.")) {
      let updatedSessions = [...sessions];
      if (updatedSessions.length) updatedSessions[updatedSessions.length - 1].closed = true;
      setSessions(updatedSessions);
      Cookies.set("chatSessions", JSON.stringify(updatedSessions), { expires: 7 });

      setMessages([]);
    }
  };

  const handleSaveFavorite = (msg) => {
    const favorites = JSON.parse(Cookies.get("favorites") || "[]");
    if (!favorites.includes(msg.text)) {
      favorites.push(msg.text);
      Cookies.set("favorites", JSON.stringify(favorites), { expires: 30 });
      alert("Saved to favorites! 💾");
    }
  };

  const handleExportChat = () => {
    const content = messages.map((m) => `[${m.sender}] ${m.text}`).join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.download = "chat_history.txt";
    link.href = URL.createObjectURL(blob);
    link.click();
  };

  const getMockResponse = (text) => {
    const lower = text.toLowerCase();
    let baseResponse = "Hello! How can I support you today? 😊";

    if (lower.includes("sad") || lower.includes("unhappy"))
      baseResponse = "I understand you're feeling sad. Take a deep breath 💙. I'm here for you!";
    if (lower.includes("happy") || lower.includes("great"))
      baseResponse = "That's wonderful! Keep up the positivity 😄";
    if (lower.includes("angry") || lower.includes("frustrated"))
      baseResponse = "It's okay to feel angry sometimes. Try to relax and breathe deeply 😌";
    if (lower.includes("tired") || lower.includes("exhausted"))
      baseResponse = "You must rest and take care of yourself 🛌";

    if (aiPersonality === "Motivational") baseResponse += " 💪 You can do this!";
    if (aiPersonality === "Calm") baseResponse += " 🌿 Just relax and breathe slowly.";
    if (userName) baseResponse = `${userName}, ${baseResponse}`;

    return baseResponse;
  };

  const sendMessage = (text = null) => {
    const messageText = text || input.trim();
    if (!messageText) return;

    const userMessage = { sender: "user", text: messageText };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    saveSession(updatedMessages);
    setInput("");

    setTyping(true);
    setTimeout(() => {
      const aiMessage = { sender: "ai", text: getMockResponse(messageText) };
      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);
      saveSession(finalMessages);
      setTyping(false);

      if (messageText.toLowerCase().includes("sad") || messageText.toLowerCase().includes("angry")) {
        if (window.confirm("You seem stressed 😔. Would you like a quick meditation?")) {
          window.location.href = "/meditation";
        }
      }
    }, 1200);
  };

  const quickMoods = ["I feel happy 😄", "I feel sad 😔", "I feel angry 😡", "I feel tired 😴"];

  const continueSession = (session) => {
    setMessages(session.messages);
  };

  return (
    <div style={{ ...styles.container, backgroundColor: darkMode ? "#2c3e50" : "#f5f6fa", color: darkMode ? "#ecf0f1" : "#2c3e50" }}>
      <h2 style={styles.title}>AI Chat - Mental Health</h2>

      {!userName && (
        <div style={{ marginBottom: "10px" }}>
          <input
            placeholder="Enter your name..."
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            style={{ padding: "5px 10px", fontSize: "16px", borderRadius: "5px", marginRight: "10px" }}
          />
          <button onClick={() => Cookies.set("userName", userName, { expires: 30 })}>Save Name</button>
        </div>
      )}

      <div style={{ marginBottom: "10px" }}>
        <label>
          Dark Mode:{" "}
          <input
            type="checkbox"
            checked={darkMode}
            onChange={(e) => {
              setDarkMode(e.target.checked);
              Cookies.set("darkMode", e.target.checked, { expires: 30 });
            }}
          />
        </label>
        <span style={{ marginLeft: "20px" }}>
          AI Personality:{" "}
          <select
            value={aiPersonality}
            onChange={(e) => {
              setAIPersonality(e.target.value);
              Cookies.set("aiPersonality", e.target.value, { expires: 30 });
            }}
          >
            <option value="Friendly">Friendly</option>
            <option value="Motivational">Motivational</option>
            <option value="Calm">Calm</option>
          </select>
        </span>
      </div>

      <button onClick={handleNewChat} style={styles.newChatBtn}>New Chat</button>
      <button onClick={handleExportChat} style={{ ...styles.newChatBtn, backgroundColor: "#2ecc71", marginLeft: "10px" }}>Export Chat</button>

      <div style={{ display: "flex", gap: "10px", margin: "10px 0" }}>
        {quickMoods.map((mood, idx) => (
          <button key={idx} style={styles.quickBtn} onClick={() => sendMessage(mood)}>{mood}</button>
        ))}
      </div>

      <div style={styles.messagesContainer}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ ...styles.message, ...(msg.sender === "user" ? styles.userMessage : styles.aiMessage) }}>
            {msg.text}
            {msg.sender === "ai" && <button style={styles.saveBtn} onClick={() => handleSaveFavorite(msg)}>💾</button>}
          </div>
        ))}
        {typing && <div style={{ fontStyle: "italic", color: "#888" }}>AI is typing...</div>}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ marginTop: "20px" }}>
        <h3>📜 Chat Sessions</h3>
        {sessions.length === 0 ? <p>No previous sessions.</p> : sessions.map((sess, idx) => (
          <div key={idx} style={{ padding: "10px", marginBottom: "5px", borderRadius: "5px", backgroundColor: "#f0f0f0", cursor: "pointer" }}
            onClick={() => continueSession(sess)}
          >
            <strong>Session {idx + 1}:</strong> {new Date(sess.timestamp).toLocaleString()} ({sess.messages.length} messages)
            {sess.closed && " ✅ Closed"}
          </div>
        ))}
      </div>

      <div style={styles.inputArea}>
        <textarea
          style={styles.input}
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={2}
        />
        <button style={styles.sendBtn} onClick={() => sendMessage()}>Send</button>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: "600px", margin: "20px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "10px", fontFamily: "Arial, sans-serif" },
  title: { textAlign: "center", marginBottom: "10px" },
  newChatBtn: { backgroundColor: "#e74c3c", color: "#fff", border: "none", padding: "8px 15px", borderRadius: "5px", cursor: "pointer", marginBottom: "10px" },
  quickBtn: { backgroundColor: "#3498db", color: "#fff", border: "none", padding: "5px 10px", borderRadius: "5px", cursor: "pointer", fontSize: "14px" },
  messagesContainer: { minHeight: "300px", maxHeight: "400px", overflowY: "auto", padding: "10px", border: "1px solid #ccc", borderRadius: "8px", marginBottom: "10px", backgroundColor: "#fff", display: "flex", flexDirection: "column" },
  message: { padding: "10px", margin: "5px 0", borderRadius: "10px", maxWidth: "80%", wordWrap: "break-word", position: "relative" },
  userMessage: { backgroundColor: "#3498db", color: "#fff", alignSelf: "flex-end", marginLeft: "auto" },
  aiMessage: { backgroundColor: "#dff9fb", color: "#2c3e50", alignSelf: "flex-start", marginRight: "auto" },
  saveBtn: { marginLeft: "10px", cursor: "pointer", background: "none", border: "none", fontSize: "16px" },
  inputArea: { display: "flex", gap: "10px" },
  input: { flex: 1, padding: "10px", fontSize: "16px", borderRadius: "8px", border: "1px solid #ccc", resize: "none" },
  sendBtn: { backgroundColor: "#3498db", color: "#fff", border: "none", padding: "10px 20px", borderRadius: "8px", cursor: "pointer" },
};

