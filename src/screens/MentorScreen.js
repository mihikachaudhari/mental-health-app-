// src/screens/MentorScreen.js
import React, { useState } from "react";

const mentors = [
  { 
    id: "M101", 
    name: "Dr. Sharma", 
    dept: "Computer Science", 
    email: "sharma@college.edu",
    assignments: [
      { title: "AI Project Report", deadline: "2025-09-30", status: "Pending" },
      { title: "Data Structures Quiz", deadline: "2025-09-25", status: "Completed" }
    ],
    meetings: [
      { date: "2025-09-28", topic: "Project Guidance" },
      { date: "2025-10-05", topic: "Mid-Sem Review" }
    ],
    progress: {
      attendance: "92%",
      assignmentsCompleted: "8/10",
      projects: "2 ongoing"
    }
  },
  { 
    id: "M102", 
    name: "Prof. Meena", 
    dept: "Mechanical", 
    email: "meena@college.edu",
    assignments: [
      { title: "Thermo Assignment", deadline: "2025-09-29", status: "Pending" },
    ],
    meetings: [
      { date: "2025-09-26", topic: "Lab Work Discussion" }
    ],
    progress: {
      attendance: "85%",
      assignmentsCompleted: "5/7",
      projects: "1 ongoing"
    }
  },
  { 
    id: "M103", 
    name: "Dr. Arjun", 
    dept: "Electrical", 
    email: "arjun@college.edu",
    assignments: [
      { title: "Circuit Analysis HW", deadline: "2025-09-27", status: "Completed" },
    ],
    meetings: [
      { date: "2025-09-25", topic: "Circuit Review" }
    ],
    progress: {
      attendance: "88%",
      assignmentsCompleted: "6/8",
      projects: "1 ongoing"
    }
  },
];

export default function MentorScreen() {
  const [mentorId, setMentorId] = useState("");
  const [selectedMentor, setSelectedMentor] = useState(null);

  const handleSearch = () => {
    const mentor = mentors.find((m) => m.id === mentorId);
    setSelectedMentor(mentor || null);
  };

  return (
    <div style={styles.container}>
      <h2>🎓 Mentor Directory</h2>
      <p>Enter your mentor's ID (given by college) to view details.</p>

      <div style={styles.searchBox}>
        <input
          type="text"
          placeholder="Enter Mentor ID (e.g., M101)"
          value={mentorId}
          onChange={(e) => setMentorId(e.target.value)}
          style={styles.input}
        />
        <button onClick={handleSearch} style={styles.button}>Search</button>
      </div>

      {selectedMentor ? (
        <div style={styles.card}>
          <h3>{selectedMentor.name}</h3>
          <p><b>ID:</b> {selectedMentor.id}</p>
          <p><b>Department:</b> {selectedMentor.dept}</p>
          <p><b>Email:</b> {selectedMentor.email}</p>

          <hr />
          <h4>📘 Assignments</h4>
          {selectedMentor.assignments.map((a, i) => (
            <p key={i}>✅ <b>{a.title}</b> - Due: {a.deadline} - Status: {a.status}</p>
          ))}

          <h4>📅 Upcoming Meetings</h4>
          {selectedMentor.meetings.map((m, i) => (
            <p key={i}>🗓 {m.date} - <b>{m.topic}</b></p>
          ))}

          <h4>📊 Progress</h4>
          <p><b>Attendance:</b> {selectedMentor.progress.attendance}</p>
          <p><b>Assignments Completed:</b> {selectedMentor.progress.assignmentsCompleted}</p>
          <p><b>Projects:</b> {selectedMentor.progress.projects}</p>
        </div>
      ) : (
        mentorId && <p style={{ color: "red" }}>❌ No mentor found with this ID.</p>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "20px",
    textAlign: "center",
  },
  searchBox: {
    marginBottom: "20px",
  },
  input: {
    padding: "10px",
    width: "250px",
    marginRight: "10px",
    border: "1px solid #ccc",
    borderRadius: "5px",
  },
  button: {
    padding: "10px 15px",
    backgroundColor: "#3498db",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },
  card: {
    marginTop: "20px",
    padding: "15px",
    border: "1px solid #ccc",
    borderRadius: "8px",
    backgroundColor: "#f9f9f9",
    display: "inline-block",
    textAlign: "left",
  },
};
