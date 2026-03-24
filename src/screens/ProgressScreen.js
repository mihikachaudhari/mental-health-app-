// src/screens/ProgressScreen.js
import React, { useEffect, useState } from "react";

export default function ProgressScreen() {
  const [completedAssignments, setCompletedAssignments] = useState({});
  const [allAssignments, setAllAssignments] = useState({});
  const [notes, setNotes] = useState({});

  useEffect(() => {
    const savedCompleted = JSON.parse(localStorage.getItem("completedAssignments")) || {};
    setCompletedAssignments(savedCompleted);

    const savedAssignments = JSON.parse(localStorage.getItem("allAssignments")) || {};
    setAllAssignments(savedAssignments);

    const savedNotes = JSON.parse(localStorage.getItem("assignmentNotes")) || {};
    setNotes(savedNotes);
  }, []);

  // Save notes to localStorage
  const handleNoteChange = (mentorId, assignment, text) => {
    const updated = { ...notes };
    if (!updated[mentorId]) updated[mentorId] = {};
    updated[mentorId][assignment] = text;
    setNotes(updated);
    localStorage.setItem("assignmentNotes", JSON.stringify(updated));
  };

  // Check if deadline is soon (within 7 days)
  const isDeadlineSoon = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = (due - today) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 7;
  };

  // Export progress as plain text (could also be PDF later)
  const handleExport = () => {
    let text = "📖 My Progress Report\n\n";
    Object.entries(allAssignments).forEach(([mentorId, assignments]) => {
      text += `Mentor: ${mentorId}\n`;
      assignments.forEach((a) => {
        const done = completedAssignments[mentorId]?.includes(a.title);
        text += `${done ? "✅" : "❌"} ${a.title} (Due: ${a.due})\n`;
      });
      text += "\n";
    });

    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "progress_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.container}>
      <h2>📖 My Progress Dashboard</h2>

      {Object.keys(allAssignments).length === 0 ? (
        <p>No assignments found. Go to Mentor page first.</p>
      ) : (
        Object.entries(allAssignments).map(([mentorId, assignments]) => {
          const completed = completedAssignments[mentorId] || [];
          const total = assignments.length;
          const done = completed.length;
          const percentage = Math.round((done / total) * 100);

          // Badge Example
          let badge = "";
          if (percentage === 100) badge = "🏆 All Tasks Completed!";
          else if (done >= 3) badge = "⭐ Good Progress!";
          else if (done > 0) badge = "🔥 Keep Going!";

          return (
            <div key={mentorId} style={styles.card}>
              <h3>Mentor: {mentorId}</h3>
              <div style={styles.progressBar}>
                <div style={{ ...styles.progressFill, width: `${percentage}%` }}></div>
              </div>
              <p>{percentage}% completed {badge}</p>

              <ul style={{ listStyle: "none", padding: 0 }}>
                {assignments.map((a, idx) => {
                  const isCompleted = completed.includes(a.title);
                  const soon = isDeadlineSoon(a.due);

                  return (
                    <li key={idx} style={{ marginBottom: "15px" }}>
                      <span style={{ color: isCompleted ? "green" : "black" }}>
                        {isCompleted ? "✅" : "❌"} <b>{a.title}</b> (Due: {a.due})
                      </span>
                      {soon && !isCompleted && (
                        <span style={{ color: "red", marginLeft: "10px" }}>
                          ⏰ Due Soon!
                        </span>
                      )}

                      {/* Notes */}
                      <div>
                        <textarea
                          placeholder="Add notes..."
                          value={notes[mentorId]?.[a.title] || ""}
                          onChange={(e) =>
                            handleNoteChange(mentorId, a.title, e.target.value)
                          }
                          style={styles.textarea}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })
      )}

      {/* Export Button */}
      <button onClick={handleExport} style={styles.exportButton}>
        📥 Export Progress
      </button>
    </div>
  );
}

const styles = {
  container: { padding: "20px", textAlign: "center" },
  card: {
    margin: "15px auto",
    padding: "15px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
    width: "400px",
    textAlign: "left",
  },
  progressBar: {
    width: "100%",
    backgroundColor: "#ddd",
    borderRadius: "8px",
    overflow: "hidden",
    height: "15px",
    marginBottom: "5px",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#3498db",
  },
  textarea: {
    width: "100%",
    marginTop: "5px",
    padding: "5px",
    borderRadius: "5px",
    border: "1px solid #ccc",
  },
  exportButton: {
    marginTop: "20px",
    padding: "10px 20px",
    backgroundColor: "#27ae60",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
};
