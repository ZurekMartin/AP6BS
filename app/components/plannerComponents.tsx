import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckIcon, ChevronUpDownIcon, TrashIcon, QuestionMarkCircleIcon, ChevronUpIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/20/solid';
import { Combobox, ComboboxButton, ComboboxOption, ComboboxOptions } from '@headlessui/react';
import { Point, RoutingConfig, SavedPlan, PlannerToolType, RoutingAlgorithm } from '../(pages)/types';
import { routingAlgorithms } from '../(pages)/constants';
import { PageTitleProps } from './types';

export const ToolPanel = ({ selectedTool, setSelectedTool }: { 
  selectedTool: PlannerToolType; 
  setSelectedTool: (tool: PlannerToolType) => void 
}) => {
  const { t } = useTranslation();
  
  const buttonClass = (tool: string) => 
    `px-4 py-2 ${selectedTool === tool ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-md transition-colors duration-200`;
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h2 className="font-bold text-lg mb-3">{t('planner.insertObjects')}</h2>
      <div className="grid grid-cols-2 gap-2">
        {['window', 'door', 'servicePoint', 'fiberStart', 'fiberEnd'].map(tool => (
          <button
            key={tool}
            onClick={() => setSelectedTool(tool as PlannerToolType)}
            className={buttonClass(tool)}
          >
            {t(`planner.${tool}`)}
          </button>
        ))}
        <div className="flex">
          <button
            onClick={() => setSelectedTool('wall')}
            className={`flex-1 px-4 py-2 border-r ${selectedTool === 'wall' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-l-md transition-colors duration-200`}
          >
            {t('planner.wall')}
          </button>
          <button
            onClick={() => setSelectedTool('erase')}
            className={`flex-1 px-4 py-2 ${selectedTool === 'erase' ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'} rounded-r-md transition-colors duration-200`}
          >
            {t('planner.erase')}
          </button>
        </div>
      </div>
    </div>
  );
};

export const PlanManagement = ({
  planName, setPlanName, exportPlan, isExporting, savedPlans,
  selectedPlan, setSelectedPlan, loadSelectedPlan, deleteCurrentPlan,
  showTooltip, hideTooltip
}: {
  planName: string;
  setPlanName: (name: string) => void;
  exportPlan: () => void;
  isExporting: boolean;
  savedPlans: SavedPlan[];
  selectedPlan: string;
  setSelectedPlan: (plan: string) => void;
  loadSelectedPlan: (planId?: string) => void;
  deleteCurrentPlan: () => void;
  error: string | null;
  showTooltip: (text: string, e: React.MouseEvent) => void;
  hideTooltip: () => void;
}) => {
  const { t } = useTranslation();
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h2 className="font-bold text-lg mb-3 flex items-center">
        {t('planner.planManagement')}
        <QuestionMarkCircleIcon 
          className="h-5 w-5 ml-2 text-gray-400 cursor-help"
          onMouseEnter={(e) => showTooltip(t('planner.planManagementTooltip'), e)}
          onMouseLeave={hideTooltip}
        />
      </h2>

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
            if (value) loadSelectedPlan(value);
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
  );
};

