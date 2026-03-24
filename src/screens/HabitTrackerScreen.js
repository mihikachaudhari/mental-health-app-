// src/screens/HabitTrackerScreen.js
import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";

const defaultHabits = [
  { id: 1, name: "Drink 8 glasses of water", category: "Health", completed: false, streak: 0 },
  { id: 2, name: "Meditate 10 minutes", category: "Mindfulness", completed: false, streak: 0 },
  { id: 3, name: "Journal writing", category: "Personal Growth", completed: false, streak: 0 },
  { id: 4, name: "Exercise 30 minutes", category: "Health", completed: false, streak: 0 },
];

export default function HabitTrackerScreen() {
  const [habits, setHabits] = useState([]);
  const [history, setHistory] = useState([]);
  const [newHabit, setNewHabit] = useState("");
  const [category, setCategory] = useState("General");
  const [rewardPoints, setRewardPoints] = useState(0);

  // Load habits and history
  useEffect(() => {
    const storedHabits = Cookies.get("habitTracker");
    const storedHistory = Cookies.get("habitHistory");
    const storedPoints = Cookies.get("habitRewardPoints");
    if (storedHabits) setHabits(JSON.parse(storedHabits));
    else setHabits(defaultHabits);

    if (storedHistory) setHistory(JSON.parse(storedHistory));
    if (storedPoints) setRewardPoints(parseInt(storedPoints));
  }, []);

  // Toggle habit completion
  const toggleHabit = (id) => {
    const updated = habits.map((h) => {
      if (h.id === id) {
        const completed = !h.completed;
        const streak = completed ? (h.streak + 1) : 0;
        if (completed) addReward(5); // 5 points per habit
        return { ...h, completed, streak };
      }
      return h;
    });
    setHabits(updated);
    Cookies.set("habitTracker", JSON.stringify(updated), { expires: 365 });
    saveHistory(updated);
  };

  // Save daily history
  const saveHistory = (updatedHabits) => {
    const today = new Date().toLocaleDateString();
    const entry = { date: today, habits: updatedHabits.map(h => ({ name: h.name, completed: h.completed })) };
    const updatedHistory = [entry, ...history.filter(h => h.date !== today)]; // avoid duplicates
    setHistory(updatedHistory);
    Cookies.set("habitHistory", JSON.stringify(updatedHistory), { expires: 365 });
  };

  // Add reward points
  const addReward = (points) => {
    const updatedPoints = rewardPoints + points;
    setRewardPoints(updatedPoints);
    Cookies.set("habitRewardPoints", updatedPoints, { expires: 365 });
  };

  // Reset habits for the day
  const resetHabits = () => {
    if (window.confirm("Reset all habits for today?")) {
      const reset = habits.map((h) => ({ ...h, completed: false }));
      setHabits(reset);
      Cookies.set("habitTracker", JSON.stringify(reset), { expires: 365 });
    }
  };

  // Add custom habit
  const addCustomHabit = () => {
    if (!newHabit.trim()) return alert("Enter a habit name!");
    const habit = {
      id: Date.now(),
      name: newHabit,
      category,
      completed: false,
      streak: 0
    };
    const updated = [habit, ...habits];
    setHabits(updated);
    setNewHabit("");
    Cookies.set("habitTracker", JSON.stringify(updated), { expires: 365 });
  };

  // Prepare chart data (last 7 days)
  const chartData = history.slice(0, 7).reverse().map((h) => {
    const completedCount = h.habits.filter(hb => hb.completed).length;
    return { date: h.date, completed: completedCount };
  });

  return (
    <div style={styles.container}>
      <h2>✅ Daily Habit Tracker</h2>
      <p>Track your healthy habits and earn rewards!</p>
      <p>🎁 Reward Points: {rewardPoints}</p>

      {/* Add Custom Habit */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="New Habit"
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
          style={styles.input}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} style={styles.select}>
          <option>General</option>
          <option>Health</option>
          <option>Mindfulness</option>
          <option>Personal Growth</option>
          <option>Work</option>
        </select>
        <button onClick={addCustomHabit} style={styles.addBtn}>Add Habit</button>
      </div>

      {/* Habit List */}
      <div style={styles.habitList}>
        {habits.map((habit) => (
          <div key={habit.id} style={styles.habitCard}>
            <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={habit.completed}
                onChange={() => toggleHabit(habit.id)}
                style={{ marginRight: "10px", width: "18px", height: "18px" }}
              />
              <span style={{ textDecoration: habit.completed ? "line-through" : "none" }}>
                {habit.name} ({habit.category}) | Streak: {habit.streak}
              </span>
            </label>
          </div>
        ))}
      </div>

      <button style={styles.resetBtn} onClick={resetHabits}>Reset Habits</button>

      {/* Progress Chart */}
      {chartData.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <h3>Last 7 Days Completion</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, habits.length]} ticks={[...Array(habits.length + 1).keys()]} />
              <Tooltip />
              <Line type="monotone" dataKey="completed" stroke="#2ecc71" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "700px",
    margin: "20px auto",
    padding: "20px",
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#f5f6fa",
    borderRadius: "10px",
    border: "1px solid #ccc",
  },
  input: { padding: "8px", fontSize: "16px", borderRadius: "5px", marginRight: "10px" },
  select: { padding: "8px", fontSize: "16px", borderRadius: "5px", marginRight: "10px" },
  addBtn: { padding: "8px 15px", backgroundColor: "#3498db", color: "#fff", border: "none", borderRadius: "5px", cursor: "pointer" },
  habitList: { marginTop: "20px" },
  habitCard: { padding: "10px", margin: "8px 0", borderRadius: "8px", backgroundColor: "#dff9fb", display: "flex", alignItems: "center" },
  resetBtn: { marginTop: "20px", padding: "10px 20px", backgroundColor: "#e74c3c", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" },
};
