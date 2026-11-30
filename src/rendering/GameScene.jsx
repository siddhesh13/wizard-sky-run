import { Canvas } from "@react-three/fiber";
import {
  Suspense,
  useEffect,
  useState,
  useRef
} from "react";

import PlayerMesh from "./PlayerMesh";
import ItemsMesh from "./ItemsMesh";
import CameraRig from "./CameraRig";
import Environment from "./environment/Environment";

import MainMenu from "../ui/MainMenu";
import Leaderboard from "../ui/Leaderboard";
import GameHUD from "../ui/GameHUD";
import VisionInput from "../input/VisionInput";

import { saveScore } from "../utils/leaderboard";
import "./GameScene.css";

const overlayStyle = {
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
  boxSizing: "border-box",
  zIndex: 30,
  background: "rgba(5, 10, 25, 0.52)",
  fontFamily: "Arial, sans-serif",
  pointerEvents: "none"
};

const panelStyle = {
  width: "min(100%, 760px)",
  maxHeight: "calc(100% - 20px)",
  overflowY: "auto",
  padding: "24px",
  borderRadius: "22px",
  color: "white",
  background: "rgba(15, 22, 45, 0.97)",
  border: "1px solid rgba(255,255,255,0.18)",
  boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
  boxSizing: "border-box",
  pointerEvents: "auto"
};

const primaryButtonStyle = {
  padding: "12px 24px",
  border: "none",
  borderRadius: "9px",
  background: "#43c979",
  color: "#082416",
  fontSize: "15px",
  fontWeight: "bold",
  cursor: "pointer"
};

