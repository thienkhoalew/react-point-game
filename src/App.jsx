import {useEffect, useRef, useState} from "react";

const TICK_MS = 100;
const DISAPPEAR_MS = 3000;

function createPoints(count) {
  return Array.from({length: count}, (_, i) => ({
    id: i  + 1,
    left: 5 + Math.random() * 90,
    top: 5 + Math.random() * 90,
    clicked: false,
    remainingMS: 3000,
  }));
}

const pageStyle = {
  background: "#ffffff",
  color: "#111111",
  fontFamily: "Arial, Helvetica, sans-serif",
  boxSizing: "border-box",

};
const appStyle = {
  width: "500px",
  minHeight: "600px",
  margin: "0 auto",
  padding: "20px",
  border: "1px solid #777777",
  boxSizing: "border-box",
};

const headerStyle = {
  textAlign: "left",
};
const titleStyle = {
  color: "#000000",
  fontSize: "28px",
  margin: "0 0 20px",
  fontWeight: "500",
  lineHeight: "1",
};

const rowStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  height: "22px",
  fontSize: "14px",
};

const labelStyle = {
  width: "100px",
};

const inputStyle = {
  width: "135px",
  height: "16px",
  padding: "0 4px",
  border: "1px solid #777777",
  fontSize: "14px",
  boxSizing: "border-box",
};

const buttonRowStyle = {
  ...rowStyle,
  height: "24px",
};

const buttonGroupStyle = {
  display: "flex",
  gap: "10px",
};
const buttonStyle = {
  width: "100px",
  height: "18px",
  border: "1px solid #888888",
  background: "#f3f3f3",
  color: "#111111",
  fontSize: "11px",
  cursor: "pointer",
  padding: "0",
};

const boardWrap = {
  marginTop: "8px",
};

const board = {
  position: "relative",
  width: "100%",
  height: "460px",
  margin: "20px auto 0",
  border: "1px solid #777777",
  boxSizing: "border-box",
  overflow: "hidden",
};

const pointStyle = {
  position: "absolute",
  width: "30px",
  height: "30px",
  borderRadius: "50%",
  border: "1px solid #888888",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "10px",
  cursor: "pointer",
  lineHeight: "1",
  background: "#ffffff",
  color: "#111111",
  transform: "translate(-50%, -50%)",
  boxSizing: "border-box",
};

const coundownStyle = {
  fontSize: "8px",
  marginTop: "2px",
};

export default function App() {
  const [points, setPoints] = useState([]);
  const [totalPoint, setTotalPoint] = useState(0);
  const [pointCount, setPointCount] = useState("5");
  const [nextPoint, setNextPoint] = useState(1);
  const [hasStarted, setHasStarted] = useState(false);
  const [status, setStatus] = useState("idle");
  const [lastPointClicked, setLastPointClicked] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const totalPointRef = useRef(totalPoint);
  const statusRef = useRef(status);
  const nextPointRef = useRef(nextPoint);
  const lastPointClickedRef = useRef(lastPointClicked);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    lastPointClickedRef.current = lastPointClicked;
  }, [lastPointClicked]);

  useEffect(() => {
    nextPointRef.current = nextPoint;
  }, [nextPoint]);

  useEffect(() => {     
    totalPointRef.current = totalPoint;
  }, [totalPoint]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {     
    nextPointRef.current = nextPoint;
  }, [nextPoint]);

  useEffect(() => {
    if (status !== "playing") {
      return undefined;
    }

    const timerId = setInterval(() => {
      setElapsedMs((currentElapsedMs) => currentElapsedMs + TICK_MS);
    }, TICK_MS);

    return () => clearInterval(timerId);
  }, [status]);

  useEffect(() => {
    const countdownId = setInterval(() => {
      if (statusRef.current !== "playing") {
        return;
      }

      setPoints((currentPoints) =>{
        const nextPoints = currentPoints.map((point) => {
          if (!point.clicked) {
            return point;
          }

          return {
            ...point,
            remainingMS: Math.max(0, point.remainingMS - TICK_MS),
          };
      }).filter((point) => !point.clicked || point.remainingMS > 0);

      if (statusRef.current === "playing" && lastPointClickedRef.current && nextPoints.length === 0) {
        setStatus("cleared");
      }
      return nextPoints;
    });
  }, TICK_MS);

  return () => clearInterval(countdownId);
  }, []);

  useEffect(() => {
    if (!autoPlay || status !== "playing") {
      return undefined;
     }

     const autoPlayId = setInterval(() => {
      clickPoint(nextPointRef.current);
      }, 1400);

      return () => clearInterval(autoPlayId);
  }, [autoPlay, status]);

  function restartGame() {
    const count = Math.max(1, Number(pointCount));
    setTotalPoint(count);
    setPointCount(String(count));
    setPoints(createPoints(count));
    setNextPoint(1);
    setStatus("playing");
    setHasStarted(true);
    setLastPointClicked(false);
    setElapsedMs(0);
    setAutoPlay(false);
  }

  function clickPoint(id) {
    if(statusRef.current !== "playing") {
      return;
    }

    if (id !== nextPointRef.current) {
      setStatus("gameover");
      setAutoPlay(false);
      return;
    }

    setPoints((currentPoints) =>
      currentPoints.map((point) =>
        point.id === id 
          ? {...point, clicked: true, remainingMS: DISAPPEAR_MS } 
          : point,
        ),
      );

      if (id === totalPointRef.current) {
        setAutoPlay(false);
        setLastPointClicked(true);
        return;
      }

      setNextPoint(id + 1);
  };

  const titleText = status === "gameover" ? "GAME OVER" : status === "cleared" ? "ALL CLEARED!" : "LET'S PLAY";
  const titleColor = status === "gameover" ? "#d00000" : status === "cleared" ? "#007700" : "#000000";

  return (
    <div style={pageStyle}>
      <div style={appStyle}>
        <div style={headerStyle}>
          <h1 style={{ ...titleStyle, color: titleColor }}>{titleText}</h1>

          <div style={rowStyle}>
            <label style={labelStyle}>
              Point:
            </label>
            <input 
              id="points" 
              type="number" 
              value={pointCount} 
              style={inputStyle}
              onChange={(e) => setPointCount(e.target.value)}
            ></input>
          </div>

          <div style={rowStyle}>
            <span style={labelStyle}>Time:</span>
            {hasStarted && <span>{(elapsedMs / 1000).toFixed(1)}s</span>}
          </div>

          <div style={buttonRowStyle}>
            <span style={labelStyle}></span>
            <div style={buttonGroupStyle}>
              <button 
                style={buttonStyle} 
                onClick={restartGame}
              >
                Restart
              </button>
              {hasStarted && (
                <button style={buttonStyle} onClick={() => setAutoPlay((current) => !current)}>
                  {autoPlay ? "Auto Play Off" : "Auto Play On"}
                </button>
              )}
            </div>
          </div>
        </div>

        <div style={boardWrap}>
          <div style={board}>
            {points.map((point) => (
              <button
                key={point.id}
                style={{
                  ...pointStyle,
                  left: `${point.left}%`,
                  top: `${point.top}%`,
                  background: point.clicked ? "#f09f7f" : "#ffffff",
                  borderColor: point.clicked ? "#d00000" : "#888888",
                  zIndex: totalPoint - point.id + 1,
                }}
                onClick={() => clickPoint(point.id)}
            >
              <span>{point.id}</span>
              {point.clicked && (
                <span style={coundownStyle}>{(point.remainingMS / 1000).toFixed(1)}s</span>
              )}
            </button>
            )
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
