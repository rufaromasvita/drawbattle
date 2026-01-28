import { useRef, useEffect, useState } from "react";

export default function Drawingcanvas() {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const isEraserRef = useRef(false);
  const [penColor, setPenColor] = useState("#000000");
  const [penWidth, setPenWidth] = useState(3);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = penWidth;
    ctx.strokeStyle = penColor;
    
    const getMousePos = (e) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const startDrawing = (e) => {
      isDrawingRef.current = true;
      const { x, y } = getMousePos(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
    };

    const finishDrawing = () => {
      isDrawingRef.current = false;
      ctx.beginPath();
    };

    const draw = (e) => {
      if (!isDrawingRef.current) return;
      
      ctx.lineWidth = penWidth;
      if (isEraserRef.current) {
        ctx.globalCompositeOperation = 'destination-out';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = penColor;
      }
      const {x, y } = getMousePos(e);
      ctx.lineTo(x, y);
      ctx.stroke();
    
    };

    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mouseup", finishDrawing);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseleave", finishDrawing);

    return () => {
      //Clean up code
      canvas.removeEventListener("mousedown", startDrawing);
      canvas.removeEventListener("mouseup", finishDrawing);
      canvas.removeEventListener("mousemove", draw);
      canvas.removeEventListener("mouseleave", finishDrawing);
    };
  }, [penColor, penWidth]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const activateEraser = () => {
    isEraserRef.current = true;
  }
  
  const activatePen = () => {
    isEraserRef.current = false;
  }

  return (
    <div>
      {/* TOOLBAR */}
      <div style={{ marginBottom: "100px" }}>
        {/* COLORS */}
        <button onClick={() => {setPenColor("#000000"); activatePen()}}>Black</button>
        <button onClick={() => {setPenColor("red"); activatePen()}}>Red</button>
        <button onClick={() => {setPenColor("blue"); activatePen()}}>Blue</button>
        <button onClick={() => {setPenColor("green"); activatePen()}}>Green</button>

        {/* SIZES */}
        <button onClick={() => setPenWidth(2)}>Thin</button>
        <button onClick={() => setPenWidth(5)}>Medium</button>
        <button onClick={() => setPenWidth(10)}>Large</button>

        {/*ERASER */}
        <button onClick={activateEraser}>Eraser</button>

        {/* CLEAR */}
        <button onClick={clearCanvas}>Clear</button>
      </div>

      {/* CANVAS */}
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        style={{ border: "1px solid black" }}
      />
    </div>
  );
}
