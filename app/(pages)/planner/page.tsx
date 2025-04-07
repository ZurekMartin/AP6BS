'use client'

import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { GridObject, ObjectType, Point } from '../types';
import { 
  DEFAULT_ROUTING_CONFIG, RoutingConfig, GridManager, 
  PathFinder, GridRenderer, snapToGridCenter, distanceToLine, 
  OBJECT_CONFIGS
} from './utils';
import { getAuth } from 'firebase/auth';
import { Combobox, ComboboxButton, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon, TrashIcon, QuestionMarkCircleIcon } from '@heroicons/react/20/solid';
import { FaqItem } from '../types';

const GRID_SIZE = Number(process.env.NEXT_PUBLIC_GRID_SIZE) || 16;
const CANVAS_WIDTH = Number(process.env.NEXT_PUBLIC_CANVAS_WIDTH) || 800;
const CANVAS_HEIGHT = Number(process.env.NEXT_PUBLIC_CANVAS_HEIGHT) || 600;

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
  const [highlightedPathIndex, setHighlightedPathIndex] = useState<number | null>(null);
  const [routingConfig, setRoutingConfig] = useState<RoutingConfig>(DEFAULT_ROUTING_CONFIG);
  const gridManagerRef = useRef<GridManager | null>(null);
  const rendererRef = useRef<GridRenderer | null>(null);
  const [isErasing, setIsErasing] = useState(false);
  const [lastErasePoint, setLastErasePoint] = useState<Point | null>(null);
  const [planName, setPlanName] = useState('');
  const [savedPlans, setSavedPlans] = useState<Array<{id: string, name: string, date: string, image: string, settings?: string}>>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const auth = getAuth();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [previewPosition, setPreviewPosition] = useState<Point | null>(null);
  const [previewWall, setPreviewWall] = useState<GridObject | null>(null);
  
  useEffect(() => {
    fetchSavedPlans();
  }, []);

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
      findAllFiberPaths();
    }
  }, [routingConfig, objects]);

  useEffect(() => {
    drawAll();
  }, [showGrid, currentPoint, fiberPaths, highlightedPathIndex, previewPosition, selectedTool]);

  const fetchSavedPlans = async () => {
    try {
      const userEmail = auth.currentUser?.email;
      if (!userEmail) {
        return;
      }

      const response = await fetch(`/api/planner?email=${encodeURIComponent(userEmail)}`);
      if (!response.ok) {
        throw new Error('Chyba při načítání plánů');
      }

      const data = await response.json();
      setSavedPlans(data);
    } catch {
      setError('Chyba při načítání plánů');
    }
  };

  const exportPlan = async () => {
    try {
      const userEmail = auth.currentUser?.email;
      if (!userEmail) {
        setError('Uživatel není přihlášen');
        return;
      }

      if (!planName.trim()) {
        setError('Zadejte název plánu');
        return;
      }

      setIsExporting(true);

      const planData = JSON.stringify(objects);
      const settingsData = JSON.stringify(routingConfig);

      let previewImage = '';
      try {
        if (canvasRef.current) {
          const tempCanvas = document.createElement('canvas');
          tempCanvas.width = CANVAS_WIDTH;
          tempCanvas.height = CANVAS_HEIGHT;
          const tempCtx = tempCanvas.getContext('2d');
          
          if (tempCtx) {
            tempCtx.fillStyle = '#ffffff';
            tempCtx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            
            const tempRenderer = new GridRenderer(tempCtx);
            objects.forEach(obj => {
              tempRenderer.drawObject(obj);
            });
            
            previewImage = tempCanvas.toDataURL('image/png');
          }
        }
      } catch {
        setError('Chyba při vytváření náhledu');
      }

      const response = await fetch('/api/planner', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          name: planName,
          image: planData,
          settings: settingsData,
          preview: previewImage
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          setError('Plán s tímto názvem již existuje');
        } else if (response.status === 503) {
          setError('Databáze není dostupná');
        } else {
          setError(errorData.error || 'Chyba při ukládání plánu');
        }
        return;
      }

      await fetchSavedPlans();
      setError(null);
      setPlanName('');
    } catch {
      setError('Chyba při ukládání plánu');
    } finally {
      setIsExporting(false);
    }
  };

  const loadSelectedPlan = (planId?: string) => {
    try {
      const id = planId || selectedPlan;
      if (!id) {
        setError('Vyberte plán k načtení');
        return;
      }

      const plan = savedPlans.find(p => p.id === id);
      if (!plan) {
        setError('Vybraný plán nebyl nalezen');
        return;
      }

      const planObjects = JSON.parse(plan.image) as GridObject[];
      
      setObjects(planObjects);
      
      if (plan.settings) {
        try {
          const settings = JSON.parse(plan.settings) as RoutingConfig;
          setRoutingConfig(settings);
        } catch {
          setRoutingConfig(DEFAULT_ROUTING_CONFIG);
        }
      } else {
        setRoutingConfig(DEFAULT_ROUTING_CONFIG);
      }
      
      setFiberPaths([]);
      setError(null);
    } catch {
      setError('Chyba při načítání plánu');
    }
  };

  const clearFiberPaths = () => {
    setFiberPaths([]);
  };

  const drawAll = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !rendererRef.current) return;
    
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    if (showGrid) {
      rendererRef.current.drawGrid(CANVAS_WIDTH, CANVAS_HEIGHT);
    }
    
    objects.forEach(obj => {
      if (previewWall && obj.type === 'wall' && 
          obj.x === previewWall.x && obj.y === previewWall.y && 
          obj.x2 === previewWall.x2 && obj.y2 === previewWall.y2) {
        return;
      }
      rendererRef.current?.drawObject(obj);
    });
    
    drawTemporaryWall(ctx);
    
    if (previewPosition && selectedTool && ['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].includes(selectedTool)) {
      drawObjectPreview(ctx, selectedTool, previewPosition);
    }
    
    fiberPaths.forEach((path, index) => {
      if (index === highlightedPathIndex) {
        return;
      }
      rendererRef.current?.drawFiberPath(path);
    });
    
    if (highlightedPathIndex !== null && fiberPaths[highlightedPathIndex]) {
      rendererRef.current?.drawFiberPath(fiberPaths[highlightedPathIndex], true);
    }
  };

  const drawTemporaryWall = (ctx: CanvasRenderingContext2D) => {
    if (isDrawing && startPoint && currentPoint && selectedTool === 'wall') {
      ctx.beginPath();
      ctx.moveTo(startPoint.x, startPoint.y);
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 4;
      ctx.stroke();
      
      const dx = currentPoint.x - startPoint.x;
      const dy = currentPoint.y - startPoint.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      const meters = (distance / GRID_SIZE) * 0.5;
      const formattedDistance = meters.toFixed(1) + ' m';
      
      ctx.font = '12px Arial';
      ctx.fillStyle = '#000';
      
      const textX = startPoint.x + dx / 2;
      const textY = startPoint.y + dy / 2 - 8;
      
      const textWidth = ctx.measureText(formattedDistance).width;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillRect(textX - textWidth / 2 - 2, textY - 12, textWidth + 4, 16);
      
      ctx.fillStyle = '#000';
      ctx.textAlign = 'center';
      ctx.fillText(formattedDistance, textX, textY);
    }
  };

  const findAllFiberPaths = () => {
    setFiberPaths([]);
    setHighlightedPathIndex(null);
    
    const startObjects = objects.filter(obj => obj.type === 'fiberStart');
    if (startObjects.length !== 1) {
      return;
    }
    
    const endObjects = objects.filter(obj => obj.type === 'fiberEnd');
    if (endObjects.length === 0) {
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

  const calculatePathDistance = (path: Point[]): number => {
    if (path.length < 2) return 0;
    
    let totalDistance = 0;
    for (let i = 1; i < path.length; i++) {
      const dx = path[i].x - path[i-1].x;
      const dy = path[i].y - path[i-1].y;
      totalDistance += Math.sqrt(dx * dx + dy * dy);
    }
    
    return (totalDistance / GRID_SIZE) * 0.5;
  };

  const highlightPath = (index: number) => {
    setHighlightedPathIndex(index === highlightedPathIndex ? null : index);
  };

  const updateObjectOnWall = (x: number, y: number, type: 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd') => {
    const config = OBJECT_CONFIGS[type];
    
    if (type === 'fiberStart' || type === 'fiberEnd') {
      if (!gridManagerRef.current?.canPlaceFiber(x, y)) {
        return;
      }
    }
    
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
    let newObjects: GridObject[] = [...objects];
    let modified = false;
    
    const wallToErase = newObjects.find(obj => 
      obj.type === 'wall' && 
      obj.x2 !== undefined && 
      obj.y2 !== undefined && 
      distanceToLine({ x, y }, { x: obj.x, y: obj.y }, { x: obj.x2, y: obj.y2 }) <= OBJECT_CONFIGS.wall.eraseRadius
    );
    
    if (wallToErase && wallToErase.x2 !== undefined && wallToErase.y2 !== undefined) {
      modified = true;
      
      const wallX2 = wallToErase.x2;
      const wallY2 = wallToErase.y2;
      
      const startConnections: Point[] = [];
      const endConnections: Point[] = [];
      
      for (const obj of newObjects) {
        if (obj !== wallToErase && obj.type === 'wall' && obj.x2 !== undefined && obj.y2 !== undefined) {
          if (Math.abs(obj.x - wallToErase.x) < GRID_SIZE / 2 && Math.abs(obj.y - wallToErase.y) < GRID_SIZE / 2) {
            startConnections.push({ x: obj.x, y: obj.y });
          }
          if (Math.abs(obj.x2 - wallToErase.x) < GRID_SIZE / 2 && Math.abs(obj.y2 - wallToErase.y) < GRID_SIZE / 2) {
            startConnections.push({ x: obj.x2, y: obj.y2 });
          }
          
          if (Math.abs(obj.x - wallX2) < GRID_SIZE / 2 && Math.abs(obj.y - wallY2) < GRID_SIZE / 2) {
            endConnections.push({ x: obj.x, y: obj.y });
          }
          if (Math.abs(obj.x2 - wallX2) < GRID_SIZE / 2 && Math.abs(obj.y2 - wallY2) < GRID_SIZE / 2) {
            endConnections.push({ x: obj.x2, y: obj.y2 });
          }
          
          const d1 = distanceToLine({ x: obj.x, y: obj.y }, { x: wallToErase.x, y: wallToErase.y }, { x: wallX2, y: wallY2 });
          const d2 = distanceToLine({ x: obj.x2, y: obj.y2 }, { x: wallToErase.x, y: wallToErase.y }, { x: wallX2, y: wallY2 });
          
          if (d1 < GRID_SIZE / 2) {
            const wallVector = { x: wallX2 - wallToErase.x, y: wallY2 - wallToErase.y };
            const wallLength = Math.sqrt(wallVector.x * wallVector.x + wallVector.y * wallVector.y);
            const t = ((obj.x - wallToErase.x) * wallVector.x + (obj.y - wallToErase.y) * wallVector.y) / (wallLength * wallLength);
            
            if (t > 0 && t < 1) {  
              const intersectionPoint = {
                x: wallToErase.x + t * wallVector.x,
                y: wallToErase.y + t * wallVector.y
              };
              startConnections.push(intersectionPoint);
            }
          }
          
          if (d2 < GRID_SIZE / 2) {
            const wallVector = { x: wallX2 - wallToErase.x, y: wallY2 - wallToErase.y };
            const wallLength = Math.sqrt(wallVector.x * wallVector.x + wallVector.y * wallVector.y);
            const t = ((obj.x2 - wallToErase.x) * wallVector.x + (obj.y2 - wallToErase.y) * wallVector.y) / (wallLength * wallLength);
            
            if (t > 0 && t < 1) {  
              const intersectionPoint = {
                x: wallToErase.x + t * wallVector.x,
                y: wallToErase.y + t * wallVector.y
              };
              endConnections.push(intersectionPoint);
            }
          }
        }
      }
      
      newObjects = newObjects.filter(obj => {
        if (obj === wallToErase) {
          return false;  
        }
        
        if (['window', 'door', 'servicePoint'].includes(obj.type)) {
          const dist = distanceToLine({ x: obj.x, y: obj.y }, { x: wallToErase.x, y: wallToErase.y }, { x: wallX2, y: wallY2 });
          
          if (dist < OBJECT_CONFIGS[obj.type].wallThreshold) {
            return false;
          }
        }
        
        return true;
      });
      
      const allConnectionPoints = [...startConnections, ...endConnections];
      if (allConnectionPoints.length > 0) {
        const wallVector = { x: wallX2 - wallToErase.x, y: wallY2 - wallToErase.y };
        const wallLength = Math.sqrt(wallVector.x * wallVector.x + wallVector.y * wallVector.y);
        
        allConnectionPoints.sort((a, b) => {
          const tA = ((a.x - wallToErase.x) * wallVector.x + (a.y - wallToErase.y) * wallVector.y) / (wallLength * wallLength);
          const tB = ((b.x - wallToErase.x) * wallVector.x + (b.y - wallToErase.y) * wallVector.y) / (wallLength * wallLength);
          return tA - tB;
        });
        
        allConnectionPoints.unshift({ x: wallToErase.x, y: wallToErase.y });
        allConnectionPoints.push({ x: wallX2, y: wallY2 });
        
        const uniquePoints: Point[] = [];
        for (let i = 0; i < allConnectionPoints.length; i++) {
          const point = allConnectionPoints[i];
          if (i === 0 || 
              Math.abs(point.x - uniquePoints[uniquePoints.length - 1].x) > GRID_SIZE / 4 || 
              Math.abs(point.y - uniquePoints[uniquePoints.length - 1].y) > GRID_SIZE / 4) {
            uniquePoints.push(point);
          }
        }
        
        for (let i = 0; i < uniquePoints.length - 1; i++) {
          const p1 = uniquePoints[i];
          const p2 = uniquePoints[i + 1];
          
          const segmentVector = { x: p2.x - p1.x, y: p2.y - p1.y };
          const segmentLength = Math.sqrt(segmentVector.x * segmentVector.x + segmentVector.y * segmentVector.y);
          
          if (segmentLength < GRID_SIZE / 2) {
            continue;  
          }
          
          const clickDistance = distanceToLine({ x, y }, p1, p2);
          const t = ((x - p1.x) * segmentVector.x + (y - p1.y) * segmentVector.y) / (segmentLength * segmentLength);
          
          if (clickDistance <= OBJECT_CONFIGS.wall.eraseRadius && t >= 0 && t <= 1) {
            continue;
          }
          
          newObjects.push({
            type: 'wall',
            x: p1.x,
            y: p1.y,
            x2: p2.x,
            y2: p2.y
          });
        }
      }
    } else {
      for (let i = 0; i < newObjects.length; i++) {
        const obj = newObjects[i];
        const distance = Math.sqrt((obj.x - x) * (obj.x - x) + (obj.y - y) * (obj.y - y));
        const config = OBJECT_CONFIGS[obj.type];
        
        if (distance <= config.eraseRadius) {
          newObjects.splice(i, 1);
          i--;
          modified = true;
        }
      }
    }
    
    if (modified) {
      setObjects(newObjects);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || !selectedTool) return;
    
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    const snapped = snapToGridCenter(rawX, rawY, rect);
    
    if (selectedTool === 'wall') {
        setIsDrawing(true);
        setStartPoint(snapped);
        setCurrentPoint(snapped);
    } else if (selectedTool === 'erase') {
        setIsErasing(true);
        setLastErasePoint(snapped);
        eraseObjects(snapped.x, snapped.y);
    } else if (['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].includes(selectedTool)) {
        updateObjectOnWall(snapped.x, snapped.y, selectedTool as 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd');
    } else {
        setObjects(prev => [...prev, { type: selectedTool as ObjectType, x: snapped.x, y: snapped.y }]);
    }
    
    if (selectedTool !== 'window' && selectedTool !== 'door' && selectedTool !== 'servicePoint' && selectedTool !== 'fiberEnd' && selectedTool !== 'wall' && selectedTool !== 'erase') {
        setSelectedTool(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    const snapped = snapToGridCenter(rawX, rawY, rect);

    if (isDrawing && startPoint) {
      setCurrentPoint(snapped);
    } else if (isErasing && lastErasePoint) {
      if (snapped.x !== lastErasePoint.x || snapped.y !== lastErasePoint.y) {
        eraseObjects(snapped.x, snapped.y);
        setLastErasePoint(snapped);
      }
    }
    
    if (selectedTool && ['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].includes(selectedTool)) {
      setPreviewPosition(snapped);
      updatePreviewWall(snapped);
    } else {
      setPreviewPosition(null);
      setPreviewWall(null);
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
    } else if (['window', 'door', 'servicePoint', 'fiberEnd'].includes(selectedTool || '')) {
    }
    setIsDrawing(false);
    setIsErasing(false);
    setStartPoint(null);
    setCurrentPoint(null);
    setLastErasePoint(null);
    
    if (selectedTool && !['wall', 'erase'].includes(selectedTool)) {
        setPreviewPosition(null);
        setPreviewWall(null);
    }
  };

  const deleteCurrentPlan = () => {
    setObjects([]);
    setSelectedPlan('');
    setFiberPaths([]);
  };

  const showTooltip = (text: string, e: React.MouseEvent) => {
    setTooltipText(text);
    setTooltipPosition({ x: e.clientX, y: e.clientY });
  };

  const hideTooltip = () => {
    setTooltipText(null);
  };

  const updatePreviewWall = (position: Point) => {
    if (!['window', 'door', 'servicePoint'].includes(selectedTool || '')) {
      setPreviewWall(null);
      return;
    }
    
    const config = OBJECT_CONFIGS[selectedTool as 'window' | 'door' | 'servicePoint'];
    if (config.wallThreshold === 0) {
      setPreviewWall(null);
      return;
    }
    
    let closestWall: GridObject | null = null;
    let closestDistance = config.wallThreshold;
    
    for (const obj of objects) {
      if (obj.type === 'wall' && obj.x2 !== undefined && obj.y2 !== undefined) {
        const dist = distanceToLine(position, { x: obj.x, y: obj.y }, { x: obj.x2, y: obj.y2 });
        
        if (dist < closestDistance) {
          closestDistance = dist;
          closestWall = obj;
        }
      }
    }
    
    setPreviewWall(closestWall);
  };

  const getObjectPreview = (position: Point, type: 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd'): GridObject | null => {
    if ((type === 'fiberStart' || type === 'fiberEnd') && 
        !gridManagerRef.current?.canPlaceFiber(position.x, position.y)) {
      return null;
    }
    
    const config = OBJECT_CONFIGS[type];
    
    if (config.wallThreshold === 0) {
      return { type: type as ObjectType, x: position.x, y: position.y };
    }
    
    if (previewWall && previewWall.x2 !== undefined && previewWall.y2 !== undefined) {
      const A = { x: previewWall.x, y: previewWall.y };
      const B = { x: previewWall.x2, y: previewWall.y2 };
      const P = position;
      
      const ABx = B.x - A.x;
      const ABy = B.y - A.y;
      const ABLength = Math.sqrt(ABx * ABx + ABy * ABy);
      
      if (ABLength > 0) {
        const ABUnit = { x: ABx / ABLength, y: ABy / ABLength };
        
        const APx = P.x - A.x;
        const APy = P.y - A.y;
        const projLength = APx * ABUnit.x + APy * ABUnit.y;
        
        const Q = { x: A.x + ABUnit.x * projLength, y: A.y + ABUnit.y * projLength };
        
        const perpUnit = { x: -ABUnit.y, y: ABUnit.x };
        
        const previewObject: GridObject = { 
          type: type as ObjectType, 
          x: Q.x, 
          y: Q.y
        };
        
        if (config.usePerpendicularDirection) {
          previewObject.x2 = Q.x + perpUnit.x * config.height;
          previewObject.y2 = Q.y + perpUnit.y * config.height;
        }
        
        return previewObject;
      }
    }
    
    return { type: type as ObjectType, x: position.x, y: position.y };
  };

  const drawObjectPreview = (ctx: CanvasRenderingContext2D, toolType: string, position: Point) => {
    if (!rendererRef.current) return;
    
    const preview = getObjectPreview(position, toolType as 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd');
    if (!preview) return;
    
    const originalGlobalAlpha = ctx.globalAlpha;
    
    if (previewWall && previewWall.x2 !== undefined && previewWall.y2 !== undefined) {
      const config = OBJECT_CONFIGS[toolType as 'window' | 'door' | 'servicePoint'];
      
      if (['window', 'door', 'servicePoint'].includes(toolType)) {
        const A = { x: previewWall.x, y: previewWall.y };
        const B = { x: previewWall.x2, y: previewWall.y2 };
        const P = position;
        
        const ABx = B.x - A.x;
        const ABy = B.y - A.y;
        const ABLength = Math.sqrt(ABx * ABx + ABy * ABy);
        
        if (ABLength > 0) {
          const ABUnit = { x: ABx / ABLength, y: ABy / ABLength };
          
          const APx = P.x - A.x;
          const APy = P.y - A.y;
          const projLength = APx * ABUnit.x + APy * ABUnit.y;
          
          const Q = { x: A.x + ABUnit.x * projLength, y: A.y + ABUnit.y * projLength };
          
          const halfWidth = config.width / 2;
          
          const Q1 = { 
            x: Q.x - ABUnit.x * halfWidth, 
            y: Q.y - ABUnit.y * halfWidth 
          };
          const Q2 = { 
            x: Q.x + ABUnit.x * halfWidth, 
            y: Q.y + ABUnit.y * halfWidth 
          };
          
          ctx.beginPath();
          ctx.moveTo(A.x, A.y);
          ctx.lineTo(Q1.x, Q1.y);
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 4;
          ctx.stroke();
          
          ctx.beginPath();
          ctx.moveTo(Q2.x, Q2.y);
          ctx.lineTo(B.x, B.y);
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      }
    }
    
    ctx.globalAlpha = 0.5;
    rendererRef.current.drawObject(preview);
    
    ctx.globalAlpha = originalGlobalAlpha;
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">
          {t("planner.planner")}
        </h2>
        <div className="mx-auto max-w-7xl pt-6 lg:flex lg:gap-x-16 lg:px-8">
          <div className="sm:px-6 lg:flex-auto lg:px-0">
            <div className="mx-auto max-w-2xl space-y-16 sm:space-y-20 lg:mx-0 lg:max-w-none">
              <div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left column */}
                  <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="bg-white rounded-lg shadow-md overflow-hidden relative">
                      <canvas
                        ref={canvasRef}
                        width={CANVAS_WIDTH}
                        height={CANVAS_HEIGHT}
                        style={{
                          cursor: selectedTool === 'wall' ? 'crosshair' : selectedTool === 'erase' ? 'not-allowed' : 'default'
                        }}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                      />
                      
                      {/* Floating widget in the right bottom corner of the grid */}
                      <div className="absolute bottom-4 right-4">
                        <div className="bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md border border-gray-200 flex items-center">
                          <input 
                            type="checkbox" 
                            id="showGrid"
                            checked={showGrid} 
                            onChange={() => setShowGrid(!showGrid)} 
                            className="mr-2 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" 
                          />
                          <label htmlFor="showGrid" className="text-sm font-medium text-gray-900 mr-3">
                            {t('planner.grid')}
                          </label>
                          <span className="text-sm font-medium text-gray-500 border-l border-gray-300 pl-3">
                            0,5 m
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Plan management */}
                    <div className="bg-white rounded-lg shadow-md p-4">
                      <h2 className="font-bold text-lg mb-3 flex items-center">
                        {t('planner.planManagement')}
                        <QuestionMarkCircleIcon 
                          className="h-5 w-5 ml-2 text-gray-400 cursor-help"
                          onMouseEnter={(e) => showTooltip(t('planner.planManagementTooltip'), e)}
                          onMouseLeave={hideTooltip}
                        />
                      </h2>
                      
                      {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                          {error}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={planName}
                          onChange={(e) => setPlanName(e.target.value)}
                          placeholder={t('planner.planName')}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <button
                          onClick={exportPlan}
                          disabled={isExporting}
                          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors duration-200 disabled:bg-blue-300 disabled:cursor-not-allowed"
                        >
                          {isExporting ? t('loading') : t('planner.exportPlan')}
                        </button>

                        {savedPlans.length > 0 && (
                          <Combobox value={selectedPlan} onChange={(value) => {
                            setSelectedPlan(value || '');
                            if (value) {
                              loadSelectedPlan(value);
                            }
                          }}>
                            <div className="relative flex-1 min-w-[180px]">
                              <ComboboxButton className="relative w-full rounded-md bg-white py-1.5 pl-3 pr-10 text-left text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6">
                                <span className="block truncate">
                                  {selectedPlan ? savedPlans.find(plan => plan.id === selectedPlan)?.name : t('planner.selectPlan')}
                                </span>
                                <span className="absolute inset-y-0 right-0 flex items-center pr-2">
                                  <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                                </span>
                              </ComboboxButton>
                              <ComboboxOptions className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm">
                                {savedPlans.map((plan) => (
                                  <ComboboxOption 
                                    key={plan.id} 
                                    value={plan.id} 
                                    className="group relative cursor-default select-none py-2 pl-3 pr-9 text-gray-900 data-[focus]:bg-indigo-600 data-[focus]:text-white data-[focus]:outline-none"
                                  >
                                    <span className="block truncate group-data-[selected]:font-semibold">{plan.name}</span>
                                    <span className="absolute inset-y-0 right-0 hidden items-center pr-4 text-indigo-600 group-data-[selected]:flex group-data-[focus]:text-white">
                                      <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                  </ComboboxOption>
                                ))}
                              </ComboboxOptions>
                            </div>
                          </Combobox>
                        )}
                        <button onClick={deleteCurrentPlan} className="text-red-500">
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right column */}
                  <div className="lg:col-span-1 space-y-6">
                    {/* Editing mode */}
                    <div className="bg-white rounded-lg shadow-md p-4">
                      <h2 className="font-bold text-lg mb-3">{t('planner.insertObjects')}</h2>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setSelectedTool('window')}
                          className={`px-4 py-2 ${selectedTool === 'window' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-md transition-colors duration-200`}
                        >
                          {t('planner.window')}
                        </button>
                        <button
                          onClick={() => setSelectedTool('door')}
                          className={`px-4 py-2 ${selectedTool === 'door' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-md transition-colors duration-200`}
                        >
                          {t('planner.door')}
                        </button>
                        <button
                          onClick={() => setSelectedTool('servicePoint')}
                          className={`px-4 py-2 ${selectedTool === 'servicePoint' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-md transition-colors duration-200`}
                        >
                          {t('planner.servicePoint')}
                        </button>
                        <button
                          onClick={() => setSelectedTool('fiberStart')}
                          className={`px-4 py-2 ${selectedTool === 'fiberStart' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-md transition-colors duration-200`}
                        >
                          {t('planner.fiberStart')}
                        </button>
                        <button
                          onClick={() => setSelectedTool('fiberEnd')}
                          className={`px-4 py-2 ${selectedTool === 'fiberEnd' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-md transition-colors duration-200`}
                        >
                          {t('planner.fiberEnd')}
                        </button>
                        <div className="flex">
                          <button
                            onClick={() => {
                              setSelectedTool('wall');
                              setIsErasing(false);
                            }}
                            className={`flex-1 px-4 py-2 border-r ${selectedTool === 'wall' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-l-md transition-colors duration-200`}
                          >
                            {t('planner.wall')}
                          </button>
                          <button
                            onClick={() => {
                              setSelectedTool('erase');
                              setIsDrawing(false);  
                            }}
                            className={`flex-1 px-4 py-2 ${selectedTool === 'erase' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-r-md transition-colors duration-200`}
                          >
                            {t('planner.erase')}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Fiber tracing restrictions */}
                    <div className="bg-white rounded-lg shadow-md p-4">
                      <h2 className="font-bold text-lg mb-3 flex items-center">
                        {t('planner.fiberRestriction')}
                        <QuestionMarkCircleIcon 
                          className="h-5 w-5 ml-2 text-gray-400 cursor-help"
                          onMouseEnter={(e) => showTooltip(t('planner.fiberRestrictionTooltip'), e)}
                          onMouseLeave={hideTooltip}
                        />
                      </h2>
                      <div className="space-y-2">
                        <label className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={routingConfig.allowThroughDoors}
                            onChange={(e) => setRoutingConfig(prev => ({ ...prev, allowThroughDoors: e.target.checked }))}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                          /> 
                          <span>{t('planner.door')}</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={routingConfig.allowThroughWindows}
                            onChange={(e) => setRoutingConfig(prev => ({ ...prev, allowThroughWindows: e.target.checked }))}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                          /> 
                          <span>{t('planner.window')}</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input 
                            type="checkbox" 
                            checked={routingConfig.allowThroughServicePoints}
                            onChange={(e) => setRoutingConfig(prev => ({ ...prev, allowThroughServicePoints: e.target.checked }))}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                          /> 
                          <span>{t('planner.servicePoint')}</span>
                        </label>
                      </div>
                    </div>

                    {/* Planning */}
                    <div className="bg-white rounded-lg shadow-md p-4">
                      <h2 className="font-bold text-lg mb-3">{t('planner.planning')}</h2>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={findAllFiberPaths}
                          className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition-colors duration-200"
                        >
                          {t('planner.planFiber')}
                        </button>
                        <button
                          onClick={clearFiberPaths}
                          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors duration-200"
                        >
                          {t('planner.clearFiberPaths')}
                        </button>
                      </div>
                    </div>

                    {/* Fiber paths */}
                    {fiberPaths.length > 0 && (
                      <div className="bg-white rounded-lg shadow-md p-4">
                        <h2 className="font-bold text-lg mb-3 flex items-center">
                          {t('planner.fiberPaths')}
                          <QuestionMarkCircleIcon 
                            className="h-5 w-5 ml-2 text-gray-400 cursor-help"
                            onMouseEnter={(e) => showTooltip(t('planner.fiberPathsTooltip'), e)}
                            onMouseLeave={hideTooltip}
                          />
                        </h2>
                        <div className="overflow-hidden rounded-md border border-gray-200">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  {t('planner.path')}
                                </th>
                                <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                  {t('planner.distance')}
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {fiberPaths.map((path, index) => (
                                <tr 
                                  key={index}
                                  onClick={() => highlightPath(index)}
                                  className={`cursor-pointer hover:bg-gray-50 ${highlightedPathIndex === index ? 'bg-blue-50' : ''}`}
                                >
                                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                    {t('planner.pathNumber')} {index + 1}
                                  </td>
                                  <td className="px-3 py-2 whitespace-nowrap text-sm text-right text-gray-900">
                                    {calculatePathDistance(path).toFixed(1)} m
                                  </td>
                                </tr>
                              ))}
                              <tr className="font-bold">
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                  {t('planner.totalLength')}
                                </td>
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-right text-gray-900">
                                  {fiberPaths.reduce((total, path) => total + calculatePathDistance(path), 0).toFixed(1)} m
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* FAQ */}
        <div id="faq">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            <h2 className="text-base/7 font-semibold text-gray-900">
              {t("planner.faq")}
            </h2>
            <dl className="mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/6">
              {(t("faq.planner", { returnObjects: true }) as FaqItem[]).map(({ question, answer }, index: number) => (
                <div key={index} className="py-6">
                  <dt className="flex justify-between items-center font-medium text-gray-900 cursor-pointer" onClick={() => setOpenIndex(openIndex === index ? null : index)}>
                    <span>{question}</span>
                    <span className="h-5 w-5">
                      {openIndex === index ? '−' : '+'}
                    </span>
                  </dt>  
                  <dd className={`mt-4 flex justify-between gap-x-6 sm:mt-0 sm:flex-auto ${openIndex === index ? 'block' : 'hidden'}`}>
                    {answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Tooltip */}
        {tooltipText && (
          <div 
            className="fixed bg-black bg-opacity-80 text-white p-2 rounded text-sm z-50 max-w-xs"
            style={{ 
              left: `${tooltipPosition.x + 10}px`, 
              top: `${tooltipPosition.y + 10}px` 
            }}
          >
            {tooltipText}
          </div>
        )}
      </div> 
    </DndProvider>
  );
}
