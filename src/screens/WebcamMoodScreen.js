// src/screens/WebcamMoodScreen.js
import React, { useRef, useState, useEffect } from "react";
import * as faceapi from "face-api.js";

// Firebase v9 modular imports
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc } from "firebase/firestore";

// ---------------- FIREBASE CONFIG ----------------
// 🔥 Replace with your real Firebase config when ready
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

// Safe Firebase init (won't break app if config is placeholder)
let db = null;
try {
  if (firebaseConfig.apiKey !== "YOUR_FIREBASE_KEY") {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log("✅ Firebase initialized");
  } else {
    console.warn("⚠️ Firebase config is placeholder. Mood saving disabled.");
  }
} catch (err) {
  console.warn("⚠️ Firebase init failed:", err);
}

// ---------------- MOOD MAP ----------------
const moodMap = {
  happy: { emoji: "😄", label: "Happy", color: "#2ecc71" },
  neutral: { emoji: "😐", label: "Neutral", color: "#f1c40f" },
  sad: { emoji: "😔", label: "Sad", color: "#e67e22" },
  angry: { emoji: "😡", label: "Angry", color: "#e74c3c" },
  surprised: { emoji: "😲", label: "Surprised", color: "#9b59b6" },
  tired: { emoji: "😴", label: "Tired", color: "#3498db" },
  noface: { emoji: "🚫", label: "No Face Detected", color: "#7f8c8d" },
};

