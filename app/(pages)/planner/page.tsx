'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { GridObject, ObjectType, Point, RoutingConfig, FaqItem, PlannerToolType, SavedPlan } from '../types';
import { 
  snapToGridCenter, GridManager, GridRenderer,
  calculatePathDistance as calculatePath,
  findAllFiberPaths as findPaths,
  drawAll as renderAll,
  updatePreviewWall as getPreviewWall,
  updateObjectOnWall as placeObjectOnWall,
  eraseObjects as removeObjects,
  getCableRequirements,
  highlightFiberPathAtEndPoint
} from './utils';
import { DEFAULT_ROUTING_CONFIG, CANVAS_WIDTH, CANVAS_HEIGHT, routingAlgorithms, GRID_SIZE } from '../constants';
import { getAuth } from 'firebase/auth';
import { Combobox, ComboboxButton, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon, TrashIcon, QuestionMarkCircleIcon, ChevronDownIcon } from '@heroicons/react/20/solid';

export default function PlannerPage() {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [objects, setObjects] = useState<GridObject[]>([]);
  const [selectedTool, setSelectedTool] = useState<PlannerToolType>(null);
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
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const auth = getAuth();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [tooltipText, setTooltipText] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [previewPosition, setPreviewPosition] = useState<Point | null>(null);
  const [previewWall, setPreviewWall] = useState<GridObject | null>(null);
  const [showCableRequirements, setShowCableRequirements] = useState(false);
  
  const fetchSavedPlans = useCallback(async () => {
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
  }, [auth]);

  useEffect(() => {
    fetchSavedPlans();
  }, [fetchSavedPlans]);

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
  }, [routingConfig]);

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

  const drawAll = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !rendererRef.current) return;
    
    renderAll(
      ctx,
      rendererRef.current,
      objects,
      showGrid,
      CANVAS_WIDTH,
      CANVAS_HEIGHT,
      fiberPaths,
      highlightedPathIndex,
      startPoint,
      currentPoint,
      selectedTool,
      previewPosition,
      previewWall,
      gridManagerRef.current
    );
  }, [objects, showGrid, currentPoint, fiberPaths, highlightedPathIndex, previewPosition, selectedTool, previewWall, startPoint]);

  useEffect(() => {
    drawAll();
  }, [showGrid, currentPoint, fiberPaths, highlightedPathIndex, previewPosition, selectedTool, drawAll]);

  const findAllFiberPaths = useCallback(() => {
    setFiberPaths([]);
    setHighlightedPathIndex(null);
    
    if (!gridManagerRef.current) return;
    
    const paths = findPaths(objects, gridManagerRef.current, routingConfig);
    setFiberPaths(paths);
  }, [objects, routingConfig]);

  useEffect(() => {
    if (gridManagerRef.current) {
      gridManagerRef.current.setRoutingConfig(routingConfig);
      gridManagerRef.current.updateGrid(objects);
      findAllFiberPaths();
    }
  }, [routingConfig, objects, findAllFiberPaths]);

  const calculatePathDistance = (path: Point[]): number => {
    return calculatePath(path);
  };

  const highlightPath = (index: number) => {
    setHighlightedPathIndex(index === highlightedPathIndex ? null : index);
  };

  const updateObjectOnWall = (x: number, y: number, type: 'window' | 'door' | 'servicePoint' | 'fiberStart' | 'fiberEnd') => {
    const newObjects = placeObjectOnWall(x, y, type, objects, gridManagerRef.current);
    setObjects(newObjects);
  };

  const eraseObjects = (x: number, y: number) => {
    const newObjects = removeObjects(x, y, objects);
    if (newObjects !== objects) {
      setObjects(newObjects);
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
    }
    
    if (!selectedTool) return;
    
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
        eraseObjects(snapped.x, snapped.y);
        setLastErasePoint(snapped);
      }
    }
    
    if (selectedTool && ['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].includes(selectedTool)) {
      setPreviewPosition(snapped);
      const wall = getPreviewWall(snapped, selectedTool, objects);
      setPreviewWall(wall);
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

  const sortPathsByLength = (paths: Point[][]): Point[][] => {
    return [...paths].sort((a, b) => calculatePathDistance(a) - calculatePathDistance(b));
  };

  const handleDocumentClick = useCallback((e: MouseEvent) => {
    if (!selectedTool) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const isOutsideCanvas = 
      e.clientX < rect.left || 
      e.clientX > rect.right || 
      e.clientY < rect.top || 
      e.clientY > rect.bottom;
    
    if (isOutsideCanvas) {
      setSelectedTool(null);
      setPreviewPosition(null);
      setPreviewWall(null);
    }
  }, [selectedTool]);

  useEffect(() => {
    document.addEventListener('mousedown', handleDocumentClick);
    
    return () => {
      document.removeEventListener('mousedown', handleDocumentClick);
    };
  }, [handleDocumentClick]);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <h2 className="px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">
          {t("planner.planner")}
        </h2>
        <hr className="px-4 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/" />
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
                            checked={routingConfig.allowThroughWindows}
                            onChange={(e) => setRoutingConfig(prev => ({ ...prev, allowThroughWindows: e.target.checked }))}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                          /> 
                          <span>{t('planner.window')}</span>
                        </label>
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
                      <div className="mb-3">
                        <Combobox value={routingConfig.algorithm || 'besideWallRoute'} onChange={(value) => {
                          if (value) {
                            setRoutingConfig(prev => ({ 
                              ...prev, 
                              algorithm: value as 'besideWallRoute' | 'dropceilingRoute' 
                            }));
                          }
                        }}>
                          <div className="relative w-full">
                            <ComboboxButton className="relative w-full rounded-md bg-white py-1.5 pl-3 pr-10 text-left text-gray-900 outline outline-1 -outline-offset-1 outline-gray-300 focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6">
                              <span className="block truncate">
                                {routingConfig.algorithm ? t(`planner.${routingConfig.algorithm}`) : t('planner.routingAlgorithm')}
                              </span>
                              <span className="absolute inset-y-0 right-0 flex items-center pr-2">
                                <ChevronUpDownIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                              </span>
                            </ComboboxButton>
                            <ComboboxOptions className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm">
                              {routingAlgorithms.map((algorithm) => (
                                <ComboboxOption 
                                  key={algorithm.value} 
                                  value={algorithm.value} 
                                  className="group relative cursor-default select-none py-2 pl-3 pr-9 text-gray-900 data-[focus]:bg-indigo-600 data-[focus]:text-white data-[focus]:outline-none"
                                >
                                  <span className="block truncate group-data-[selected]:font-semibold">
                                    {t(algorithm.label)}
                                  </span>
                                  <span className="absolute inset-y-0 right-0 hidden items-center pr-4 text-indigo-600 group-data-[selected]:flex group-data-[focus]:text-white">
                                    <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                  </span>
                                </ComboboxOption>
                              ))}
                            </ComboboxOptions>
                          </div>
                        </Combobox>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => findAllFiberPaths()}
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
                        <h2 className="font-bold text-lg mb-3 flex items-center justify-between">
                          <span className="flex items-center">
                            {t('planner.fiberPaths')}
                            <QuestionMarkCircleIcon 
                              className="h-5 w-5 ml-2 text-gray-400 cursor-help"
                              onMouseEnter={(e) => showTooltip(t('planner.fiberPathsTooltip'), e)}
                              onMouseLeave={hideTooltip}
                            />
                          </span>
                          <button
                            onClick={() => setShowCableRequirements(!showCableRequirements)}
                            className="text-gray-500 hover:text-gray-700 focus:outline-none"
                          >
                            <ChevronDownIcon className={`h-5 w-5 transition-transform ${showCableRequirements ? 'rotate-180' : ''}`} />
                          </button>
                        </h2>
                        
                        {!showCableRequirements ? (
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
                                {sortPathsByLength(fiberPaths).map((path, index) => (
                                  <tr 
                                    key={index}
                                    onClick={() => highlightPath(fiberPaths.indexOf(path))}
                                    className={`cursor-pointer hover:bg-gray-50 ${highlightedPathIndex === fiberPaths.indexOf(path) ? 'bg-blue-50' : ''}`}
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
                        ) : (
                          <div className="overflow-hidden rounded-md border border-gray-200">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {t('planner.cableLength')}
                                  </th>
                                  <th scope="col" className="px-3 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {t('planner.cableCount')}
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {getCableRequirements(fiberPaths).map((req, index) => (
                                  <tr key={index} className="hover:bg-gray-50">
                                    <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                      {req.length === -1 ? t('planner.customLength') : `${req.length} m`}
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap text-sm text-right text-gray-900">
                                      {req.count} {t('planner.totalCableCountUnit')}
                                    </td>
                                  </tr>
                                ))}
                                <tr className="font-bold">
                                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-900">
                                    {t('planner.totalCableCount')}
                                  </td>
                                  <td className="px-3 py-2 whitespace-nowrap text-sm text-right text-gray-900">
                                    {getCableRequirements(fiberPaths).reduce((total, req) => total + req.count, 0)} {t('planner.totalCableCountUnit')}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        )}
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
