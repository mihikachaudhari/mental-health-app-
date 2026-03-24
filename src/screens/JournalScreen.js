// src/screens/EnhancedJournalScreen.js
import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import Sentiment from "sentiment"; // npm install sentiment

const moods = ["Happy", "Sad", "Angry", "Tired", "Calm"];
const tags = ["Work", "Family", "Health", "Personal Growth", "Other"];
const moodColors = { Happy: "#2ecc71", Sad: "#e67e22", Angry: "#e74c3c", Tired: "#3498db", Calm: "#9b59b6" };

export default function EnhancedJournalScreen() {
  const [entries, setEntries] = useState([]);
  const [text, setText] = useState("");
  const [mood, setMood] = useState("Happy");
  const [tag, setTag] = useState("Other");
  const [editIndex, setEditIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [favorites, setFavorites] = useState([]);
  const sentimentAnalyzer = new Sentiment();

  // Load entries on mount
  useEffect(() => {
    const stored = Cookies.get("journalEntries");
    if (stored) setEntries(JSON.parse(stored));

    const fav = Cookies.get("journalFavorites");
    if (fav) setFavorites(JSON.parse(fav));
  }, []);

  const saveEntries = (newEntries) => {
    setEntries(newEntries);
    Cookies.set("journalEntries", JSON.stringify(newEntries), { expires: 365 });
  };

  const saveFavorites = (newFavs) => {
    setFavorites(newFavs);
    Cookies.set("journalFavorites", JSON.stringify(newFavs), { expires: 365 });
  };

  const handleAddOrUpdate = () => {
    if (!text.trim()) return alert("Write something first!");
    const sentimentScore = sentimentAnalyzer.analyze(text).score;
    const newEntry = { text, mood, tag, date: new Date().toLocaleString(), sentimentScore };

    let updated;
    if (editIndex !== null) {
      updated = [...entries];
      updated[editIndex] = newEntry;
      setEditIndex(null);
    } else {
      updated = [newEntry, ...entries];
    }

    saveEntries(updated);
    setText(""); setMood("Happy"); setTag("Other");
  };

  const handleEdit = (index) => {
    setText(entries[index].text);
    setMood(entries[index].mood);
    setTag(entries[index].tag);
    setEditIndex(index);
  };

  const handleDelete = (index) => {
    if (window.confirm("Delete this entry?")) {
      const updated = entries.filter((_, i) => i !== index);
      saveEntries(updated);
      saveFavorites(favorites.filter((i) => i !== index));
    }
  };

  const handleFavorite = (index) => {
    const updated = favorites.includes(index)
      ? favorites.filter((i) => i !== index)
      : [...favorites, index];
    saveFavorites(updated);
  };

  const handleExport = () => {
    if (entries.length === 0) return alert("No entries!");
    const content = entries.map(e => `[${e.date} | ${e.mood} | ${e.tag}] ${e.text}`).join("\n\n");
    const blob = new Blob([content], { type: "text/plain" });
    const link = document.createElement("a");
    link.download = "journal_entries.txt";
    link.href = URL.createObjectURL(blob);
    link.click();
  };

  // Mood analytics for pie chart
  const moodStats = moods.map((m) => ({
    name: m,
    value: entries.filter(e => e.mood === m).length,
  }));

  // Filtered entries for search
  const filteredEntries = entries.filter(e =>
    e.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.mood.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.tag.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.container}>
      <h2>📓 Enhanced Journal</h2>

      <div style={styles.inputSection}>
        <textarea
          rows={4}
          placeholder="Write your thoughts..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={styles.textarea}
        />
        <div style={{ marginTop: 10 }}>
          <label>Mood: </label>
          <select value={mood} onChange={(e) => setMood(e.target.value)} style={styles.select}>
            {moods.map((m, idx) => <option key={idx} value={m}>{m}</option>)}
          </select>

          <label style={{ marginLeft: 20 }}>Tag: </label>
          <select value={tag} onChange={(e) => setTag(e.target.value)} style={styles.select}>
            {tags.map((t, idx) => <option key={idx} value={t}>{t}</option>)}
          </select>
        </div>

        <button onClick={handleAddOrUpdate} style={styles.saveBtn}>
          {editIndex !== null ? "Update Entry" : "Add Entry"}
        </button>
        <button onClick={handleExport} style={{ ...styles.saveBtn, backgroundColor: "#2ecc71", marginLeft: 10 }}>
          Export All
        </button>
      </div>

      <div style={{ marginTop: 20 }}>
        <label>Search: </label>
        <input
          type="text"
          placeholder="Search by text, mood, or tag"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: 5, fontSize: 14, width: "300px", marginLeft: 10 }}
        />
      </div>

      <h3 style={{ marginTop: 20 }}>Mood Analytics</h3>
      <PieChart width={400} height={250}>
        <Pie
          data={moodStats}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={80}
          label
        >
          {moodStats.map((entry, index) => (
            <Cell key={index} fill={moodColors[entry.name]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>

      <h3 style={{ marginTop: 20 }}>Your Entries</h3>
      {filteredEntries.length === 0 ? <p>No entries found.</p> : (
        filteredEntries.map((entry, idx) => (
          <div key={idx} style={{
            ...styles.entryCard,
            border: favorites.includes(idx) ? `2px solid gold` : "1px solid #ccc"
          }}>
            <div style={{ marginBottom: 5 }}>
              <strong>{entry.mood}</strong> | {entry.date} | <em>{entry.tag}</em>
            </div>
            <div>{entry.text}</div>
            <div style={{ marginTop: 5 }}>
              <button onClick={() => handleEdit(idx)} style={styles.entryBtn}>Edit</button>
              <button onClick={() => handleDelete(idx)} style={{ ...styles.entryBtn, backgroundColor: "#e74c3c" }}>Delete</button>
              <button onClick={() => handleFavorite(idx)} style={{ ...styles.entryBtn, backgroundColor: "#f1c40f" }}>
                {favorites.includes(idx) ? "★ Unfavorite" : "☆ Favorite"}
              </button>
            </div>
            <div style={{ fontSize: 12, marginTop: 5 }}>Sentiment score: {entry.sentimentScore}</div>
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: "800px", margin: "20px auto", padding: "20px", fontFamily: "Arial, sans-serif" },
  inputSection: { marginBottom: 20 },
  textarea: { width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ccc", fontSize: 16 },
  select: { marginLeft: 10, padding: 5, fontSize: 14, borderRadius: 5 },
  saveBtn: { marginTop: 10, padding: "8px 15px", border: "none", borderRadius: 5, backgroundColor: "#3498db", color: "#fff", cursor: "pointer" },
  entryCard: { padding: 10, marginBottom: 10, borderRadius: 8, backgroundColor: "#f0f8ff", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" },
  entryBtn: { marginRight: 10, padding: "5px 10px", border: "none", borderRadius: 5, backgroundColor: "#3498db", color: "#fff", cursor: "pointer" },
};

