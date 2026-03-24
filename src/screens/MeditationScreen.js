import React, { useState, useEffect, useRef, useCallback } from "react";
import Cookies from "js-cookie";

// Meditation types and their steps
const meditationTypes = [
  {
    name: "Breathing Meditation",
    steps: ["Inhale deeply 🌬️", "Hold your breath 🛑", "Exhale slowly 🌊", "Repeat 5 times 🔁"],
    defaultSound: "/sounds/relaxing-meditation.mp3",
  },
  {
    name: "Body Scan Meditation",
    steps: ["Focus on your feet 👣", "Focus on your legs 🦵", "Focus on your torso 🧍", "Focus on your arms 💪", "Focus on your head 🧠"],
    defaultSound: "/sounds/rain.mp3",
  },
  {
    name: "Mindfulness Meditation",
    steps: ["Notice your thoughts 💭", "Focus on sounds around you 🔊", "Observe your breathing 🫁", "Let go of judgments 🙏"],
    defaultSound: "/sounds/ocean.mp3",
  },
  {
    name: "Gratitude Meditation",
    steps: ["Think of 3 things you are thankful for 🙏", "Visualize them clearly 🖼️", "Feel gratitude in your heart ❤️"],
    defaultSound: "/sounds/relaxing-meditation.mp3",
  },
  {
    name: "Visualization Meditation",
    steps: ["Visualize a calm beach 🏖️", "Imagine a peaceful forest 🌳", "Picture yourself happy 😄", "Relax deeply 😌"],
    defaultSound: "/sounds/ocean.mp3",
  },
  {
    name: "Mantra Meditation",
    steps: ["Repeat your mantra silently 🕉️", "Sync mantra with your breath 🫁", "Focus on the sound 🔊", "Let thoughts drift away 🌬️"],
    defaultSound: "/sounds/relaxing-meditation.mp3",
  },
  {
    name: "Quick Stress Relief",
    steps: ["Take a deep breath 🌬️", "Release tension from shoulders 💆", "Focus on present moment 🧘", "Smile gently 🙂"],
    defaultSound: "/sounds/rain.mp3",
  },
  {
    name: "Sleep Meditation",
    steps: ["Lie down comfortably 🛌", "Breathe slowly 🌙", "Visualize a calm scene 🌅", "Drift into sleep 😴"],
    defaultSound: "/sounds/ocean.mp3",
  },
];

const sounds = [
  { name: "Rain", src: "/sounds/rain.mp3" },
  { name: "Ocean", src: "/sounds/ocean.mp3" },
  { name: "Meditation Music", src: "/sounds/relaxing-meditation.mp3" },
];

