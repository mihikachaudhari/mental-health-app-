// src/screens/AppointmentScreen.js
import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import emailjs from "emailjs-com";

// Firebase v9 modular imports
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs, query, where, deleteDoc, doc } from "firebase/firestore";

// --- Firebase Config (Replace with your actual project values) ---
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- Sample Mentors ---
const mentors = [
  { id: 1, name: "Dr. Priya Sharma", email: "priya.mentor@college.edu" },
  { id: 2, name: "Prof. Rajesh Kumar", email: "rajesh.mentor@college.edu" },
  { id: 3, name: "Ms. Ananya Gupta", email: "ananya.mentor@college.edu" },
  { id: 4, name: "Mr. Amit Singh", email: "amit.singh@college.edu" },  // real mentor
  { id: 5, name: "Dr. Neha Mehta", email: "neha.mehta@college.edu" }, // real mentor
];

export default function AppointmentScreen() {
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [date, setDate] = useState(null);
  const [student, setStudent] = useState({ name: "", email: "" });
  const [status, setStatus] = useState("");
  const [bookedSlots, setBookedSlots] = useState([]);
  const [viewEmail, setViewEmail] = useState("");

  // Load booked slots for selected mentor
  useEffect(() => {
    if (!selectedMentor) return;

    const fetchSlots = async () => {
      const q = query(collection(db, "appointments"), where("mentorId", "==", selectedMentor.id));
      const snapshot = await getDocs(q);
      setBookedSlots(snapshot.docs.map((doc) => new Date(doc.data().appointment_date)));
    };
    fetchSlots();
  }, [selectedMentor]);

  const handleChange = (e) => {
    setStudent({ ...student, [e.target.name]: e.target.value });
  };

  const bookAppointment = async (e) => {
    e.preventDefault();
    if (!selectedMentor || !date) return setStatus("❌ Select mentor and date/time");

    const appointmentData = {
      mentorId: selectedMentor.id,
      mentorName: selectedMentor.name,
      mentorEmail: selectedMentor.email,
      studentName: student.name,
      studentEmail: student.email,
      appointment_date: date.toString(),
    };

    // Save to Firestore
    await addDoc(collection(db, "appointments"), appointmentData);

    // Send Email to mentor
    emailjs.send(
      "your_service_id",          // EmailJS service ID
      "your_template_id",         // EmailJS template ID
      {
        mentor_name: selectedMentor.name,
        mentor_email: selectedMentor.email,
        student_name: student.name,
        student_email: student.email,
        appointment_date: date.toString(),
      },
      "your_public_key"           // EmailJS public key
    );

    setStatus(`✅ Appointment booked with ${selectedMentor.name}`);
  };

  const fetchAppointments = async () => {
    if (!viewEmail) return;
    const q = query(collection(db, "appointments"), where("studentEmail", "==", viewEmail));
    const snapshot = await getDocs(q);
    setBookedSlots(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
  };

  const cancelAppointment = async (id) => {
    await deleteDoc(doc(db, "appointments", id));
    setBookedSlots(bookedSlots.filter((appt) => appt.id !== id));
    setStatus("❌ Appointment cancelled");
  };

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", padding: "20px", background: "#f5f6fa", borderRadius: "10px" }}>
      <h2>Book Appointment with Mentor</h2>

      {/* Mentor selection */}
      <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
        {mentors.map((mentor) => (
          <div
            key={mentor.id}
            onClick={() => setSelectedMentor(mentor)}
            style={{
              flex: "1 1 30%",
              padding: "15px",
              borderRadius: "10px",
              border: selectedMentor?.id === mentor.id ? "2px solid #3498db" : "1px solid #ccc",
              cursor: "pointer",
              background: "#fff"
            }}
          >
            <h3>{mentor.name}</h3>
            <p>{mentor.email}</p>
          </div>
        ))}
      </div>

      {selectedMentor && (
        <form onSubmit={bookAppointment} style={{ marginTop: "20px" }}>
          <h3>Booking with: {selectedMentor.name}</h3>
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={student.name}
            onChange={handleChange}
            required
            style={styles.input}
          />
          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={student.email}
            onChange={handleChange}
            required
            style={styles.input}
          />

          <DatePicker
            selected={date}
            onChange={(d) => setDate(d)}
            showTimeSelect
            dateFormat="Pp"
            placeholderText="Select date & time"
            className="datepicker"
            excludeDates={bookedSlots}
          />

          <button type="submit" style={styles.button}>Book Appointment</button>
        </form>
      )}

      {status && <p style={{ marginTop: "15px" }}>{status}</p>}

      <hr style={{ margin: "30px 0" }} />

      <h2>View My Appointments</h2>
      <input
        type="email"
        placeholder="Enter your email"
        value={viewEmail}
        onChange={(e) => setViewEmail(e.target.value)}
        style={styles.input}
      />
      <button onClick={fetchAppointments} style={styles.button}>View Appointments</button>

      <ul style={{ listStyle: "none", padding: 0, marginTop: "20px" }}>
        {bookedSlots.map((appt) => (
          <li key={appt.id} style={styles.card}>
            <h4>{appt.mentorName}</h4>
            <p>Date: {new Date(appt.appointment_date).toLocaleString()}</p>
            <button onClick={() => cancelAppointment(appt.id)} style={styles.cancelButton}>Cancel</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const styles = {
  input: { width: "100%", padding: "10px", margin: "10px 0", borderRadius: "8px", border: "1px solid #ccc" },
  button: { padding: "10px 20px", background: "#2ecc71", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" },
  cancelButton: { padding: "8px 15px", background: "#e74c3c", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" },
  card: { background: "#fff", padding: "15px", borderRadius: "10px", marginBottom: "10px", boxShadow: "0px 2px 5px rgba(0,0,0,0.1)" }
};
