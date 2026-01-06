import { cn, snapToGrid } from '@/lib/utils';
import { useCallback, useEffect, useRef, useState } from 'react';

interface Element {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  fill?: string;
  stroke?: string;
  name?: string;
  roomType?: string;
}

interface Canvas2DProps {
  elements: Element[];
  selectedElement: string | null;
  onSelectElement: (id: string | null) => void;
  onAddElement: (element: Omit<Element, 'id'>) => void;
  onUpdateElement: (id: string, updates: Partial<Element>) => void;
  onDeleteElement: (id: string) => void;
  tool: string;
  zoom: number;
  showGrid: boolean;
}

export function Canvas2D({
  elements,
  selectedElement,
  onSelectElement,
  onAddElement,
  onUpdateElement,
  onDeleteElement,
  tool,
  zoom,
  showGrid,
}: Canvas2DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [drawStart, setDrawStart] = useState({ x: 0, y: 0 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  const GRID_SIZE = 20;

  // Resize canvas
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setCanvasSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply zoom and pan
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // Draw grid
    if (showGrid) {
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 0.5 / zoom;

      const gridSize = GRID_SIZE;
      const startX = Math.floor(-pan.x / zoom / gridSize) * gridSize;
      const startY = Math.floor(-pan.y / zoom / gridSize) * gridSize;
      const endX = startX + canvas.width / zoom + gridSize;
      const endY = startY + canvas.height / zoom + gridSize;

      for (let x = startX; x <= endX; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
        ctx.stroke();
      }

      for (let y = startY; y <= endY; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
        ctx.stroke();
      }
    }

    // Draw elements
    elements.forEach((element) => {
      const isSelected = element.id === selectedElement;

      ctx.save();
      ctx.translate(element.x + element.width / 2, element.y + element.height / 2);
      if (element.rotation) {
        ctx.rotate((element.rotation * Math.PI) / 180);
      }
      ctx.translate(-element.width / 2, -element.height / 2);

      // Fill
      ctx.fillStyle = element.fill || '#e2e8f0';
      ctx.fillRect(0, 0, element.width, element.height);

      // Stroke
      ctx.strokeStyle = isSelected ? '#3b82f6' : element.stroke || '#94a3b8';
      ctx.lineWidth = isSelected ? 3 / zoom : 2 / zoom;
      ctx.strokeRect(0, 0, element.width, element.height);

      // Label
      if (element.name) {
        ctx.fillStyle = '#1f2937';
        ctx.font = `${12 / zoom}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(element.name, element.width / 2, element.height / 2);
      }

      // Selection handles
      if (isSelected) {
        const handleSize = 8 / zoom;
        ctx.fillStyle = '#3b82f6';
        
        // Corners
        ctx.fillRect(-handleSize / 2, -handleSize / 2, handleSize, handleSize);
        ctx.fillRect(element.width - handleSize / 2, -handleSize / 2, handleSize, handleSize);
        ctx.fillRect(-handleSize / 2, element.height - handleSize / 2, handleSize, handleSize);
        ctx.fillRect(element.width - handleSize / 2, element.height - handleSize / 2, handleSize, handleSize);
      }

      ctx.restore();
    });

    ctx.restore();
  }, [elements, selectedElement, zoom, pan, showGrid, canvasSize]);

  const getMousePos = useCallback((e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left - pan.x) / zoom,
      y: (e.clientY - rect.top - pan.y) / zoom,
    };
  }, [pan, zoom]);

  const getElementAtPos = useCallback((pos: { x: number; y: number }) => {
    // Check in reverse order (top elements first)
    for (let i = elements.length - 1; i >= 0; i--) {
      const el = elements[i];
      if (
        pos.x >= el.x &&
        pos.x <= el.x + el.width &&
        pos.y >= el.y &&
        pos.y <= el.y + el.height
      ) {
        return el;
      }
    }
    return null;
  }, [elements]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const pos = getMousePos(e);

    if (tool === 'pan') {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    if (tool === 'select') {
      const element = getElementAtPos(pos);
      if (element) {
        onSelectElement(element.id);
        setIsDragging(true);
        setDragStart({ x: pos.x - element.x, y: pos.y - element.y });
      } else {
        onSelectElement(null);
      }
      return;
    }

    if (tool === 'rectangle') {
      setIsDrawing(true);
      setDrawStart(pos);
    }
  }, [tool, pan, getMousePos, getElementAtPos, onSelectElement]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (tool === 'pan' && isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
      return;
    }

    if (tool === 'select' && isDragging && selectedElement) {
      const pos = getMousePos(e);
      const newX = snapToGrid(pos.x - dragStart.x, GRID_SIZE);
      const newY = snapToGrid(pos.y - dragStart.y, GRID_SIZE);
      onUpdateElement(selectedElement, { x: newX, y: newY });
      return;
    }

    if (tool === 'rectangle' && isDrawing) {
      // Preview would be shown here
    }
  }, [tool, isDragging, isDrawing, selectedElement, dragStart, getMousePos, onUpdateElement]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (tool === 'rectangle' && isDrawing) {
      const pos = getMousePos(e);
      const x = Math.min(drawStart.x, pos.x);
      const y = Math.min(drawStart.y, pos.y);
      const width = Math.abs(pos.x - drawStart.x);
      const height = Math.abs(pos.y - drawStart.y);

      if (width > 20 && height > 20) {
        onAddElement({
          type: 'room',
          x: snapToGrid(x, GRID_SIZE),
          y: snapToGrid(y, GRID_SIZE),
          width: snapToGrid(width, GRID_SIZE),
          height: snapToGrid(height, GRID_SIZE),
          roomType: 'LIVING_ROOM',
          name: 'New Room',
          fill: '#e2e8f0',
        });
      }
    }

    setIsDragging(false);
    setIsDrawing(false);
  }, [tool, isDrawing, drawStart, getMousePos, onAddElement]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Delete' && selectedElement) {
      onDeleteElement(selectedElement);
    }
  }, [selectedElement, onDeleteElement]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div ref={containerRef} className="h-full w-full overflow-hidden">
      <canvas
        ref={canvasRef}
        width={canvasSize.width}
        height={canvasSize.height}
        className={cn(
          'cursor-default',
          tool === 'pan' && 'cursor-grab',
          tool === 'pan' && isDragging && 'cursor-grabbing',
          tool === 'rectangle' && 'cursor-crosshair'
        )}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}