export const PlanningSettings = ({
  routingConfig, setRoutingConfig, findAllFiberPaths, clearFiberPaths,
  showTooltip, hideTooltip
}: {
  routingConfig: RoutingConfig;
  setRoutingConfig: (config: ((prev: RoutingConfig) => RoutingConfig) | RoutingConfig) => void;
  findAllFiberPaths: () => void;
  clearFiberPaths: () => void;
  showTooltip: (text: string, e: React.MouseEvent) => void;
  hideTooltip: () => void;
}) => {
  const { t } = useTranslation();
  
  const createCheckbox = (field: keyof Pick<RoutingConfig, 'allowThroughWindows' | 'allowThroughDoors' | 'allowThroughServicePoints'>, label: string) => (
    <label className="flex items-center space-x-2">
      <input 
        type="checkbox" 
        checked={routingConfig[field]}
        onChange={(e) => setRoutingConfig(prev => ({ ...prev, [field]: e.target.checked }))}
        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
      /> 
      <span>{label}</span>
    </label>
  );
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h2 className="font-bold text-lg mb-3 flex items-center">
        {t('planner.planning')}
        <QuestionMarkCircleIcon 
          className="h-5 w-5 ml-2 text-gray-400 cursor-help"
          onMouseEnter={(e) => showTooltip(t('planner.fiberRestrictionTooltip'), e)}
          onMouseLeave={hideTooltip}
        />
      </h2>
      <div className="space-y-2 mb-4">
        {createCheckbox('allowThroughWindows', t('planner.window'))}
        {createCheckbox('allowThroughDoors', t('planner.door'))}
        {createCheckbox('allowThroughServicePoints', t('planner.servicePoint'))}
      </div>
      <div className="mb-3">
        <Combobox 
          value={routingConfig.algorithm} 
          onChange={(value) => {
            if (value) setRoutingConfig(prev => ({ ...prev, algorithm: value as RoutingAlgorithm }));
          }}
        >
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
                  <span className="block truncate group-data-[selected]:font-semibold">{t(algorithm.label)}</span>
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
  );
};

export const FiberPathsList = ({
  fiberPaths, calculatePathDistance, highlightPath, highlightedPathIndex,
  showCableRequirements, setShowCableRequirements, getCableRequirements,
  showTooltip, hideTooltip
}: {
  fiberPaths: Point[][];
  calculatePathDistance: (path: Point[]) => number;
  highlightPath: (index: number) => void;
  highlightedPathIndex: number | null;
  showCableRequirements: boolean;
  setShowCableRequirements: (show: boolean) => void;
  getCableRequirements: (paths: Point[][]) => { length: number, count: number }[];
  showTooltip: (text: string, e: React.MouseEvent) => void;
  hideTooltip: () => void;
}) => {
  const { t } = useTranslation();
  
  if (fiberPaths.length === 0) return null;
  
  const sortPathsByLength = (paths: Point[][]): Point[][] => 
    [...paths].sort((a, b) => calculatePathDistance(a) - calculatePathDistance(b));
  
  const renderTableHeader = (cols: string[]) => (
    <thead className="bg-gray-50">
      <tr>
        {cols.map((col, i) => (
          <th 
            key={i}
            scope="col" 
            className={`px-3 py-2 text-${i > 0 ? 'right' : 'left'} text-xs font-medium text-gray-500 uppercase tracking-wider`}
          >
            {t(col)}
          </th>
        ))}
      </tr>
    </thead>
  );
  
  return (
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
          <ChevronUpIcon className={`h-5 w-5 transition-transform ${showCableRequirements ? 'rotate-180' : ''}`} />
        </button>
      </h2>
      
      <div className="overflow-hidden rounded-md border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          {!showCableRequirements ? (
            <>
              {renderTableHeader(['planner.path', 'planner.distance'])}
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
            </>
          ) : (
            <>
              {renderTableHeader(['planner.cableLength', 'planner.cableCount'])}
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
            </>
          )}
        </table>
      </div>
    </div>
  );
};

export const MobileMenu = ({
  isOpen,
  onClose,
  title,
  savedPlans,
  selectedPlan,
  setSelectedPlan,
  loadSelectedPlan,
  findAllFiberPaths,
  clearFiberPaths,
  deleteCurrentPlan
}: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  savedPlans: SavedPlan[];
  selectedPlan: string;
  setSelectedPlan: (plan: string) => void;
  loadSelectedPlan: (planId?: string) => void;
  findAllFiberPaths: () => void;
  clearFiberPaths: () => void;
  deleteCurrentPlan: () => void;
}) => {
  const { t } = useTranslation();
  const menuRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node) 
        && !(event.target as Element).closest('.mobile-menu-button')) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);
  
  if (!isOpen) return null;
  
  return (
    <div ref={menuRef} className="absolute bottom-16 left-0 right-0 mx-4 bg-white rounded-lg shadow-lg p-4 z-50">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-lg">{title}</h3>
        <button 
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
      
      {savedPlans.length > 0 && (
        <div className="mb-4 flex items-center">
          <div className="flex-1">
            <Combobox value={selectedPlan} onChange={(value) => {
              setSelectedPlan(value || '');
              if (value) {
                loadSelectedPlan(value);
                onClose();
              }
            }}>
              <div className="relative w-full">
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
          </div>
          <button onClick={deleteCurrentPlan} className="text-red-500 ml-2">
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      )}
      
      <p className="text-sm text-gray-500 mb-4 italic">
        {t('planner.mobileEditMessage')}
      </p>
      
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
  );
};

