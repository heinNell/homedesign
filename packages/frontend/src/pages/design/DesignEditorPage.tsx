import { Canvas2D } from '@/components/design/Canvas2D';
import { Canvas3D } from '@/components/design/Canvas3D';
import { PropertiesPanel } from '@/components/design/PropertiesPanel';
import { RoomPanel } from '@/components/design/RoomPanel';
import { Button } from '@/components/ui/Button';
import { toast } from '@/components/ui/Toaster';
import { designsAPI } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import
    {
        ArrowLeft,
        Box,
        Grid3X3,
        Layers,
        MousePointer,
        Move,
        Redo,
        Save,
        Square,
        Undo,
        ZoomIn,
        ZoomOut
    } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

type Tool = 'select' | 'pan' | 'rectangle' | 'circle' | 'wall' | 'door' | 'window';
type ViewMode = '2d' | '3d';

export function DesignEditorPage() {
  const { designId } = useParams<{ designId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [viewMode, setViewMode] = useState<ViewMode>('2d');
  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [elements, setElements] = useState<any[]>([]);
  const [history, setHistory] = useState<any[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const { data: designData, isLoading } = useQuery({
    queryKey: ['design', designId],
    queryFn: () => designsAPI.get(designId!),
    enabled: !!designId,
  });

  // Handle design data loading
  useEffect(() => {
    if (designData?.data?.data) {
      const design = designData.data.data;
      if (design.elements && Array.isArray(design.elements)) {
        setElements(design.elements);
        setHistory([design.elements]);
      }
    }
  }, [designData]);

  const saveMutation = useMutation({
    mutationFn: (data: any) => designsAPI.update(designId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['design', designId] });
      toast.success('Design saved');
    },
    onError: () => {
      toast.error('Failed to save design');
    },
  });

  const design = designData?.data.data;

  const pushHistory = useCallback((newElements: any[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newElements);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setElements(history[historyIndex - 1]);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setElements(history[historyIndex + 1]);
    }
  }, [history, historyIndex]);

  const handleSave = () => {
    saveMutation.mutate({ elements });
  };

  const handleAddElement = useCallback((element: any) => {
    const newElements = [...elements, { ...element, id: `el_${Date.now()}` }];
    setElements(newElements);
    pushHistory(newElements);
  }, [elements, pushHistory]);

  const handleUpdateElement = useCallback((id: string, updates: any) => {
    const newElements = elements.map(el => 
      el.id === id ? { ...el, ...updates } : el
    );
    setElements(newElements);
    pushHistory(newElements);
  }, [elements, pushHistory]);

  const handleDeleteElement = useCallback((id: string) => {
    const newElements = elements.filter(el => el.id !== id);
    setElements(newElements);
    pushHistory(newElements);
    setSelectedElement(null);
  }, [elements, pushHistory]);

  const tools = [
    { id: 'select', icon: MousePointer, label: 'Select' },
    { id: 'pan', icon: Move, label: 'Pan' },
    { id: 'rectangle', icon: Square, label: 'Rectangle Room' },
    { id: 'wall', icon: Layers, label: 'Wall' },
  ];

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="spinner h-8 w-8 border-primary" />
      </div>
    );
  }

  if (!design) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Design not found</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Toolbar */}
      <header className="flex h-14 items-center justify-between border-b bg-card px-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-semibold">{design.name}</h1>
            <p className="text-xs text-muted-foreground">{design.type.replace('_', ' ')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Tools */}
          <div className="flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
            {tools.map((tool) => (
              <Button
                key={tool.id}
                variant={activeTool === tool.id ? 'default' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setActiveTool(tool.id as Tool)}
                title={tool.label}
              >
                <tool.icon className="h-4 w-4" />
              </Button>
            ))}
          </div>

          <div className="mx-2 h-6 w-px bg-border" />

          {/* View Mode */}
          <div className="flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
            <Button
              variant={viewMode === '2d' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('2d')}
            >
              2D
            </Button>
            <Button
              variant={viewMode === '3d' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('3d')}
            >
              <Box className="mr-1 h-4 w-4" />
              3D
            </Button>
          </div>

          <div className="mx-2 h-6 w-px bg-border" />

          {/* Zoom */}
          <Button variant="ghost" size="icon" onClick={() => setZoom(z => Math.max(0.25, z - 0.25))}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center text-sm">{Math.round(zoom * 100)}%</span>
          <Button variant="ghost" size="icon" onClick={() => setZoom(z => Math.min(4, z + 0.25))}>
            <ZoomIn className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowGrid(!showGrid)}
            className={cn(!showGrid && 'text-muted-foreground')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>

          <div className="mx-2 h-6 w-px bg-border" />

          {/* History */}
          <Button
            variant="ghost"
            size="icon"
            onClick={undo}
            disabled={historyIndex <= 0}
          >
            <Undo className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
          >
            <Redo className="h-4 w-4" />
          </Button>

          <div className="mx-2 h-6 w-px bg-border" />

          <Button onClick={handleSave} isLoading={saveMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Rooms */}
        <aside className="w-64 border-r bg-card overflow-y-auto">
          <RoomPanel
            rooms={design.rooms || []}
            selectedRoom={selectedElement}
            onSelectRoom={setSelectedElement}
            onAddRoom={() => {
              handleAddElement({
                type: 'room',
                x: 100,
                y: 100,
                width: 200,
                height: 150,
                roomType: 'LIVING_ROOM',
                name: 'New Room',
                fill: '#e2e8f0',
              });
            }}
          />
        </aside>

        {/* Canvas */}
        <main className="flex-1 overflow-hidden bg-muted/30">
          {viewMode === '2d' ? (
            <Canvas2D
              elements={elements}
              selectedElement={selectedElement}
              onSelectElement={setSelectedElement}
              onAddElement={handleAddElement}
              onUpdateElement={handleUpdateElement}
              onDeleteElement={handleDeleteElement}
              tool={activeTool}
              zoom={zoom}
              showGrid={showGrid}
            />
          ) : (
            <Canvas3D
              elements={elements}
              rooms={design.rooms || []}
              selectedElement={selectedElement}
              onSelectElement={setSelectedElement}
            />
          )}
        </main>

        {/* Right Panel - Properties */}
        <aside className="w-72 border-l bg-card overflow-y-auto">
          <PropertiesPanel
            element={elements.find(el => el.id === selectedElement)}
            onUpdate={(updates) => {
              if (selectedElement) {
                handleUpdateElement(selectedElement, updates);
              }
            }}
            onDelete={() => {
              if (selectedElement) {
                handleDeleteElement(selectedElement);
              }
            }}
          />
        </aside>
      </div>
    </div>
  );
}
