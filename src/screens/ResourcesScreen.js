import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";

const initialResources = [
  { id: 1, category: "Meditation", title: "Guided Meditation Video", link: "https://www.youtube.com/watch?v=inpok4MKVLM" },
  { id: 2, category: "Self-Care", title: "10 Self-Care Tips", link: "https://www.healthline.com/health/self-care-tips" },
  { id: 3, category: "Mental Health Tips", title: "How to Manage Anxiety", link: "https://www.verywellmind.com/anxiety-management-tips-4147315" },
  { id: 4, category: "Books", title: "The Power of Now", link: "https://www.amazon.com/Power-Now-Guide-Spiritual-Enlightenment/dp/1577314808" },
  { id: 5, category: "Podcasts", title: "The Happiness Lab", link: "https://www.happinesslab.fm/" },
  { id: 6, category: "Articles", title: "Mindfulness for Beginners", link: "https://www.mindful.org/meditation/mindfulness-getting-started/" },
  { id: 7, category: "Meditation", title: "10-Minute Daily Meditation", link: "https://www.youtube.com/watch?v=inpok4MKVLM" },
];

export default function ResourcesScreen() {
  const [resources] = useState(initialResources);
  const [favorites, setFavorites] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  useEffect(() => {
    const storedFavorites = Cookies.get("favoriteResources");
    const storedCompleted = Cookies.get("completedResources");
    if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
    if (storedCompleted) setCompleted(JSON.parse(storedCompleted));
  }, []);

  const toggleFavorite = (id) => {
    let updated = favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id];
    setFavorites(updated);
    Cookies.set("favoriteResources", JSON.stringify(updated), { expires: 365 });
  };

  const toggleCompleted = (id) => {
    let updated = completed.includes(id) ? completed.filter(c => c !== id) : [...completed, id];
    setCompleted(updated);
    Cookies.set("completedResources", JSON.stringify(updated), { expires: 365 });
  };

  const filteredResources = resources.filter((res) => {
    const matchesCategory = filterCategory === "All" || res.category === filterCategory;
    const matchesSearch = res.title.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ["All", ...new Set(resources.map((res) => res.category))];

  return (
    <div style={styles.container}>
      <h2>Mental Health Resources 📚</h2>
      <div style={{ marginBottom: "15px" }}>
        <input
          type="text"
          placeholder="Search resources..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: "5px 10px", marginRight: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ padding: "5px 10px", borderRadius: "5px" }}>
          {categories.map((cat, idx) => <option key={idx} value={cat}>{cat}</option>)}
        </select>
      </div>

      {filteredResources.map((res) => (
        <div key={res.id} style={{ ...styles.card, opacity: completed.includes(res.id) ? 0.6 : 1 }}>
          <div style={styles.info}>
            <h3>{res.title}</h3>
            <p>Category: {res.category}</p>
          </div>
          <div style={styles.actions}>
            <a href={res.link} target="_blank" rel="noopener noreferrer" style={styles.link}>Visit</a>
            <button style={styles.favBtn} onClick={() => toggleFavorite(res.id)}>
              {favorites.includes(res.id) ? "★" : "☆"}
            </button>
            <button style={styles.completedBtn} onClick={() => toggleCompleted(res.id)}>
              {completed.includes(res.id) ? "✅ Completed" : "Mark Completed"}
            </button>
          </div>
        </div>
      ))}

      <h3>Favorites ⭐</h3>
      {favorites.length === 0 ? <p>No favorites yet.</p> : (
        resources.filter(res => favorites.includes(res.id)).map(res => (
          <div key={res.id} style={styles.card}>
            <div style={styles.info}>
              <h3>{res.title}</h3>
              <p>Category: {res.category}</p>
            </div>
            <div style={styles.actions}>
              <a href={res.link} target="_blank" rel="noopener noreferrer" style={styles.link}>Visit</a>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: "700px", margin: "20px auto", padding: "20px", fontFamily: "Arial, sans-serif" },
  card: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px",
    margin: "10px 0",
    borderRadius: "10px",
    backgroundColor: "#f0f8ff",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  info: { maxWidth: "60%" },
  actions: { display: "flex", alignItems: "center", gap: "10px" },
  link: { textDecoration: "none", color: "#3498db", fontWeight: "bold" },
  favBtn: { padding: "5px 10px", border: "none", borderRadius: "5px", cursor: "pointer", fontSize: "18px", backgroundColor: "transparent" },
  completedBtn: { padding: "5px 10px", border: "none", borderRadius: "5px", cursor: "pointer", backgroundColor: "#2ecc71", color: "#fff", fontSize: "14px" },
};