export default function WebcamMoodScreen() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const intervalRef = useRef(null);
  const lastSavedMoodRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [status, setStatus] = useState("⏳ Loading models...");
  const [currentMood, setCurrentMood] = useState(null);
  const [confidence, setConfidence] = useState(0);
  const [moodHistory, setMoodHistory] = useState([]);
  const [saving, setSaving] = useState(false);

  // ---------------- LOAD MODELS ----------------
  const loadModels = async () => {
    try {
      setStatus("⏳ Loading TinyFaceDetector...");
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      console.log("✅ TinyFaceDetector loaded");

      setStatus("⏳ Loading FaceExpressionNet...");
      await faceapi.nets.faceExpressionNet.loadFromUri("/models");
      console.log("✅ FaceExpressionNet loaded");

      setModelsLoaded(true);
      setStatus((prev) =>
        prev.includes("Camera started")
          ? "🧠 Camera ready. Detecting mood..."
          : "✅ Models loaded. You can start camera now."
      );

      console.log("✅ All models loaded successfully");
    } catch (err) {
      console.error("❌ Error loading models:", err);
      setStatus(`❌ Model load failed: ${err.message}`);
    }
  };

  useEffect(() => {
    loadModels();

    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-start detection when stream + models are ready
  useEffect(() => {
    if (modelsLoaded && stream && videoRef.current) {
      setStatus("🧠 Detecting mood...");
      startMoodDetection();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modelsLoaded, stream]);

  // ---------------- START CAMERA ----------------
  const startCamera = async () => {
    try {
      console.log("📷 Start Camera clicked");

      if (stream) {
        setStatus("📷 Camera already running");
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus("❌ Camera not supported in this browser");
        return;
      }

      setStatus("📷 Starting camera...");

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 500 },
          height: { ideal: 350 },
        },
        audio: false,
      });

      console.log("✅ Camera stream received:", mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.onloadedmetadata = async () => {
          try {
            await videoRef.current.play();
            console.log("✅ Video started playing");

            if (!modelsLoaded) {
              setStatus("📷 Camera started, waiting for models...");
            } else {
              setStatus("🧠 Detecting mood...");
              startMoodDetection();
            }
          } catch (playErr) {
            console.error("❌ Video play error:", playErr);
            setStatus("❌ Failed to play camera stream");
          }
        };
      }
    } catch (err) {
      console.error("❌ Camera access error:", err);

      if (err.name === "NotAllowedError") {
        setStatus("❌ Camera permission denied. Please allow camera access.");
      } else if (err.name === "NotFoundError") {
        setStatus("❌ No camera device found.");
      } else if (err.name === "NotReadableError") {
        setStatus("❌ Camera is being used by another app.");
      } else {
        setStatus(`❌ Camera error: ${err.message}`);
      }
    }
  };

  // ---------------- STOP CAMERA ----------------
  const stopCamera = () => {
    try {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }

      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }

      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }

      setStream(null);
      setCurrentMood(null);
      setConfidence(0);
      setStatus("⛔ Camera stopped");
      lastSavedMoodRef.current = null;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }

      console.log("⛔ Camera stopped");
    } catch (err) {
      console.error("❌ Error stopping camera:", err);
    }
  };

  // ---------------- DETECT MOOD ----------------
  const getDetectedMood = (expressions) => {
    const maxExpression = Object.keys(expressions).reduce((a, b) =>
      expressions[a] > expressions[b] ? a : b
    );

    let mood;

    if (maxExpression === "happy") mood = moodMap.happy;
    else if (maxExpression === "neutral") mood = moodMap.neutral;
    else if (maxExpression === "sad") mood = moodMap.sad;
    else if (maxExpression === "angry" || maxExpression === "disgusted") mood = moodMap.angry;
    else if (maxExpression === "surprised") mood = moodMap.surprised;
    else if (maxExpression === "fearful") mood = moodMap.tired;
    else mood = moodMap.neutral;

    return {
      mood,
      expression: maxExpression,
      score: expressions[maxExpression] || 0,
    };
  };

  // ---------------- SAVE MOOD TO FIREBASE ----------------
  const saveMoodToFirebase = async (moodData) => {
    try {
      if (!db) {
        console.warn("⚠️ Firebase not configured. Skipping save.");
        return;
      }

      setSaving(true);
      await addDoc(collection(db, "moodLogs"), moodData);
      console.log("☁️ Mood saved to Firebase:", moodData);
    } catch (err) {
      console.error("❌ Failed to save mood:", err);
    } finally {
      setSaving(false);
    }
  };

  // ---------------- START DETECTION LOOP ----------------
  const startMoodDetection = () => {
    if (!modelsLoaded || !videoRef.current || !canvasRef.current) return;

    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(async () => {
      try {
        if (!videoRef.current || !canvasRef.current) return;
        if (videoRef.current.readyState !== 4) return;

        const detection = await faceapi
          .detectSingleFace(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions({
              inputSize: 512,
              scoreThreshold: 0.2,
            })
          )
          .withFaceExpressions();

        console.log("Detection result:", detection);

        const canvas = canvasRef.current;
        const displaySize = {
          width: videoRef.current.videoWidth || 500,
          height: videoRef.current.videoHeight || 350,
        };

        canvas.width = displaySize.width;
        canvas.height = displaySize.height;

        faceapi.matchDimensions(canvas, displaySize);

        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (detection) {
          const resizedDetection = faceapi.resizeResults(detection, displaySize);

          // Draw face box
          faceapi.draw.drawDetections(canvas, resizedDetection);

          const expressions = detection.expressions;
          console.log("Expressions:", expressions);

          const { mood, expression, score } = getDetectedMood(expressions);
          const roundedConfidence = Math.round(score * 100);

          setCurrentMood(mood);
          setConfidence(roundedConfidence);
          setStatus(`🧠 Detected: ${mood.label} (${roundedConfidence}%)`);

          setMoodHistory((prev) => {
            const last = prev[0];

            if (last && last.label === mood.label) return prev;

            const newEntry = {
              time: new Date().toLocaleTimeString(),
              label: mood.label,
              emoji: mood.emoji,
              color: mood.color,
              confidence: roundedConfidence,
            };

            return [newEntry, ...prev].slice(0, 10);
          });

          if (lastSavedMoodRef.current !== mood.label) {
            lastSavedMoodRef.current = mood.label;

            saveMoodToFirebase({
              mood: mood.label,
              confidence: roundedConfidence,
              detectedExpression: expression,
              timestamp: new Date().toISOString(),
            });
          }
        } else {
          setCurrentMood(moodMap.noface);
          setConfidence(0);
          setStatus("🚫 No face detected");
          lastSavedMoodRef.current = null;
        }
      } catch (err) {
        console.error("❌ Detection error:", err);
        setStatus("❌ Error during detection");
      }
    }, 1200);
  };

  // ---------------- MANUAL FALLBACK ----------------
  const setManualMood = (moodKey) => {
    const mood = moodMap[moodKey];
    setCurrentMood(mood);
    setConfidence(100);
    setStatus(`✋ Manual mood selected: ${mood.label}`);

    const newEntry = {
      time: new Date().toLocaleTimeString(),
      label: mood.label,
      emoji: mood.emoji,
      color: mood.color,
      confidence: 100,
    };

    setMoodHistory((prev) => [newEntry, ...prev].slice(0, 10));

    saveMoodToFirebase({
      mood: mood.label,
      confidence: 100,
      detectedExpression: "manual",
      timestamp: new Date().toISOString(),
    });
  };

  return (
    <div
      style={{
        maxWidth: "950px",
        margin: "30px auto",
        padding: "20px",
        background: "#f5f6fa",
        borderRadius: "16px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h2 style={{ textAlign: "center", color: "#2c3e50" }}>
        🎥 AI Webcam Mood Detector
      </h2>

      <p
        style={{
          textAlign: "center",
          fontWeight: "bold",
          color: "#34495e",
          marginBottom: "20px",
        }}
      >
        {status}
      </p>

      {/* Buttons */}
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <button
          onClick={startCamera}
          disabled={!!stream}
          style={{
            ...styles.startBtn,
            opacity: stream ? 0.7 : 1,
            cursor: stream ? "not-allowed" : "pointer",
          }}
        >
          Start Camera
        </button>

        <button onClick={stopCamera} style={styles.stopBtn}>
          Stop Camera
        </button>
      </div>

      {/* Video + Canvas */}
      <div
        style={{
          position: "relative",
          width: "500px",
          height: "350px",
          margin: "0 auto",
        }}
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          width="500"
          height="350"
          style={{
            borderRadius: "12px",
            border: "3px solid #3498db",
            transform: "scaleX(-1)",
            backgroundColor: "#000",
            objectFit: "cover",
            position: "absolute",
            top: 0,
            left: 0,
          }}
        />

        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "500px",
            height: "350px",
            transform: "scaleX(-1)",
            pointerEvents: "none",
          }}
        />

        {currentMood && (
          <div
            style={{
              position: "absolute",
              top: "10px",
              left: "10px",
              background: "rgba(0,0,0,0.7)",
              color: currentMood.color,
              padding: "8px 14px",
              borderRadius: "10px",
              fontSize: "20px",
              fontWeight: "bold",
              zIndex: 2,
            }}
          >
            {currentMood.emoji} {currentMood.label}{" "}
            {confidence > 0 ? `(${confidence}%)` : ""}
          </div>
        )}
      </div>

      

    
      <div
        style={{
          marginTop: "25px",
          background: "#fff",
          borderRadius: "12px",
          padding: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >


        <div
          style={{
            display: "flex",
            justifyContent: "center",
            flexWrap: "wrap",
            gap: "10px",
          }}
        >
          {["happy", "neutral", "sad", "angry", "surprised", "tired"].map((key) => (
            <button
              key={key}
              onClick={() => setManualMood(key)}
              style={{
                padding: "12px 16px",
                borderRadius: "12px",
                border: "none",
                background: moodMap[key].color,
                color: "white",
                cursor: "pointer",
                fontSize: "15px",
                minWidth: "110px",
                fontWeight: "bold",
              }}
            >
              {moodMap[key].emoji} {moodMap[key].label}
            </button>
          ))}
        </div>
      </div>

      {/* Mood History */}
      <div
        style={{
          marginTop: "30px",
          background: "#fff",
          borderRadius: "12px",
          padding: "20px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
      >
        <h3 style={{ marginBottom: "15px", color: "#2c3e50" }}>
          🕒 Mood History
        </h3>

        {moodHistory.length === 0 ? (
          <p style={{ color: "#7f8c8d" }}>No moods detected yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {moodHistory.map((entry, idx) => (
              <li
                key={idx}
                style={{
                  padding: "10px 12px",
                  marginBottom: "10px",
                  borderRadius: "10px",
                  background: "#f8f9fa",
                  color: entry.color,
                  fontWeight: "bold",
                }}
              >
                {entry.time} → {entry.emoji} {entry.label} ({entry.confidence}%)
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

const styles = {
  startBtn: {
    padding: "10px 20px",
    marginRight: "10px",
    borderRadius: "8px",
    backgroundColor: "#3498db",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontWeight: "bold",
  },
  stopBtn: {
    padding: "10px 20px",
    borderRadius: "8px",
    backgroundColor: "#e74c3c",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    fontWeight: "bold",
  },
};