export default function MeditationScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isMeditating, setIsMeditating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [stepDuration, setStepDuration] = useState(5000);
  const [history, setHistory] = useState([]);
  const [selectedSound, setSelectedSound] = useState(sounds[0].src);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [selectedMeditation, setSelectedMeditation] = useState(meditationTypes[0]);

  const timerRef = useRef(null);
  const audioRef = useRef(null);
  const sessionStartRef = useRef(null);

  // Load meditation history
  useEffect(() => {
    const storedHistory = Cookies.get("meditationHistory");
    if (storedHistory) setHistory(JSON.parse(storedHistory));
  }, []);

  // Speak step
  const speak = (text) => {
    if (!voiceEnabled) return;
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleStop = useCallback(() => {
    setIsMeditating(false);
    setIsPaused(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    window.speechSynthesis.cancel();

    const sessionEnd = new Date();
    const duration = Math.round((sessionEnd - sessionStartRef.current) / 1000);
    const today = sessionEnd.toLocaleString();

    const updatedHistory = [
      {
        date: today,
        meditationType: selectedMeditation.name,
        stepsCompleted: currentStep,
        duration,
      },
      ...history,
    ];
    setHistory(updatedHistory);
    Cookies.set("meditationHistory", JSON.stringify(updatedHistory), { expires: 365 });

    setCurrentStep(0);
  }, [currentStep, history, selectedMeditation]);

  useEffect(() => {
    if (isMeditating && !isPaused && currentStep < selectedMeditation.steps.length) {
      speak(selectedMeditation.steps[currentStep]);
      timerRef.current = setTimeout(() => setCurrentStep((s) => s + 1), stepDuration);
      return () => clearTimeout(timerRef.current);
    } else if (currentStep >= selectedMeditation.steps.length && isMeditating) {
      handleStop();
      alert("Meditation session completed ✅");
    }
  }, [isMeditating, isPaused, currentStep, stepDuration, handleStop, voiceEnabled, selectedMeditation]);

  const handleStart = () => {
    setIsMeditating(true);
    setIsPaused(false);
    setCurrentStep(0);
    sessionStartRef.current = new Date();
    if (audioRef.current && audioRef.current.canPlayType("audio/mpeg")) {
      audioRef.current.play().catch((err) => console.warn("Audio play failed:", err));
    }
  };

  const handlePause = () => {
    setIsPaused(true);
    if (audioRef.current) audioRef.current.pause();
    clearTimeout(timerRef.current);
    window.speechSynthesis.cancel();
  };

  const handleResume = () => {
    setIsPaused(false);
    if (audioRef.current) audioRef.current.play();
  };

  const progressPercent = (currentStep / selectedMeditation.steps.length) * 100;

  return (
    <div style={styles.container}>
      <h2>Meditation 🧘‍♂️</h2>

      {!isMeditating && (
        <>
          <div style={{ marginBottom: 10 }}>
            <label>Select Meditation Type: </label>
            <select
              value={selectedMeditation.name}
              onChange={(e) => {
                const meditation = meditationTypes.find(m => m.name === e.target.value);
                setSelectedMeditation(meditation);
                setSelectedSound(meditation.defaultSound);
              }}
            >
              {meditationTypes.map((m, idx) => (
                <option key={idx} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label>Select Sound: </label>
            <select value={selectedSound} onChange={(e) => setSelectedSound(e.target.value)}>
              {sounds.map((s, idx) => <option key={idx} value={s.src}>{s.name}</option>)}
            </select>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label>Step Duration (seconds): </label>
            <input
              type="number"
              value={stepDuration / 1000}
              onChange={(e) => setStepDuration(e.target.value * 1000)}
              min={1}
            />
          </div>

          <div style={{ marginBottom: 15 }}>
            <label>
              <input
                type="checkbox"
                checked={voiceEnabled}
                onChange={() => setVoiceEnabled(!voiceEnabled)}
                style={{ marginRight: 5 }}
              />
              Voice Guidance
            </label>
          </div>

          <button style={styles.startBtn} onClick={handleStart}>Start Meditation</button>
        </>
      )}

      {isMeditating && (
        <div style={styles.meditationArea}>
          <audio ref={audioRef} src={selectedSound} loop />
          <p style={styles.stepText}>{selectedMeditation.steps[currentStep]}</p>
          <div style={styles.progressBarContainer}>
            <div style={{ ...styles.progressBar, width: `${progressPercent}%` }} />
          </div>
          {!isPaused ? (
            <button style={styles.pauseBtn} onClick={handlePause}>Pause</button>
          ) : (
            <button style={styles.resumeBtn} onClick={handleResume}>Resume</button>
          )}
          <button style={styles.stopBtn} onClick={handleStop}>Stop</button>
        </div>
      )}

      <h3>Meditation History</h3>
      <div style={styles.history}>
        {history.length === 0 ? <p>No sessions yet.</p> : (
          history.map((item, idx) => (
            <div key={idx} style={styles.historyItem}>
              {item.date} | {item.meditationType} | Steps: {item.stepsCompleted} | Duration: {item.duration}s
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: 600, margin: "20px auto", padding: 20, borderRadius: 10, backgroundColor: "#f0f8ff", fontFamily: "Arial, sans-serif", textAlign: "center" },
  startBtn: { padding: "12px 20px", fontSize: 18, borderRadius: 10, backgroundColor: "#3498db", color: "#fff", border: "none", cursor: "pointer", margin: 10 },
  meditationArea: { marginTop: 20 },
  stepText: { fontSize: 20, margin: "20px 0" },
  progressBarContainer: { width: "100%", height: 12, backgroundColor: "#ddd", borderRadius: 6, overflow: "hidden", marginBottom: 20 },
  progressBar: { height: "100%", backgroundColor: "#2ecc71", transition: "width 0.5s ease" },
  pauseBtn: { padding: "10px 15px", marginRight: 10, fontSize: 16, borderRadius: 8, backgroundColor: "#f1c40f", color: "#fff", border: "none", cursor: "pointer" },
  resumeBtn: { padding: "10px 15px", marginRight: 10, fontSize: 16, borderRadius: 8, backgroundColor: "#2ecc71", color: "#fff", border: "none", cursor: "pointer" },
  stopBtn: { padding: "10px 15px", fontSize: 16, borderRadius: 8, backgroundColor: "#e74c3c", color: "#fff", border: "none", cursor: "pointer" },
  history: { marginTop: 20, textAlign: "left" },
  historyItem: { padding: "5px 10px", backgroundColor: "#fff", borderRadius: 5, marginBottom: 5, boxShadow: "0px 1px 3px rgba(0,0,0,0.1)" },
};