const secondaryButtonStyle = {
  ...primaryButtonStyle,
  background: "rgba(255,255,255,0.12)",
  color: "white",
  border: "1px solid rgba(255,255,255,0.2)"
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "--";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = (seconds % 60).toFixed(2);

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(5, "0")}`;
}

export default function GameScene({ engine }) {
  const [state, setState] = useState(engine.getState());
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const hasSavedRef = useRef(false);

  // Poll engine state for React UI and save successful runs once.
  useEffect(() => {
    const interval = setInterval(() => {
      const currentState = engine.getState();
      setState({ ...currentState });

      if (
        (currentState.status === "GAME_OVER" ||
          currentState.status === "WIN") &&
        !hasSavedRef.current
      ) {
        if (currentState.status === "WIN") {
          saveScore(currentState.playerName, {
            completionTime: currentState.meta.completionTime,
            xp: currentState.score.value,
            healthyCollected: currentState.score.healthyCollected,
            unhealthyHits: currentState.score.unhealthyHits,
            bestStreak: currentState.score.bestStreak
          });
        }

        hasSavedRef.current = true;
      }

      if (currentState.status === "PLAYING") {
        hasSavedRef.current = false;
      }
    }, 100);

    return () => clearInterval(interval);
  }, [engine]);

  const returnToMenu = () => {
    engine.reset();
    engine.getState().status = "MENU";

    setShowLeaderboard(false);
    hasSavedRef.current = false;
    setState({ ...engine.getState() });
  };

  const playAgain = () => {
    const playerName = engine.getState().playerName;

    engine.reset();
    engine.getState().playerName = playerName;
    engine.start();

    setShowLeaderboard(false);
    hasSavedRef.current = false;
    setState({ ...engine.getState() });
  };

  useEffect(() => {
    const handleKey = (event) => {
      if (
        state.status !== "GAME_OVER" &&
        state.status !== "WIN"
      ) {
        return;
      }

      if (event.key === "Enter") playAgain();

      if (
        event.key === "Escape" ||
        event.key.toLowerCase() === "r"
      ) {
        returnToMenu();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [state.status]);

  const isResult =
    state.status === "WIN" || state.status === "GAME_OVER";
  const won = state.status === "WIN";

  return (
    <>
      {state.status === "MENU" && !showLeaderboard && (
        <MainMenu
          engine={engine}
          onShowLeaderboard={() => setShowLeaderboard(true)}
        />
      )}

      {state.status === "MENU" && showLeaderboard && (
        <Leaderboard onBack={() => setShowLeaderboard(false)} />
      )}

      {state.status === "PLAYING" && <GameHUD state={state} />}

      {isResult && (
        <div className={`result-overlay ${won ? "result-overlay-win" : "result-overlay-loss"}`} style={overlayStyle}>
          <div className={`result-panel ${won ? "result-panel-win" : "result-panel-loss"}`} style={panelStyle}>
            <div className="result-header" style={resultHeaderStyle}>
              <div>
                <div style={{ fontSize: "11px", letterSpacing: "2px", color: won ? "#8effb0" : "#ff9292", fontWeight: 700 }}>
                  {won ? "LEVEL COMPLETE" : "RUN FINISHED"}
                </div>
                <h1 style={{ margin: "5px 0 4px", color: won ? "#8effb0" : "#ff7373", fontSize: "clamp(25px, 4vw, 34px)" }}>
                  {won ? "YOU DID IT!" : "GAME OVER"}
                </h1>
                <p style={{ margin: 0, color: "#b9c2d8", lineHeight: 1.4, fontSize: "13px" }}>
                  {won ? "Excellent! You reached your XP target." : "Time is up! Keep practising and try again."}
                </p>
              </div>
              <div style={{ fontSize: "38px" }}>{won ? "🏆" : "💔"}</div>
            </div>

            <div className="result-content" style={resultContentStyle}>
              <div className="result-stats" style={statsColumnStyle}>
                <Stat icon="⭐" label="Final XP" value={Math.floor(state.score.value)} />
                <Stat icon="⏱️" label={won ? "Completion" : "Time survived"} value={formatTime(won ? state.meta.completionTime : state.meta.timeElapsed)} />
                <Stat icon="🥦" label="Healthy items" value={state.score.healthyCollected} />
                <Stat icon="⚠️" label="Unhealthy hits" value={state.score.unhealthyHits} />
                <Stat icon="🔥" label="Best streak" value={state.score.bestStreak} />
              </div>

              <div className={`result-character ${won ? "result-character-win" : "result-character-loss"}`} style={characterPanelStyle}>
                <div style={characterLabelStyle}>{won ? "VICTORY" : "TRY AGAIN"}</div>
                <Canvas
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 1.1, 6.2], fov: 34 }}
                  style={{ width: "100%", height: "100%", minHeight: 300 }}
                >
                  <color attach="background" args={["#17213b"]} />
                  <ambientLight intensity={1.15} />
                  <directionalLight position={[3, 6, 5]} intensity={2.1} />
                  <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#8aa8ff" />
                  <Suspense fallback={null}>
                    <PlayerMesh engine={engine} presentation />
                  </Suspense>
                </Canvas>
                <div style={characterCaptionStyle}>{won ? "You made it!" : "You can do better!"}</div>
              </div>
            </div>

            <div className="result-actions" style={buttonGroupStyle}>
              <button className="result-button result-button-primary" style={primaryButtonStyle} onClick={playAgain}>Play Again</button>
              <button className="result-button result-button-secondary" style={secondaryButtonStyle} onClick={returnToMenu}>Main Menu</button>
            </div>
            <p className="result-keyboard-hint" style={hintStyle}>Enter: Play Again &nbsp; | &nbsp; R / Esc: Main Menu</p>
          </div>
        </div>
      )}

      <VisionInput engine={engine} enabled={state.status === "PLAYING" && state.controlMode === "motion"} />

      <Canvas
        shadows
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%"
        }}
        camera={{ position: [0, 5, 14], fov: 70 }}
      >
        <color attach="background" args={["#b8d8ef"]} />
        <fog attach="fog" args={["#b8d8ef", 55, 230]} />

        <Environment engine={engine} />
        <CameraRig engine={engine} />
        {!isResult && <PlayerMesh engine={engine} />}

        <Suspense fallback={null}>
          <ItemsMesh engine={engine} />
        </Suspense>
      </Canvas>
    </>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div style={statRowStyle}>
      <span style={statIconStyle}>{icon}</span>
      <div style={{ minWidth: 0 }}>
        <div style={statLabelStyle}>{label}</div>
        <div style={statValueStyle}>{value}</div>
      </div>
    </div>
  );
}

const resultHeaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
  marginBottom: "16px"
};

const resultContentStyle = {
  display: "grid",
  gridTemplateColumns: "minmax(180px, 0.82fr) minmax(240px, 1.18fr)",
  gap: "16px",
  alignItems: "stretch"
};

const statsColumnStyle = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  gap: "8px"
};

const statRowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "11px",
  padding: "10px 12px",
  borderRadius: "10px",
  background: "rgba(255,255,255,0.065)",
  minHeight: "49px",
  boxSizing: "border-box"
};

const statIconStyle = {
  width: "28px",
  textAlign: "center",
  fontSize: "19px",
  flexShrink: 0
};

const statLabelStyle = {
  color: "#aeb9d0",
  fontSize: "10px",
  letterSpacing: "0.7px",
  textTransform: "uppercase",
  marginBottom: "3px"
};

const statValueStyle = {
  color: "white",
  fontSize: "18px",
  fontWeight: 700,
  lineHeight: 1.1
};

const characterPanelStyle = {
  minWidth: 0,
  minHeight: "330px",
  overflow: "hidden",
  borderRadius: "15px",
  position: "relative",
  background: "linear-gradient(160deg, #202f51, #111a31)",
  border: "1px solid rgba(255,255,255,0.08)"
};

const characterLabelStyle = {
  position: "absolute",
  top: "12px",
  left: "14px",
  zIndex: 2,
  fontSize: "10px",
  letterSpacing: "2px",
  fontWeight: 700,
  color: "#c5d3f5"
};

const characterCaptionStyle = {
  position: "absolute",
  bottom: "10px",
  left: 0,
  right: 0,
  textAlign: "center",
  color: "#d7e1f8",
  fontSize: "12px",
  pointerEvents: "none"
};

const buttonGroupStyle = {
  display: "flex",
  justifyContent: "center",
  flexWrap: "wrap",
  gap: "12px",
  marginTop: "18px"
};

const hintStyle = {
  marginTop: "12px",
  marginBottom: 0,
  color: "#8994ad",
  fontSize: "11px",
  textAlign: "center"
};
