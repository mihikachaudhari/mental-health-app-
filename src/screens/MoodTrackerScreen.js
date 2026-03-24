import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import Cookies from "js-cookie";
import Sentiment from "sentiment";
import * as faceapi from "face-api.js";

const sentiment = new Sentiment();

const moods = [
  { emoji: "😄", label: "Happy", value: 5, color: "#2ecc71" },
  { emoji: "😐", label: "Neutral", value: 3, color: "#f1c40f" },
  { emoji: "😔", label: "Sad", value: 2, color: "#e67e22", suggestMeditation: true },
  { emoji: "😡", label: "Angry", value: 1, color: "#e74c3c", suggestMeditation: true },
  { emoji: "😴", label: "Tired", value: 2, color: "#3498db" },
];

export default function MoodTracker() {
  const navigate = useNavigate();
  const videoRef = useRef();
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const [streak, setStreak] = useState(0);
  const [showMeditationPrompt, setShowMeditationPrompt] = useState(false);
  const [toast, setToast] = useState({ message: "", visible: false });
  const [userText, setUserText] = useState("");
  const [listening, setListening] = useState(false);
  const [lastFaceMood, setLastFaceMood] = useState(null);
  const [faceEmoji, setFaceEmoji] = useState(null);

  // ---------------- Load History & Models ----------------
  useEffect(() => {
    const history = Cookies.get("moodHistory");
    if (history) {
      try {
        const parsedHistory = JSON.parse(history).filter(item => item && item.date);
        setMoodHistory(parsedHistory);
        calculateStreak(parsedHistory);
      } catch {
        setMoodHistory([]);
      }
    }

    const loadModels = async () => {
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      await faceapi.nets.faceExpressionNet.loadFromUri("/models");
      startVideo();
    };

    const startVideo = () => {
      navigator.mediaDevices
        .getUserMedia({ video: true })
        .then(stream => { if(videoRef.current) videoRef.current.srcObject = stream; })
        .catch(err => console.error("Webcam error:", err));
    };

    loadModels();
  }, []);

  // ---------------- Mood Logic ----------------
  const calculateStreak = (history) => {
    if (!history || history.length === 0) return setStreak(0);
    let count = 0;
    const today = new Date().toLocaleDateString();
    for (let i = 0; i < history.length; i++) {
      if (!history[i] || !history[i].date) continue;
      if (i === 0 && history[i].date === today) count++;
      else if (i > 0 && history[i - 1] && history[i - 1].date) {
        const prevDate = new Date(history[i - 1].date);
        const currentDate = new Date(history[i].date);
        const diff = (prevDate - currentDate) / (1000 * 60 * 60 * 24);
        if (diff === 1) count++;
        else break;
      }
    }
    setStreak(count);
  };

  const showToast = (message) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: "", visible: false }), 3000);
  };

  const saveMood = (mood) => {
    const today = new Date().toLocaleDateString();
    const newEntry = { date: today, mood: mood.emoji, label: mood.label, value: mood.value, color: mood.color };
    if (moodHistory.length > 0 && moodHistory[0].label === mood.label && moodHistory[0].date === today) return;

    const updatedHistory = [newEntry, ...moodHistory].filter(item => item && item.date);
    setMoodHistory(updatedHistory);
    Cookies.set("moodHistory", JSON.stringify(updatedHistory), { expires: 365 });
    showToast(`Mood Saved ✅ You selected: ${mood.label}`);
    calculateStreak(updatedHistory);

    if (mood.suggestMeditation) setShowMeditationPrompt(true);
    else setShowMeditationPrompt(false);
  };

  const handleSelectMood = (mood) => { 
    setSelectedMood(mood.emoji); 
    saveMood(mood); 
  };
  const clearHistory = () => { if(window.confirm("Clear all mood history?")) { Cookies.remove("moodHistory"); setMoodHistory([]); setStreak(0); showToast("Mood history cleared ✅"); }};

  // ---------------- Text & Voice Mood ----------------
  const detectMoodFromText = (text) => {
    const result = sentiment.analyze(text);
    if (result.score > 1) return moods[0];
    if (result.score < -1) return moods[2];
    return moods[1];
  };
  const handleTextSubmit = () => { if(!userText.trim()) return; const mood = detectMoodFromText(userText); setUserText(""); handleSelectMood(mood); };

  const startVoiceDetection = () => {
    if(!("webkitSpeechRecognition" in window)) { alert("Browser does not support voice recognition 😔"); return; }
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = "en-US"; recognition.interimResults = false; recognition.maxAlternatives = 1;
    recognition.onstart = () => { setListening(true); showToast("Listening... 🎤"); };
    recognition.onresult = (event) => { const transcript = event.results[0][0].transcript; handleSelectMood(detectMoodFromText(transcript)); setListening(false); };
    recognition.onerror = () => { showToast("Voice recognition failed ❌"); setListening(false); };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  // ---------------- Webcam Mood ----------------
  const handleVideoPlay = () => {
    setInterval(async () => {
      if(!videoRef.current) return;
      const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();
      if(detections.length > 0){
        const expressions = detections[0].expressions;
        const maxExpression = Object.keys(expressions).reduce((a,b)=> expressions[a]>expressions[b]?a:b);
        let mood;
        if(maxExpression==="happy") mood=moods[0];
        else if(maxExpression==="neutral") mood=moods[1];
        else if(maxExpression==="sad") mood=moods[2];
        else if(maxExpression==="angry"||maxExpression==="disgusted"||maxExpression==="fearful") mood=moods[3];
        else if(maxExpression==="surprised") mood=moods[4];

        if(mood && lastFaceMood!==mood.label){ 
          handleSelectMood(mood); 
          setLastFaceMood(mood.label); 
          setFaceEmoji(mood.emoji); // show emoji animation
          setTimeout(() => setFaceEmoji(null), 2000);
        }
      }
    }, 2000);
  };

  const chartData = moodHistory.slice(0,7).reverse().map(e=>({date:e.date,value:e.value}));
  const goToMeditation = () => navigate("/meditation");

  return (
    <div style={styles.container}>
      {toast.visible && <div style={styles.toast}>{toast.message}</div>}
      <h2 style={styles.title}>How are you feeling today?</h2>

      <div style={{textAlign:"center",marginBottom:"20px"}}>
        <textarea value={userText} onChange={e=>setUserText(e.target.value)} placeholder="Type how you feel..." rows={2} style={{width:"80%",padding:"10px",borderRadius:"10px",resize:"none"}}/>
        <br/>
        <button style={styles.meditationBtn} onClick={handleTextSubmit}>Detect Mood</button>
      </div>

      <div style={{textAlign:"center",marginBottom:"20px"}}>
        <button style={{...styles.meditationBtn, backgroundColor:listening?"#f1c40f":"#3498db"}} onClick={startVoiceDetection}>
          {listening?"Listening...":"🎤 Detect Mood with Voice"}
        </button>
      </div>

      {/* Webcam with Animated Emoji */}
      <div style={{textAlign:"center",marginBottom:"20px", position:"relative"}}>
        {faceEmoji && (
          <span style={{
            fontSize: "50px",
            position: "absolute",
            top: "-60px",
            left: "50%",
            transform: "translateX(-50%)",
            animation: "bounce 1s ease"
          }}>{faceEmoji}</span>
        )}
        <h4>Detect Mood via Webcam:</h4>
        <video ref={videoRef} autoPlay muted style={{width:"200px",borderRadius:"10px"}}/>
      </div>

      <div style={styles.moodContainer}>
        {moods.map(mood=>(
          <div key={mood.label} onClick={()=>handleSelectMood(mood)} style={{...styles.moodButton, ...(selectedMood===mood.emoji?{border:`2px solid ${mood.color}`}: {})}}>
            <span style={styles.emoji}>{mood.emoji}</span>
            <span>{mood.label}</span>
          </div>
        ))}
      </div>

      {showMeditationPrompt && (
        <div style={styles.meditationPrompt}>
          <p>We noticed you’re feeling {selectedMood}. Would you like a quick meditation? 🧘</p>
          <button style={styles.meditationBtn} onClick={goToMeditation}>Start Meditation</button>
        </div>
      )}

      <h3>Current Streak: {streak} {streak===1?"day":"days"} ✅</h3>

      <h3 style={styles.historyTitle}>Mood History</h3>
      <div style={styles.historyContainer}>
        {moodHistory.length===0?<p>No moods yet.</p>:moodHistory.map((item,idx)=>(
          <div key={idx} style={{...styles.historyItem, backgroundColor:item.color+"33"}}>
            <span>{item.date}:</span> <span>{item.mood} {item.label}</span>
          </div>
        ))}
      </div>

      {chartData.length>0 && (
        <div style={{marginTop:"30px"}}>
          <h3>Last 7 Days Mood Chart</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3"/>
              <XAxis dataKey="date"/>
              <YAxis domain={[0,5]} ticks={[1,2,3,4,5]}/>
              <Tooltip/>
              <Line type="monotone" dataKey="value" stroke="#3498db" strokeWidth={3}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <button style={styles.clearBtn} onClick={clearHistory}>Clear History</button>
    </div>
  );
}

const styles = {
  container:{maxWidth:"600px",margin:"20px auto",padding:"20px",borderRadius:"10px",backgroundColor:"#f5f6fa",fontFamily:"Arial, sans-serif",position:"relative"},
  toast:{position:"fixed",top:"10px",left:"50%",transform:"translateX(-50%)",backgroundColor:"#2ecc71",color:"#fff",padding:"10px 20px",borderRadius:"5px",boxShadow:"0 2px 6px rgba(0,0,0,0.3)"},
  title:{textAlign:"center",marginBottom:"20px"},
  moodContainer:{display:"flex",justifyContent:"space-around",marginBottom:"30px"},
  moodButton:{display:"flex",flexDirection:"column",alignItems:"center",cursor:"pointer",padding:"10px",borderRadius:"10px",transition:"0.2s"},
  emoji:{fontSize:"40px",marginBottom:"5px"},
  historyTitle:{marginBottom:"10px"},
  historyContainer:{borderTop:"1px solid #ccc",paddingTop:"10px"},
  historyItem:{marginBottom:"5px",padding:"5px 10px",borderRadius:"5px"},
  meditationPrompt:{backgroundColor:"#d1f0ff",padding:"15px",borderRadius:"10px",marginBottom:"20px",textAlign:"center"},
  meditationBtn:{padding:"10px 20px",backgroundColor:"#3498db",color:"#fff",border:"none",borderRadius:"8px",cursor:"pointer",marginTop:"10px"},
  clearBtn:{marginTop:"20px",padding:"10px 20px",backgroundColor:"#e74c3c",color:"#fff",border:"none",borderRadius:"8px",cursor:"pointer"},
};

// Add this CSS in your main CSS file or in a <style> tag
/*
@keyframes bounce {
  0% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-15px); }
  100% { transform: translateX(-50%) translateY(0); }
}
*/
