import { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { connectArduino } from "../utils/arduino";
import { getAvailableCharacters, DEFAULT_CHARACTER_ID } from "../characters/characterConfig";
import { InputSystem } from "../engine/InputSystem";
import CharacterPreview from "../rendering/CharacterPreview";

export default function MainMenu({ engine }) {
  const characters = getAvailableCharacters();
  const [selectedIndex, setSelectedIndex] = useState(
    Math.max(0, characters.findIndex((item) => item.id === DEFAULT_CHARACTER_ID))
  );
  const [controlMode, setControlMode] = useState("keyboard");

  const selectedCharacter = characters[selectedIndex] ?? characters[0];
  const motionEnabled = controlMode === "motion";

  const changeCharacter = (direction) => {
    setSelectedIndex((current) =>
      (current + direction + characters.length) % characters.length
    );
  };

  const startGame = () => {
    engine.reset();
    const state = engine.getState();
    state.characterId = selectedCharacter.id;
    state.controlMode = controlMode;
    InputSystem.setMode(controlMode);
    engine.start();
  };

  return (
    <div style={menuOverlayStyle}>
      <div style={menuPanelStyle}>
        <h1 style={titleStyle}>HEALTHY DASH</h1>
        <p style={subtitleStyle}>
          Collect healthy items. Avoid unhealthy choices!
        </p>

        <div style={characterStageStyle}>
          <div style={characterTagStyle}>{selectedCharacter.genderLabel}</div>
          <CharacterPreview characterId={selectedCharacter.id} />
          <button
            type="button"
            aria-label="Previous character"
            onClick={() => changeCharacter(-1)}
            style={{ ...arrowButtonStyle, left: "12px" }}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next character"
            onClick={() => changeCharacter(1)}
            style={{ ...arrowButtonStyle, right: "12px" }}
          >
            ›
          </button>
          <div style={characterNameStyle}>{selectedCharacter.name}</div>
          <div style={characterCountStyle}>
            {selectedIndex + 1} / {characters.length}
          </div>
        </div>

        <div style={controlModeRowStyle}>
          <div>
            <div style={controlTitleStyle}>CONTROL MODE</div>
            <div style={controlValueStyle}>
              {motionEnabled ? "Motion Control" : "Keyboard Control"}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={motionEnabled}
            aria-label="Toggle motion control"
            onClick={() =>
              setControlMode((current) =>
                current === "keyboard" ? "motion" : "keyboard"
              )
            }
            style={{
              ...switchTrackStyle,
              background: motionEnabled ? "#43c979" : "#46516b",
            }}
          >
            <span
              style={{
                ...switchThumbStyle,
                transform: motionEnabled ? "translateX(24px)" : "translateX(0)",
              }}
            />
          </button>
        </div>

        <div style={controlHintStyle}>
          {motionEnabled
            ? "Move left, right and jump using your body in front of the camera."
            : "Use ← / → or A / D to change lanes, Space to jump."}
        </div>

        <div style={actionsStyle}>
          <button onClick={startGame} style={playButtonStyle}>
            Play
          </button>
          <button onClick={connectArduino} style={arduinoButtonStyle}>
            Connect Arduino
          </button>
        </div>
      </div>
    </div>
  );
}

const menuOverlayStyle = {
  position: "absolute",
  inset: 0,
  zIndex: 20,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "16px",
  boxSizing: "border-box",
  fontFamily: "Arial, sans-serif",
  overflowY: "auto",
};

const menuPanelStyle = {
  width: "min(100%, 575px)",
  maxHeight: "calc(100% - 8px)",
  overflowY: "auto",
  boxSizing: "border-box",
  padding: "28px 30px 24px",
  borderRadius: "20px",
  border: "1px solid rgba(255,255,255,0.18)",
  background: "rgba(15, 22, 45, 0.97)",
  boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
  color: "white",
  textAlign: "center",
};

const titleStyle = {
  margin: "0 0 8px",
  fontSize: "clamp(28px, 5vw, 40px)",
  lineHeight: 1.1,
};

const subtitleStyle = {
  margin: "0 0 20px",
  color: "#b9c2d8",
  fontSize: "15px",
  lineHeight: 1.4,
};

const characterStageStyle = {
  position: "relative",
  height: "300px",
  overflow: "hidden",
  borderRadius: "16px",
  background: "#17213b",
  border: "1px solid rgba(255,255,255,0.08)",
};

const characterTagStyle = {
  position: "absolute",
  zIndex: 2,
  top: "12px",
  left: "14px",
  color: "#c5d3f5",
  fontSize: "10px",
  fontWeight: "bold",
  letterSpacing: "2px",
  pointerEvents: "none",
};

const arrowButtonStyle = {
  position: "absolute",
  zIndex: 3,
  top: "50%",
  transform: "translateY(-50%)",
  width: "40px",
  height: "48px",
  borderRadius: "12px",
  border: "1px solid rgba(255,255,255,0.2)",
  background: "rgba(5,10,25,0.65)",
  color: "white",
  fontSize: "32px",
  lineHeight: "1",
  cursor: "pointer",
};

const characterNameStyle = {
  position: "absolute",
  zIndex: 2,
  bottom: "28px",
  left: 0,
  right: 0,
  fontSize: "21px",
  fontWeight: "bold",
  textShadow: "0 2px 8px rgba(0,0,0,0.7)",
  pointerEvents: "none",
};

const characterCountStyle = {
  position: "absolute",
  zIndex: 2,
  bottom: "10px",
  left: 0,
  right: 0,
  color: "#b9c2d8",
  fontSize: "11px",
  pointerEvents: "none",
};

const controlModeRowStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "16px",
  marginTop: "18px",
  padding: "13px 15px",
  borderRadius: "12px",
  background: "rgba(255,255,255,0.07)",
  textAlign: "left",
};

const controlTitleStyle = {
  color: "#aeb9d0",
  fontSize: "10px",
  fontWeight: "bold",
  letterSpacing: "1.3px",
  marginBottom: "5px",
};

const controlValueStyle = {
  color: "white",
  fontSize: "14px",
  fontWeight: "bold",
};

const switchTrackStyle = {
  width: "52px",
  height: "28px",
  padding: "3px",
  border: "none",
  borderRadius: "20px",
  cursor: "pointer",
  flexShrink: 0,
  transition: "background 0.2s ease",
};

const switchThumbStyle = {
  display: "block",
  width: "22px",
  height: "22px",
  borderRadius: "50%",
  background: "white",
  transition: "transform 0.2s ease",
};

const controlHintStyle = {
  minHeight: "28px",
  marginTop: "8px",
  color: "#aeb9d0",
  fontSize: "11px",
  lineHeight: 1.4,
  textAlign: "left",
};

const actionsStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  marginTop: "16px",
};

const playButtonStyle = {
  padding: "13px 20px",
  fontSize: "16px",
  fontWeight: "bold",
  borderRadius: "9px",
  border: "none",
  cursor: "pointer",
  background: "#43c979",
  color: "#082416",
};

const arduinoButtonStyle = {
  padding: "12px 20px",
  fontSize: "14px",
  fontWeight: "bold",
  borderRadius: "9px",
  border: "1px solid rgba(255,255,255,0.2)",
  cursor: "pointer",
  background: "rgba(255,255,255,0.1)",
  color: "white",
};
