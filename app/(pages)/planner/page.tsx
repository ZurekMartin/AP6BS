'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { GridObject, ObjectType, Point, RoutingConfig, FaqItem, PlannerToolType, SavedPlan } from '../types';
import { snapToGridCenter, GridManager, GridRenderer, calculatePathDistance as calculatePath, findAllFiberPaths as findPaths, drawAll as renderAll, updatePreviewWall as getPreviewWall, updateObjectOnWall as placeObjectOnWall, eraseObjects as removeObjects, getCableRequirements, highlightFiberPathAtEndPoint } from './utils';
import { DEFAULT_ROUTING_CONFIG, CANVAS_WIDTH, CANVAS_HEIGHT, GRID_SIZE } from '../constants';
import { getAuth } from 'firebase/auth';
import FAQ from '../../components/faq';
import Notification from '../../components/notification';
import { ToolPanel, PlanManagement, PlanningSettings, FiberPathsList, PlannerCanvas, Tooltip, PageTitle } from '../../components/plannerComponents';

export default function PlannerPage() {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const auth = getAuth();
  const gridManagerRef = useRef<GridManager | null>(null);
  const rendererRef = useRef<GridRenderer | null>(null);
  const [objects, setObjects] = useState<GridObject[]>([]);
  const [selectedTool, setSelectedTool] = useState<PlannerToolType>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isErasing, setIsErasing] = useState(false);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [currentPoint, setCurrentPoint] = useState<Point | null>(null);
  const [lastErasePoint, setLastErasePoint] = useState<Point | null>(null);
  const [fiberPaths, setFiberPaths] = useState<Point[][]>([]);
  const [highlightedPathIndex, setHighlightedPathIndex] = useState<number | null>(null);
  const [routingConfig, setRoutingConfig] = useState<RoutingConfig>(DEFAULT_ROUTING_CONFIG);
  const [planName, setPlanName] = useState('');
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [previewPosition, setPreviewPosition] = useState<Point | null>(null);
  const [previewWall, setPreviewWall] = useState<GridObject | null>(null);
  const [showCableRequirements, setShowCableRequirements] = useState(false);
  
  const fetchSavedPlans = useCallback(async () => {
    try {
      const userEmail = auth.currentUser?.email;
      if (!userEmail) return;
      
      const response = await fetch(`/api/planner?email=${encodeURIComponent(userEmail)}`);
      if (!response.ok) throw new Error('Chyba při načítání plánů');
      
      setSavedPlans(await response.json());
    } catch {
      setError(t("error.fetchError"));
    }
  }, [auth, t]);

  const drawAll = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !rendererRef.current) return;
    
    renderAll(
      ctx, rendererRef.current, objects, showGrid, CANVAS_WIDTH, CANVAS_HEIGHT,
      fiberPaths, highlightedPathIndex, startPoint, currentPoint,
      selectedTool, previewPosition, previewWall, gridManagerRef.current
    );
  }, [objects, showGrid, currentPoint, fiberPaths, highlightedPathIndex, previewPosition, selectedTool, previewWall, startPoint]);

  const findAllFiberPaths = useCallback(() => {
    setFiberPaths([]);
    setHighlightedPathIndex(null);
    
    if (!gridManagerRef.current) return;
    
    setFiberPaths(findPaths(objects, gridManagerRef.current, routingConfig));
  }, [objects, routingConfig]);

  const handleDocumentClick = useCallback((e: MouseEvent) => {
    if (!selectedTool || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const isOutsideCanvas = e.clientX < rect.left || e.clientX > rect.right || 
                            e.clientY < rect.top || e.clientY > rect.bottom;
    
    if (isOutsideCanvas) {
      setSelectedTool(null);
      setPreviewPosition(null);
      setPreviewWall(null);
    }
  }, [selectedTool]);

  useEffect(() => {
    document.title = t("navigation.planner");
    
    fetchSavedPlans();
    
    if (canvasRef.current) {
      canvasRef.current.width = CANVAS_WIDTH;
      canvasRef.current.height = CANVAS_HEIGHT;
      
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        gridManagerRef.current = new GridManager(CANVAS_WIDTH, CANVAS_HEIGHT, routingConfig);
        rendererRef.current = new GridRenderer(ctx);
      }
    }
    
    document.addEventListener('mousedown', handleDocumentClick);
    return () => document.removeEventListener('mousedown', handleDocumentClick);
  }, [t, fetchSavedPlans, handleDocumentClick, routingConfig]);

  useEffect(() => {
    if (gridManagerRef.current) {
      gridManagerRef.current.setRoutingConfig(routingConfig);
      gridManagerRef.current.updateGrid(objects);
      findAllFiberPaths();
    }
  }, [routingConfig, objects, findAllFiberPaths]);

  useEffect(() => drawAll(), [drawAll]);

  const exportPlan = async () => {
    try {
      const userEmail = auth.currentUser?.email;
      if (!userEmail) { 
        setError('');
        setTimeout(() => setError(t("error.loginError")), 10);
        return; 
      }
      if (!planName.trim()) { 
        setError('');
        setTimeout(() => setError(t("error.planNameRequired")), 10);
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
            objects.forEach(obj => tempRenderer.drawObject(obj));
            previewImage = tempCanvas.toDataURL('image/png');
          }
        }
      } catch {
        setError('');
        setTimeout(() => setError(t("error.updateError")), 10);
      }

      const response = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail, name: planName, image: planData,
          settings: settingsData, preview: previewImage
        }),
      });

      if (!response.ok) {
        const responseData = await response.json();
        
        if (response.status === 409 || responseData.status === 409) {
          setError('');
          setTimeout(() => setError(t("error.planExistsError")), 10);
        } else if (response.status === 503 || responseData.status === 503) {
          setError('');
          setTimeout(() => setError(t("error.updateError")), 10);
        } else if (response.status === 400 || responseData.status === 400) {
          setError('');
          setTimeout(() => setError(t("error.planNameRequired")), 10);
        } else {
          setError('');
          setTimeout(() => setError(t("error.updateError")), 10);
        }
        return;
      }

      await fetchSavedPlans();
      setError(null);
      setInfo('');
      setTimeout(() => setInfo(t("info.planSaved")), 10);
      setPlanName('');
    } catch {
      setError('');
      setTimeout(() => setError(t("error.updateError")), 10);
    } finally {
      setIsExporting(false);
    }
  };

  const loadSelectedPlan = (planId?: string) => {
    try {
      const id = planId || selectedPlan;
      if (!id) { 
        setError('');
        setTimeout(() => setError(t("error.planSelectRequired")), 10);
        return; 
      }

      const plan = savedPlans.find(p => p.id === id);
      if (!plan) { 
        setError('');
        setTimeout(() => setError(t("error.planLoadError")), 10);
        return; 
      }

      setObjects(JSON.parse(plan.image) as GridObject[]);
      
      if (plan.settings) {
        try {
          setRoutingConfig(JSON.parse(plan.settings) as RoutingConfig);
        } catch {
          setRoutingConfig(DEFAULT_ROUTING_CONFIG);
        }
      } else {
        setRoutingConfig(DEFAULT_ROUTING_CONFIG);
      }
      
      setFiberPaths([]);
      setError(null);
      setInfo('');
      setTimeout(() => setInfo(t("info.planLoaded")), 10);
    } catch {
      setError('');
      setTimeout(() => setError(t("error.planLoadError")), 10);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    const snapped = snapToGridCenter(rawX, rawY, rect);
    
    if (!selectedTool) {
      const clickedOnFiberEnd = objects.find(obj => 
        obj.type === 'fiberEnd' && 
        Math.abs(obj.x - snapped.x) <= GRID_SIZE / 2 && 
        Math.abs(obj.y - snapped.y) <= GRID_SIZE / 2
      );
      
      if (clickedOnFiberEnd) {
        highlightFiberPathAtEndPoint(fiberPaths, clickedOnFiberEnd.x, clickedOnFiberEnd.y, setHighlightedPathIndex);
        return;
      }
      return;
    }
    
    if (selectedTool === 'wall') {
      setIsDrawing(true);
      setStartPoint(snapped);
      setCurrentPoint(snapped);
    } else if (selectedTool === 'erase') {
      setIsErasing(true);
      setLastErasePoint(snapped);
      const newObjects = removeObjects(snapped.x, snapped.y, objects);
      if (newObjects !== objects) setObjects(newObjects);
    } else if (['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].includes(selectedTool)) {
      const newObjects = placeObjectOnWall(snapped.x, snapped.y, 
        selectedTool as 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd', 
        objects, gridManagerRef.current);
      setObjects(newObjects);
    }
    
    if (!['wall', 'erase', 'window', 'door', 'servicePoint', 'fiberEnd'].includes(selectedTool)) {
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
        const newObjects = removeObjects(snapped.x, snapped.y, objects);
        if (newObjects !== objects) setObjects(newObjects);
        setLastErasePoint(snapped);
      }
    }
    
    if (selectedTool && ['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].includes(selectedTool)) {
      setPreviewPosition(snapped);
      setPreviewWall(getPreviewWall(snapped, selectedTool, objects));
    } else {
      setPreviewPosition(null);
      setPreviewWall(null);
    }
  };

  const handleMouseUp = () => {
    if (isDrawing && startPoint && currentPoint && selectedTool === 'wall') {
      setObjects(prev => [...prev, { 
        type: 'wall' as ObjectType, 
        x: startPoint.x, y: startPoint.y,
        x2: currentPoint.x, y2: currentPoint.y
      }]);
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

  const showTooltip = (text: string, e: React.MouseEvent) => { 
    setTooltipText(text); 
    setTooltipPosition({ x: e.clientX, y: e.clientY }); 
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <PageTitle title={t("planner.planner")} />
        <div className="mx-auto max-w-7xl pt-0 sm:pt-6 lg:flex lg:gap-x-16 lg:px-8">
          <div className="sm:px-6 lg:flex-auto lg:px-0">
            <div className="mx-auto max-w-2xl space-y-16 sm:space-y-20 lg:mx-0 lg:max-w-none">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 sm:gap-6">
                <div className="lg:col-span-2 flex flex-col gap-0 sm:gap-6">
                  <PlannerCanvas 
                    canvasRef={canvasRef}
                    selectedTool={selectedTool}
                    handleMouseDown={handleMouseDown}
                    handleMouseMove={handleMouseMove}
                    handleMouseUp={handleMouseUp}
                    showGrid={showGrid}
                    setShowGrid={setShowGrid}
                    savedPlans={savedPlans}
                    selectedPlan={selectedPlan}
                    setSelectedPlan={setSelectedPlan}
                    loadSelectedPlan={loadSelectedPlan}
                    findAllFiberPaths={findAllFiberPaths}
                    clearFiberPaths={() => setFiberPaths([])}
                    deleteCurrentPlan={() => { setObjects([]); setSelectedPlan(''); setFiberPaths([]); }}
                  />
                  <div className="hidden sm:block">
                    <PlanManagement
                      planName={planName}
                      setPlanName={setPlanName}
                      exportPlan={exportPlan}
                      isExporting={isExporting}
                      savedPlans={savedPlans}
                      selectedPlan={selectedPlan}
                      setSelectedPlan={setSelectedPlan}
                      loadSelectedPlan={loadSelectedPlan}
                      deleteCurrentPlan={() => { setObjects([]); setSelectedPlan(''); setFiberPaths([]); }}
                      error={error}
                      showTooltip={showTooltip}
                      hideTooltip={() => setTooltipText(null)}
                    />
                  </div>
                </div>
                <div className="lg:col-span-1 space-y-6">
                  <div className="hidden sm:block">
                    <ToolPanel 
                      selectedTool={selectedTool}
                      setSelectedTool={setSelectedTool}
                    />
                  </div>
                  <div className="hidden sm:block">
                    <PlanningSettings
                      routingConfig={routingConfig}
                      setRoutingConfig={setRoutingConfig}
                      findAllFiberPaths={findAllFiberPaths}
                      clearFiberPaths={() => setFiberPaths([])}
                      showTooltip={showTooltip}
                      hideTooltip={() => setTooltipText(null)}
                    />
                  </div>
                  <FiberPathsList
                    fiberPaths={fiberPaths}
                    calculatePathDistance={(path: Point[]) => calculatePath(path)}
                    highlightPath={(index: number) => setHighlightedPathIndex(index === highlightedPathIndex ? null : index)}
                    highlightedPathIndex={highlightedPathIndex}
                    showCableRequirements={showCableRequirements}
                    setShowCableRequirements={setShowCableRequirements}
                    getCableRequirements={getCableRequirements}
                    showTooltip={showTooltip}
                    hideTooltip={() => setTooltipText(null)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 mt-2">
          <FAQ items={t("faq.planner", { returnObjects: true }) as FaqItem[]} />
        </div>
        <Tooltip tooltipText={tooltipText} tooltipPosition={tooltipPosition} />
        <Notification message={error} type="error" />
        <Notification message={info} type="info" />
      </div> 
    </DndProvider>
  );
}
