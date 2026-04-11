import { useRef, useEffect, useState } from "react";
import { io } from "socket.io-client";

export default function Drawingcanvas() {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const isEraserRef = useRef(false);
  const socketRef = useRef(null);

  const [penColor, setPenColor] = useState("#000000");
  const [penWidth, setPenWidth] = useState(3);



  useEffect(() => {
    socketRef.current = io("http://localhost:5001");

    socketRef.current.on("connect", () => {
      console.log("connected to server");
    });
  
    socketRef.current.on("disconnect", () => {
      console.log("Disconnected from server");
    });

    return () => {
      socketRef.current.off("connect");
      socketRef.current.off("disconnect");
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const room = Math.random().toString(36).substring(2, 8);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    socketRef.current.emit("join", {
      room: room,
      username: "twin"
    });

    socketRef.current.emit("leave", {
      room: room,
      username: "twin"
    });

    const getMousePos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const startDrawing = (e) => {
      isDrawingRef.current = true;

      const { x, y } = getMousePos(e);
      ctx.beginPath();
      ctx.moveTo(x, y);

      socketRef.current.emit("startDrawing", { x, y });
    };

    const finishDrawing = () => {
      isDrawingRef.current = false;
      ctx.beginPath();

      socketRef.current.emit("finishDrawing");
    };

    const draw = (e) => {
      if (!isDrawingRef.current) return;

      ctx.lineWidth = penWidth;

      if (isEraserRef.current) {
        ctx.globalCompositeOperation = "destination-out";
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = penColor;
      }

      const { x, y } = getMousePos(e);
      ctx.lineTo(x, y);
      ctx.stroke();

      socketRef.current.emit("draw", {
        room: room,
        x,
        y,
        penColor,
        penWidth,
        isEraser: isEraserRef.current,
      });
    };

    //recieve drawing from other clients
    socketRef.current.on("draw", (data) => {
      const { x, y, penColor, penWidth, isEraser } = data;

      ctx.lineWidth = penWidth;

      if (isEraser) {
        ctx.globalCompositeOperation = "destination-out";
      } else {
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = penColor;
      }

      ctx.lineTo(x, y);
      ctx.stroke();
    });

    socketRef.current.on("startDrawing", ({ x, y }) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
    });

    socketRef.current.on("finishDrawing", () => {
      ctx.beginPath();
    });

    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mouseup", finishDrawing);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseleave", finishDrawing);

    return () => {
      canvas.removeEventListener("mousedown", startDrawing);
      canvas.removeEventListener("mouseup", finishDrawing);
      canvas.removeEventListener("mousemove", draw);
      canvas.removeEventListener("mouseleave", finishDrawing);

      socketRef.current.off("draw");
      socketRef.current.off("startDrawing");
      socketRef.current.off("finishDrawing");
    };
  }, [penColor, penWidth]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    socketRef.current.emit("clearCanvas");
  };

  useEffect(() => {
    socketRef.current.on("clearCanvas", () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    return () => socketRef.current.off("clearCanvas");
  }, []);

  const activateEraser = () => {
    isEraserRef.current = true;
  };

  const activatePen = () => {
    isEraserRef.current = false;
  };

  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <input
          type="color"
          value={penColor}
          onChange={(e) => {
            setPenColor(e.target.value);
            activatePen();
          }}
        />
        <button onClick={() => setPenWidth(2)}>Thin</button>
        <button onClick={() => setPenWidth(5)}>Medium</button>
        <button onClick={() => setPenWidth(10)}>Large</button>

        <button onClick={activateEraser}>Eraser</button>
        <button onClick={clearCanvas}>Clear</button>
      </div>

      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        style={{ border: "1px solid black" }}
      />
    </div>
  );
}
