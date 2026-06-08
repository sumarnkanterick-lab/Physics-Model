import React, { useRef, useState, useEffect } from 'react';
import { PhysicsEquation } from '../types';
import { Play, Pause, Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

interface ThreeDGrapherProps {
  activeEq: PhysicsEquation;
  simValues: Record<string, number>;
  coherencePercentage: number;
}

interface Point3D {
  x: number; // variable B (normalizes to -1 to 1)
  y: number; // variable C (normalizes to -1 to 1)
  z: number; // variable A (normalizes to -0.8 to 0.8)
}

interface ProjectedPoint {
  x: number; // canvas x
  y: number; // canvas y
  depth: number; // rotated y-axis value for depth sorting
  original: Point3D;
}

export default function ThreeDGrapher({ activeEq, simValues, coherencePercentage }: ThreeDGrapherProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Screen variables
  const [dimensions, setDimensions] = useState({ width: 300, height: 240 });
  const [zoom, setZoom] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(0.5); // Rotation around X-axis
  const [yaw, setYaw] = useState<number>(0.6); // Rotation around Z-axis
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);
  const [showWireframe, setShowWireframe] = useState<boolean>(false);

  // Mouse drag state
  const isDragging = useRef<boolean>(false);
  const lastMousePos = useRef({ x: 0, y: 0 });

  const varA = activeEq.variables[0]; // Vertical target
  const varB = activeEq.variables[1]; // Horiz X
  const varC = activeEq.variables[2]; // Horiz Y

  // Handle Resize using ResizeObserver
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: Math.max(width, 200),
          height: Math.max(height, 220),
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Continuous auto-rotation ticking
  useEffect(() => {
    if (!isAutoRotating || isDragging.current) return;
    let animId: number;
    const tick = () => {
      setYaw((y) => (y + 0.005) % (Math.PI * 2));
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isAutoRotating]);

  // Read current simulator values or default values
  const getSimValue = (symbol: string, def: number) => {
    const val = simValues[symbol];
    return typeof val === 'number' && !isNaN(val) ? val : def;
  };

  const currentA = getSimValue(varA.symbol, varA.defaultValue);
  const currentB = getSimValue(varB.symbol, varB.defaultValue);
  const currentC = getSimValue(varC.symbol, varC.defaultValue);

  const render3DPlot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear with clean slate color
    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    const scale = Math.min(dimensions.width, dimensions.height) * 0.35 * zoom;
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2 + 10;

    // Helper to project 3D point to 2D
    const project = (p: Point3D): ProjectedPoint => {
      // Rotate around Z axis (yaw)
      const xRotatedZ = p.x * Math.cos(yaw) - p.y * Math.sin(yaw);
      const yRotatedZ = p.x * Math.sin(yaw) + p.y * Math.cos(yaw);
      const zRotatedZ = p.z;

      // Rotate around X axis (pitch)
      const xRotated = xRotatedZ;
      const yRotated = yRotatedZ * Math.cos(pitch) - zRotatedZ * Math.sin(pitch);
      const zRotated = yRotatedZ * Math.sin(pitch) + zRotatedZ * Math.cos(pitch);

      // Simple orthographic rendering coordinates
      return {
        x: centerX + xRotated * scale,
        y: centerY - zRotated * scale,
        depth: yRotated, // larger yRotated means deeper into screen (further from camera)
        original: p,
      };
    };

    // Axes bounds definition
    const cageMinX = -1.0;
    const cageMaxX = 1.0;
    const cageMinY = -1.0;
    const cageMaxY = 1.0;
    const cageMinZ = -0.8;
    const cageMaxZ = 0.8;

    // Generate grid points of the surface: A = B * C
    // normalized coordinate bounds are x in [-1, 1], y in [-1, 1], z in [-0.8, 0.8]
    const gridResolution = 14;
    const quads: Array<{
      pts: [ProjectedPoint, ProjectedPoint, ProjectedPoint, ProjectedPoint];
      avgDepth: number;
      centerZ: number;
    }> = [];

    // Helper to get normalized height from variables values
    const evaluateSurfaceValue = (normX: number, normY: number) => {
      // Map normX (-1 to 1) to Variable B range
      const bValue = varB.min + ((normX + 1) / 2) * (varB.max - varB.min);
      // Map normY (-1 to 1) to Variable C range
      const cValue = varC.min + ((normY + 1) / 2) * (varC.max - varC.min);
      // Mathematical product
      const aValue = bValue * cValue;
      // Map raw aValue back to normZ (-0.8 to 0.8)
      const aNorm = (aValue - varA.min) / (varA.max - varA.min);
      const normZ = (Math.max(0, Math.min(1, aNorm)) * 2 - 1) * 0.8;
      return normZ;
    };

    for (let i = 0; i < gridResolution; i++) {
      for (let j = 0; j < gridResolution; j++) {
        const nx1 = -1.0 + (i / gridResolution) * 2;
        const nx2 = -1.0 + ((i + 1) / gridResolution) * 2;
        const ny1 = -1.0 + (j / gridResolution) * 2;
        const ny2 = -1.0 + ((j + 1) / gridResolution) * 2;

        const nz11 = evaluateSurfaceValue(nx1, ny1);
        const nz21 = evaluateSurfaceValue(nx2, ny1);
        const nz22 = evaluateSurfaceValue(nx2, ny2);
        const nz12 = evaluateSurfaceValue(nx1, ny2);

        const p1 = project({ x: nx1, y: ny1, z: nz11 });
        const p2 = project({ x: nx2, y: ny1, z: nz21 });
        const p3 = project({ x: nx2, y: ny2, z: nz22 });
        const p4 = project({ x: nx1, y: ny2, z: nz12 });

        const avgDepth = (p1.depth + p2.depth + p3.depth + p4.depth) / 4;
        const centerZ = (nz11 + nz21 + nz22 + nz12) / 4;

        quads.push({
          pts: [p1, p2, p3, p4],
          avgDepth,
          centerZ,
        });
      }
    }

    // Sort objects back-to-front by depth (Painter's Algorithm)
    // Larger depth (y value deeper inside the screen) goes first to be drawn under closer elements
    quads.sort((a, b) => b.avgDepth - a.avgDepth);

    // Bounding Box cage corners for wireframe drawing
    const cagePoints = {
      c000: project({ x: cageMinX, y: cageMinY, z: cageMinZ }),
      c100: project({ x: cageMaxX, y: cageMinY, z: cageMinZ }),
      c110: project({ x: cageMaxX, y: cageMaxY, z: cageMinZ }),
      c010: project({ x: cageMinX, y: cageMaxY, z: cageMinZ }),
      c001: project({ x: cageMinX, y: cageMinY, z: cageMaxZ }),
      c101: project({ x: cageMaxX, y: cageMinY, z: cageMaxZ }),
      c111: project({ x: cageMaxX, y: cageMaxY, z: cageMaxZ }),
      c011: project({ x: cageMinX, y: cageMaxY, z: cageMaxZ }),
    };

    // Draw background grid lines (cage edges that are in the background)
    // Sort cage faces or just draw back-half lines based on yaw/pitch
    // For simplicity and gorgeous aesthetic structure, draw cage outline nicely
    const drawLine = (pA: ProjectedPoint, pB: ProjectedPoint, color: string, width = 1, dashed = false) => {
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (dashed) {
        ctx.setLineDash([3, 3]);
      } else {
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]); // reset
    };

    // Cage base limits (bottom square grid at Z = -0.8)
    drawLine(cagePoints.c000, cagePoints.c100, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c100, cagePoints.c110, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c110, cagePoints.c010, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c010, cagePoints.c000, 'rgba(255,255,255,0.04)', 1);

    // Cage pillars
    drawLine(cagePoints.c000, cagePoints.c001, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c100, cagePoints.c101, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c110, cagePoints.c111, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c010, cagePoints.c011, 'rgba(255,255,255,0.04)', 1);

    // Cage ceiling caps (Z = 0.8)
    drawLine(cagePoints.c001, cagePoints.c101, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c101, cagePoints.c111, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c111, cagePoints.c011, 'rgba(255,255,255,0.04)', 1);
    drawLine(cagePoints.c011, cagePoints.c001, 'rgba(255,255,255,0.04)', 1);

    // Plot Surface Quads
    quads.forEach((quad) => {
      ctx.beginPath();
      ctx.moveTo(quad.pts[0].x, quad.pts[0].y);
      ctx.lineTo(quad.pts[1].x, quad.pts[1].y);
      ctx.lineTo(quad.pts[2].x, quad.pts[2].y);
      ctx.lineTo(quad.pts[3].x, quad.pts[3].y);
      ctx.closePath();

      if (!showWireframe) {
        // Shading color gradient based on height centerZ (-0.8 to 0.8)
        // Shift to 0 to 1
        const heightFactor = (quad.centerZ + 0.8) / 1.6;
        // Blend teal (coherence/balance, cyan) and amber/gold (deviation/excitation)
        const tealColor = 'rgba(20, 184, 166, ';
        const goldColor = 'rgba(212, 175, 55, ';
        
        ctx.fillStyle = `rgba(${Math.floor(20 + 192 * heightFactor)}, ${Math.floor(184 - 9 * heightFactor)}, ${Math.floor(166 - 111 * heightFactor)}, 0.12)`;
        ctx.fill();
      }

      // Wireframe contour lines
      ctx.strokeStyle = showWireframe ? 'rgba(57, 219, 219, 0.25)' : 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    });

    // Draw Core Coordinate Axes (Highlighting origins)
    const axesOrigin = { x: -1.0, y: -1.0, z: -0.8 }; // Lower left corner is logical relative index
    const axisBEnd = { x: 1.0, y: -1.0, z: -0.8 };
    const axisCEnd = { x: -1.0, y: 1.0, z: -0.8 };
    const axisAEnd = { x: -1.0, y: -1.0, z: 0.8 };

    const pOrigin = project(axesOrigin);
    const pB = project(axisBEnd);
    const pC = project(axisCEnd);
    const pA = project(axisAEnd);

    // Draw beautiful vector axes
    drawLine(pOrigin, pB, 'rgba(45, 212, 191, 0.4)', 2.0); // Variable B (Teal)
    drawLine(pOrigin, pC, 'rgba(168, 85, 247, 0.4)', 2.0); // Variable C (Purple)
    drawLine(pOrigin, pA, 'rgba(212, 175, 55, 0.4)', 2.0); // Variable A (Gold)

    // Add Axes Arrow heads
    const drawArrowHead = (from: ProjectedPoint, to: ProjectedPoint, color: string) => {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const angle = Math.atan2(dy, dx);
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(to.x - 7 * Math.cos(angle - Math.PI / 6), to.y - 7 * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(to.x - 7 * Math.cos(angle + Math.PI / 6), to.y - 7 * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };
    drawArrowHead(pOrigin, pB, 'rgba(45, 212, 191, 0.6)');
    drawArrowHead(pOrigin, pC, 'rgba(168, 85, 247, 0.6)');
    drawArrowHead(pOrigin, pA, 'rgba(212, 175, 55, 0.6)');

    // Render Text labels in 3D projection
    ctx.font = 'bold 9px JetBrains Mono, monospace';
    
    // Label B
    ctx.fillStyle = '#2dd4bf';
    ctx.fillText(`${varB.symbol} (${varB.unit.split(' ')[0]})`, pB.x + 8, pB.y);

    // Label C
    ctx.fillStyle = '#a855f7';
    ctx.fillText(`${varC.symbol} (${varC.unit.split(' ')[0]})`, pC.x - 20, pC.y + 12);

    // Label A
    ctx.fillStyle = '#d4af37';
    ctx.fillText(`${varA.symbol} (${varA.unit.split(' ')[0]})`, pA.x - 15, pA.y - 8);

    // Ticks & Tick Text labels
    ctx.font = '8px monospace';
    ctx.fillStyle = '#71717a';
    ctx.fillText(Number(varB.min.toFixed(0)).toString(), pOrigin.x - 2, pOrigin.y + 10);
    ctx.fillText(Number(varB.max.toFixed(0)).toString(), pB.x - 2, pB.y + 10);
    ctx.fillText(Number(varC.max.toFixed(0)).toString(), pC.x - 8, pC.y + 18);
    ctx.fillText(Number(varA.max.toFixed(0)).toString(), pA.x - 14, pA.y + 3);

    // DRAW THE ACTIVE POINT IN 3D
    // First, normalize current slider values
    const normB = (currentB - varB.min) / (varB.max - varB.min);
    const normC = (currentC - varC.min) / (varC.max - varC.min);
    const normA = (currentA - varA.min) / (varA.max - varA.min);

    // Map to coordinate space ranges: [-1, 1] for x/y, and [-0.8, 0.8] for z.
    const activePt3D: Point3D = {
      x: -1.0 + normB * 2,
      y: -1.0 + normC * 2,
      z: -0.8 + Math.max(0, Math.min(1, normA)) * 1.6,
    };

    const pActive = project(activePt3D);

    // Projected base point on floor (Z_min)
    const activeBasePt3D: Point3D = {
      x: activePt3D.x,
      y: activePt3D.y,
      z: cageMinZ,
    };
    const pActiveBase = project(activeBasePt3D);

    // Floor projected ticks on back grids
    const ptXAxisProj: Point3D = { x: activePt3D.x, y: cageMinY, z: cageMinZ };
    const ptYAxisProj: Point3D = { x: cageMinX, y: activePt3D.y, z: cageMinZ };
    const pXProj = project(ptXAxisProj);
    const pYProj = project(ptYAxisProj);

    // Projections to vertical vertical axis
    const ptZAxisProj: Point3D = { x: cageMinX, y: cageMinY, z: activePt3D.z };
    const pZProj = project(ptZAxisProj);

    // Draw dashed 3D Projection grid lines to pinpoint position context
    const dashColor = 'rgba(255, 255, 255, 0.25)';
    drawLine(pActive, pActiveBase, dashColor, 1.0, true);
    drawLine(pActive, pZProj, 'rgba(212, 175, 55, 0.35)', 1.0, true);
    drawLine(pActiveBase, pXProj, 'rgba(45, 212, 191, 0.35)', 1.0, true);
    drawLine(pActiveBase, pYProj, 'rgba(168, 85, 247, 0.35)', 1.0, true);

    // Draw active projected dots on coordinates
    const drawTinyDot = (pt: ProjectedPoint, color: string) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    };
    drawTinyDot(pXProj, '#2dd4bf');
    drawTinyDot(pYProj, '#a855f7');
    drawTinyDot(pZProj, '#d4af37');

    // Draw the main active point sphere in space with beautiful gradient and drop shadow glow
    const isCoherent = coherencePercentage > 95;
    const markerColor = isCoherent ? '#2dd4bf' : '#f59e0b';
    const radius = 6.5 + Math.sin(Date.now() / 150) * 1.0; // Pulsate sizing

    // Pulse Radial Glow
    const gradient = ctx.createRadialGradient(
      pActive.x,
      pActive.y,
      1,
      pActive.x,
      pActive.y,
      radius * 2.5
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.3, markerColor);
    gradient.addColorStop(0.6, isCoherent ? 'rgba(45, 212, 191, 0.25)' : 'rgba(245, 158, 11, 0.25)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.beginPath();
    ctx.arc(pActive.x, pActive.y, radius * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Solid inner core
    ctx.beginPath();
    ctx.arc(pActive.x, pActive.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = markerColor;
    ctx.lineWidth = 1.5;
    ctx.fill();
    ctx.stroke();

    // Render exact coordinates value above point
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(
      `P(${currentB.toFixed(1)}, ${currentC.toFixed(1)}, ${currentA.toFixed(1)})`,
      pActive.x,
      pActive.y - 12
    );
  };

  // Re-draw on state triggers
  useEffect(() => {
    let animId: number;
    const loop = () => {
      render3DPlot();
      if (isAutoRotating) {
        animId = requestAnimationFrame(loop);
      }
    };
    if (isAutoRotating) {
      animId = requestAnimationFrame(loop);
    } else {
      render3DPlot();
    }
    return () => cancelAnimationFrame(animId);
  }, [dimensions, zoom, pitch, yaw, showWireframe, simValues, activeEq, coherencePercentage]);

  // Drag listeners
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;

    setYaw((y) => (y + dx * 0.007) % (Math.PI * 2));
    setPitch((p) => Math.max(0.1, Math.min(Math.PI / 2 - 0.1, p - dy * 0.007)));

    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDragging.current = true;
      lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - lastMousePos.current.x;
    const dy = e.touches[0].clientY - lastMousePos.current.y;

    setYaw((y) => (y + dx * 0.007) % (Math.PI * 2));
    setPitch((p) => Math.max(0.1, Math.min(Math.PI / 2 - 0.1, p - dy * 0.007)));

    lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  return (
    <div className="flex flex-col h-full justify-between">
      {/* 3D Viewport Controls row */}
      <div className="flex justify-between items-center gap-2 mb-2 bg-slate-900/60 p-2 rounded-xl border border-slate-850">
        <div className="flex gap-1">
          <button
            onClick={() => setIsAutoRotating(!isAutoRotating)}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${isAutoRotating ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'text-slate-400 hover:text-white border border-transparent'}`}
            title={isAutoRotating ? "Pause Auto-Rotation" : "Resume Auto-Rotation"}
          >
            {isAutoRotating ? <Pause size={13} /> : <Play size={13} />}
          </button>
          
          <button
            onClick={() => {
              setPitch(0.5);
              setYaw(0.6);
              setZoom(1.0);
              render3DPlot();
            }}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            title="Reset Perspective Orientation"
          >
            <RotateCcw size={13} />
          </button>

          <button
            onClick={() => setShowWireframe(!showWireframe)}
            className={`px-2 py-0.5 text-[9px] font-mono rounded-lg transition-colors cursor-pointer border ${showWireframe ? 'bg-teal-500/15 text-teal-300 border-teal-500/20' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
            title="Toggle Wireframe Rendering"
          >
            {showWireframe ? "Slices" : "Solid Mesh"}
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
            title="Zoom Out"
          >
            <ZoomOut size={12} />
          </button>
          <span className="text-[9px] font-mono text-slate-500 w-8 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(2.0, z + 0.1))}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
            title="Zoom In"
          >
            <ZoomIn size={12} />
          </button>
        </div>
      </div>

      {/* Main interactive viewport */}
      <div 
        ref={containerRef}
        className="w-full flex-grow relative bg-slate-950/45 rounded-2xl border border-slate-900/80 overflow-hidden select-none cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
      >
        <canvas
          ref={canvasRef}
          width={dimensions.width}
          height={dimensions.height}
          className="absolute inset-0 block w-full h-full"
        />

        <div className="absolute bottom-2.5 right-3 bg-slate-950/80 border border-slate-900/90 text-[8px] font-mono text-slate-500 px-2 py-1 rounded-md backdrop-blur-sm pointer-events-none">
          Drag to rotate space
        </div>
      </div>
    </div>
  );
}