export const PlannerCanvas = ({
  canvasRef, selectedTool, handleMouseDown, handleMouseMove, handleMouseUp,
  showGrid, setShowGrid,
  savedPlans, selectedPlan, setSelectedPlan, loadSelectedPlan,
  findAllFiberPaths, clearFiberPaths,
  deleteCurrentPlan
}: {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  selectedTool: PlannerToolType;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleMouseMove: (e: React.MouseEvent) => void;
  handleMouseUp: (e: React.MouseEvent) => void;
  showGrid: boolean;
  setShowGrid: (show: boolean) => void;
  savedPlans: SavedPlan[];
  selectedPlan: string;
  setSelectedPlan: (plan: string) => void;
  loadSelectedPlan: (planId?: string) => void;
  findAllFiberPaths: () => void;
  clearFiberPaths: () => void;
  deleteCurrentPlan: () => void;
}) => {
  const { t } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden relative">
      <canvas
        ref={canvasRef}
        style={{ 
          cursor: selectedTool === 'wall' ? 'crosshair' : selectedTool === 'erase' ? 'not-allowed' : 'default',
          width: '100%',
          height: 'auto',
          maxWidth: '100%',
          objectFit: 'contain'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
      <div className="absolute bottom-4 right-4 hidden sm:block">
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
            {t('planner.gridScale')}
          </span>
        </div>
      </div>
      
      <div className="absolute bottom-4 right-4 sm:hidden">
        <div className="bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md border border-gray-200 flex items-center">
          <input 
            type="checkbox" 
            id="showGridMobile"
            checked={showGrid} 
            onChange={() => setShowGrid(!showGrid)} 
            className="mr-2 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" 
          />
          <label htmlFor="showGridMobile" className="text-sm font-medium text-gray-900 mr-3">
            {t('planner.grid')}
          </label>
          <span className="text-sm font-medium text-gray-500 border-l border-gray-300 pl-3">
            {t('planner.gridScale')}
          </span>
        </div>
      </div>
      
      <div className="absolute bottom-4 left-4 sm:hidden">
        <button
          onClick={toggleMobileMenu}
          className="mobile-menu-button bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-md border border-gray-200"
        >
          <Bars3Icon className="h-6 w-6 text-gray-700" />
        </button>
      </div>
      
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={toggleMobileMenu}
        title={t('planner.mobileMenu')}
        savedPlans={savedPlans}
        selectedPlan={selectedPlan}
        setSelectedPlan={setSelectedPlan}
        loadSelectedPlan={loadSelectedPlan}
        findAllFiberPaths={findAllFiberPaths}
        clearFiberPaths={clearFiberPaths}
        deleteCurrentPlan={deleteCurrentPlan}
      />
    </div>
  );
};

export const Tooltip = ({
  tooltipText, tooltipPosition
}: {
  tooltipText: string | null;
  tooltipPosition: { x: number; y: number };
}) => 
  tooltipText ? (
    <div 
      className="fixed bg-black bg-opacity-80 text-white p-2 rounded text-sm z-50 max-w-xs"
      style={{ left: `${tooltipPosition.x + 10}px`, top: `${tooltipPosition.y + 10}px` }}
    >
      {tooltipText}
    </div>
  ) : null;

export const PageTitle = ({ title }: PageTitleProps) => (
  <>
    <h2 className="hidden sm:block px-4 sm:px-6 lg:px-8 text-base/7 font-semibold text-gray-900">{title}</h2>
    <hr className="hidden sm:block px-4 sm:px-6 lg:px-8 mt-6 divide-y divide-gray-100 border-t border-gray-200 text-sm/" />
  </>
);
