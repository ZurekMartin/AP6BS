'use client'

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { GridObject, ObjectType, Point } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, GRID_SIZE } from '../constants';
import { DEFAULT_ROUTING_CONFIG, RoutingConfig } from '../config/routing';
import { GridManager } from '../../utils/gridUtils';
import { PathFinder } from '../../utils/pathUtils';
import { GridRenderer } from '../../utils/renderUtils';

export default function PlannerPage() {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [objects, setObjects] = useState<GridObject[]>([]);
  const [selectedTool, setSelectedTool] = useState<
    'window' | 'door' | 'fiberStart' | 'fiberEnd' | 'wall' | 'servicePoint' | 'erase' | null
  >(null);
  const [showGrid, setShowGrid] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [currentPoint, setCurrentPoint] = useState<Point | null>(null);
  const [fiberPaths, setFiberPaths] = useState<Point[][]>([]);
  const [routingConfig, setRoutingConfig] = useState<RoutingConfig>(DEFAULT_ROUTING_CONFIG);
  const gridManagerRef = useRef<GridManager | null>(null);
  const rendererRef = useRef<GridRenderer | null>(null);
  const [isErasing, setIsErasing] = useState(false);
  const [lastErasePoint, setLastErasePoint] = useState<Point | null>(null);

  useEffect(() => {
    document.title = t("navigation.planner");
  }, [t]);

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        gridManagerRef.current = new GridManager(CANVAS_WIDTH, CANVAS_HEIGHT, routingConfig);
        rendererRef.current = new GridRenderer(ctx);
      }
    }
  }, []);

  useEffect(() => {
    if (gridManagerRef.current) {
      gridManagerRef.current.setRoutingConfig(routingConfig);
      gridManagerRef.current.updateGrid(objects);
      drawAll();
    }
  }, [routingConfig, objects]);

  useEffect(() => {
    drawAll();
  }, [showGrid, currentPoint, fiberPaths]);

  const drawAll = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !rendererRef.current) return;
    
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    if (showGrid) {
      rendererRef.current.drawGrid(CANVAS_WIDTH, CANVAS_HEIGHT);
    }
    
    objects.forEach(obj => rendererRef.current?.drawObject(obj));
    drawTemporaryWall(ctx);
    fiberPaths.forEach(path => rendererRef.current?.drawFiberPath(path));
  };

  const drawTemporaryWall = (ctx: CanvasRenderingContext2D) => {
    if (isDrawing && startPoint && currentPoint && selectedTool === 'wall') {
      ctx.beginPath();
      ctx.moveTo(startPoint.x, startPoint.y);
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  };

  const findAllFiberPaths = () => {
    setFiberPaths([]);
    
    const startObjects = objects.filter(obj => obj.type === 'fiberStart');
    if (startObjects.length !== 1) {
      console.warn("Musí být přesně jeden počáteční bod vlákna.");
      return;
    }
    
    const endObjects = objects.filter(obj => obj.type === 'fiberEnd');
    if (endObjects.length === 0) {
      console.warn("Nejsou definovány žádné koncové body vláken.");
      return;
    }
    
    if (!gridManagerRef.current) return;
    
    const grid = gridManagerRef.current.getGrid();
    const pathFinder = new PathFinder(grid, routingConfig);
    
    const start: Point = { x: startObjects[0].x, y: startObjects[0].y };
    const paths: Point[][] = [];
    
    for (const endObj of endObjects) {
      const end: Point = { x: endObj.x, y: endObj.y };
      const path = pathFinder.findPath(start, end);
      
      if (path && path.length > 0) {
        paths.push(path);
      }
    }
    
    setFiberPaths(paths);
  };

  const snapToGridCenter = (x: number, y: number): Point => {
    return {
      x: Math.floor(x / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2,
      y: Math.floor(y / GRID_SIZE) * GRID_SIZE + GRID_SIZE / 2
    };
  };

  const distanceToLine = (point: Point, lineStart: Point, lineEnd: Point) => {
    const A = point.x - lineStart.x;
    const B = point.y - lineStart.y;
    const C = lineEnd.x - lineStart.x;
    const D = lineEnd.y - lineStart.y;
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;
    let xx, yy;
    if (param < 0) {
      xx = lineStart.x;
      yy = lineStart.y;
    } else if (param > 1) {
      xx = lineEnd.x;
      yy = lineEnd.y;
    } else {
      xx = lineStart.x + param * C;
      yy = lineStart.y + param * D;
    }
    const dx = point.x - xx;
    const dy = point.y - yy;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const updateObjectOnWall = (x: number, y: number, type: 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd') => {
    const objectConfig = {
      'window': { 
        width: GRID_SIZE * 5, 
        height: GRID_SIZE, 
        wallThreshold: GRID_SIZE / 2,
        usePerpendicularDirection: true,
        removeExisting: false,
        eraseRadius: GRID_SIZE * 2.5
      },
      'door': { 
        width: GRID_SIZE * 2 * 2,
        height: GRID_SIZE * 2,
        wallThreshold: GRID_SIZE / 2,
        usePerpendicularDirection: true,
        removeExisting: false,
        eraseRadius: GRID_SIZE * 2
      },
      'servicePoint': { 
        width: GRID_SIZE, 
        height: GRID_SIZE / 2,
        wallThreshold: GRID_SIZE / 2,
        usePerpendicularDirection: true, 
        removeExisting: false,
        eraseRadius: GRID_SIZE
      },
      'fiberStart': {
        width: GRID_SIZE,
        height: GRID_SIZE / 2,
        wallThreshold: 0,
        usePerpendicularDirection: false,
        removeExisting: true,
        eraseRadius: GRID_SIZE
      },
      'fiberEnd': {
        width: GRID_SIZE,
        height: GRID_SIZE / 2,
        wallThreshold: 0,
        usePerpendicularDirection: false,
        removeExisting: false,
        eraseRadius: GRID_SIZE
      },
      'wall': {
        wallThreshold: GRID_SIZE / 2,
        eraseRadius: GRID_SIZE / 2
      }
    };
    
    const config = objectConfig[type];
    
    if (config.removeExisting) {
      const newObjects = objects.filter(obj => obj.type !== type);
      newObjects.push({ type: type as ObjectType, x, y });
      setObjects(newObjects);
      return;
    }
    
    if (config.wallThreshold === 0) {
      setObjects(prev => [...prev, { type: type as ObjectType, x, y }]);
      return;
    }
    
    let modified = false;
    const newObjects: GridObject[] = [];
    
    for (const obj of objects) {
      if (obj.type === 'wall' && obj.x2 !== undefined && obj.y2 !== undefined) {
        const P = { x, y };
        const A = { x: obj.x, y: obj.y };
        const B = { x: obj.x2, y: obj.y2 };
        const dist = distanceToLine(P, A, B);
        
        if (dist < config.wallThreshold) {
          const ABx = B.x - A.x;
          const ABy = B.y - A.y;
          const ABLength = Math.sqrt(ABx * ABx + ABy * ABy);
          if (ABLength === 0) continue;
          
          const ABUnit = { x: ABx / ABLength, y: ABy / ABLength };
          
          const APx = P.x - A.x;
          const APy = P.y - A.y;
          const projLength = APx * ABUnit.x + APy * ABUnit.y;
          
          const Q = { x: A.x + ABUnit.x * projLength, y: A.y + ABUnit.y * projLength };
          
          const perpUnit = { x: -ABUnit.y, y: ABUnit.x };
          
          const halfWidth = config.width / 2;
          const Q1 = { 
            x: Q.x - ABUnit.x * halfWidth, 
            y: Q.y - ABUnit.y * halfWidth 
          };
          const Q2 = { 
            x: Q.x + ABUnit.x * halfWidth, 
            y: Q.y + ABUnit.y * halfWidth 
          };
          
          const seg1Length = Math.hypot(Q1.x - A.x, Q1.y - A.y);
          const seg2Length = Math.hypot(B.x - Q2.x, B.y - Q2.y);
          
          if (seg1Length > 4) {
            newObjects.push({ type: 'wall' as ObjectType, x: A.x, y: A.y, x2: Q1.x, y2: Q1.y });
          }
          if (seg2Length > 4) {
            newObjects.push({ type: 'wall' as ObjectType, x: Q2.x, y: Q2.y, x2: B.x, y2: B.y });
          }
          
          const newObj: GridObject = { 
            type: type as ObjectType, 
            x: Q.x, 
            y: Q.y
          };
          
          if (config.usePerpendicularDirection) {
            newObj.x2 = Q.x + perpUnit.x * config.height;
            newObj.y2 = Q.y + perpUnit.y * config.height;
          }
          
          newObjects.push(newObj);
          modified = true;
        } else {
          newObjects.push(obj);
        }
      } else {
        newObjects.push(obj);
      }
    }
    
    if (modified) {
      setObjects(newObjects);
    } else {
      setObjects(prev => [...prev, { type: type as ObjectType, x, y }]);
    }
  };

  const eraseObjects = (x: number, y: number) => {
    const objectConfig = {
      'window': { 
        eraseRadius: GRID_SIZE * 2.5
      },
      'door': { 
        eraseRadius: GRID_SIZE * 2
      },
      'servicePoint': { 
        eraseRadius: GRID_SIZE
      },
      'fiberStart': {
        eraseRadius: GRID_SIZE
      },
      'fiberEnd': {
        eraseRadius: GRID_SIZE
      },
      'wall': {
        eraseRadius: GRID_SIZE / 2
      }
    };

    const newObjects = objects.filter(obj => {
      if (obj.type === 'wall' && obj.x2 !== undefined && obj.y2 !== undefined) {
        const distance = distanceToLine({ x, y }, { x: obj.x, y: obj.y }, { x: obj.x2, y: obj.y2 });
        return distance > objectConfig.wall.eraseRadius;
      }
      
      const distance = Math.sqrt((obj.x - x) * (obj.x - x) + (obj.y - y) * (obj.y - y));
      const config = objectConfig[obj.type] || { eraseRadius: GRID_SIZE };
      return distance > config.eraseRadius;
    });
    
    setObjects(newObjects);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || !selectedTool) return;
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    const { x, y } = snapToGridCenter(rawX, rawY);

    if (selectedTool === 'wall') {
      setIsDrawing(true);
      setStartPoint({ x, y });
      setCurrentPoint({ x, y });
    } else if (selectedTool === 'erase') {
      setIsErasing(true);
      setLastErasePoint({ x, y });
      eraseObjects(x, y);
    } else if (['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].includes(selectedTool)) {
      updateObjectOnWall(x, y, selectedTool as 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd');
    } else {
      setObjects(prev => [...prev, { type: selectedTool as ObjectType, x, y }]);
    }
    
    if (selectedTool !== 'wall' && selectedTool !== 'erase') {
      setSelectedTool(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    const { x, y } = snapToGridCenter(rawX, rawY);

    if (isDrawing && startPoint) {
      setCurrentPoint({ x, y });
    } else if (isErasing && lastErasePoint) {
      const dx = x - lastErasePoint.x;
      const dy = y - lastErasePoint.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance >= GRID_SIZE / 2) {
        eraseObjects(x, y);
        setLastErasePoint({ x, y });
      }
    }
  };

  const handleMouseUp = () => {
    if (isDrawing && startPoint && currentPoint && selectedTool === 'wall') {
      const newWall: GridObject = { 
        type: 'wall' as ObjectType, 
        x: startPoint.x, 
        y: startPoint.y,
        x2: currentPoint.x,
        y2: currentPoint.y
      };
      setObjects(prev => [...prev, newWall]);
    }
    setIsDrawing(false);
    setIsErasing(false);
    setStartPoint(null);
    setCurrentPoint(null);
    setLastErasePoint(null);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col items-center p-4">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className={`border bg-white ${selectedTool === 'erase' ? 'cursor-eraser' : 'cursor-crosshair'}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
        <div className="mt-4 flex gap-4">
          <label className="flex items-center">
            <input 
              type="checkbox" 
              checked={showGrid} 
              onChange={() => setShowGrid(!showGrid)} 
              className="mr-2" 
            />
            {t('planner.showGrid')}
          </label>
        </div>
        <div className="mt-4 flex flex-col gap-4">
          <div className="flex gap-2 items-center">
            <span className="font-bold">Vložení objektů:</span>
            <button
              onClick={() => setSelectedTool('window')}
              className={`px-4 py-2 ${selectedTool === 'window' ? 'bg-blue-500' : 'bg-gray-200'} text-${selectedTool === 'window' ? 'white' : 'black'} rounded`}
            >
              {t('planner.window')}
            </button>
            <button
              onClick={() => setSelectedTool('door')}
              className={`px-4 py-2 ${selectedTool === 'door' ? 'bg-blue-500' : 'bg-gray-200'} text-${selectedTool === 'door' ? 'white' : 'black'} rounded`}
            >
              {t('planner.door')}
            </button>
            <button
              onClick={() => setSelectedTool('servicePoint')}
              className={`px-4 py-2 ${selectedTool === 'servicePoint' ? 'bg-blue-500' : 'bg-gray-200'} text-${selectedTool === 'servicePoint' ? 'white' : 'black'} rounded`}
            >
              {t('planner.servicePoint')}
            </button>
            <button
              onClick={() => setSelectedTool('fiberStart')}
              className={`px-4 py-2 ${selectedTool === 'fiberStart' ? 'bg-blue-500' : 'bg-gray-200'} text-${selectedTool === 'fiberStart' ? 'white' : 'black'} rounded`}
            >
              {t('planner.fiberStart')}
            </button>
            <button
              onClick={() => setSelectedTool('fiberEnd')}
              className={`px-4 py-2 ${selectedTool === 'fiberEnd' ? 'bg-blue-500' : 'bg-gray-200'} text-${selectedTool === 'fiberEnd' ? 'white' : 'black'} rounded`}
            >
              {t('planner.fiberEnd')}
            </button>
          </div>
          
          <div className="flex gap-2 items-center">
            <span className="font-bold">Kreslení:</span>
            <button
              onClick={() => setSelectedTool('wall')}
              className={`px-4 py-2 ${selectedTool === 'wall' ? 'bg-blue-500' : 'bg-gray-200'} text-${selectedTool === 'wall' ? 'white' : 'black'} rounded`}
            >
              {t('planner.wall')}
            </button>
            <button
              onClick={() => setSelectedTool('erase')}
              className={`px-4 py-2 ${selectedTool === 'erase' ? 'bg-blue-500' : 'bg-gray-200'} text-${selectedTool === 'erase' ? 'white' : 'black'} rounded`}
            >
              {t('planner.erase')}
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-4">
            <h2 className="font-bold">Objekty, kterými může vlákno projít</h2>
            <div className="flex flex-col gap-2">
              <label>
                <input 
                  type="checkbox" 
                  checked={routingConfig.allowThroughDoors}
                  onChange={(e) => setRoutingConfig(prev => ({ ...prev, allowThroughDoors: e.target.checked }))}
                /> Dveře
              </label>
              <label>
                <input 
                  type="checkbox" 
                  checked={routingConfig.allowThroughWindows}
                  onChange={(e) => setRoutingConfig(prev => ({ ...prev, allowThroughWindows: e.target.checked }))}
                /> Okna
              </label>
              <label>
                <input 
                  type="checkbox" 
                  checked={routingConfig.allowThroughServicePoints}
                  onChange={(e) => setRoutingConfig(prev => ({ ...prev, allowThroughServicePoints: e.target.checked }))}
                /> Servisní body
              </label>
            </div>
          </div>

          <div className="flex gap-2 items-center">
            <span className="font-bold">Plánování:</span>
            <button
              onClick={findAllFiberPaths}
              className="px-4 py-2 bg-green-500 text-white rounded"
            >
              {t('planner.planFiber')}
            </button>
          </div>
        </div>
      </div>
    </DndProvider>
  );
};
