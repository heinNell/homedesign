import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { toast } from '@/components/ui/Toaster';
import { landPlansAPI } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import
    {
        ArrowLeft,
        Building2,
        Droplets,
        Mountain,
        Plus,
        Save,
        Thermometer,
        Trash2,
        TreeDeciduous,
        Wind,
        Zap
    } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

type ActiveTab = 'topography' | 'drainage' | 'utilities' | 'foundation' | 'environmental';

interface TopographyPoint {
  id: string;
  x: number;
  y: number;
  elevation: number;
}

export function LandPlannerPage() {
  const { landPlanId } = useParams<{ landPlanId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState<ActiveTab>('topography');
  const [topographyPoints, setTopographyPoints] = useState<TopographyPoint[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<string | null>(null);

  const { data: landPlanData, isLoading } = useQuery({
    queryKey: ['landPlan', landPlanId],
    queryFn: () => landPlansAPI.get(landPlanId!),
    enabled: !!landPlanId,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) => landPlansAPI.update(landPlanId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['landPlan', landPlanId] });
      toast.success('Land plan saved');
    },
    onError: () => {
      toast.error('Failed to save land plan');
    },
  });

  const landPlan = landPlanData?.data.data;

  const tabs = [
    { id: 'topography', label: 'Topography', icon: Mountain },
    { id: 'drainage', label: 'Drainage', icon: Droplets },
    { id: 'utilities', label: 'Utilities', icon: Zap },
    { id: 'foundation', label: 'Foundation', icon: Building2 },
    { id: 'environmental', label: 'Environmental', icon: TreeDeciduous },
  ];

  const handleSave = () => {
    saveMutation.mutate({
      topography: topographyPoints,
    });
  };

  const addTopographyPoint = () => {
    const newPoint: TopographyPoint = {
      id: `point_${Date.now()}`,
      x: 50,
      y: 50,
      elevation: 0,
    };
    setTopographyPoints([...topographyPoints, newPoint]);
    setSelectedPoint(newPoint.id);
  };

  const updatePoint = (id: string, updates: Partial<TopographyPoint>) => {
    setTopographyPoints(points => 
      points.map(p => p.id === id ? { ...p, ...updates } : p)
    );
  };

  const deletePoint = (id: string) => {
    setTopographyPoints(points => points.filter(p => p.id !== id));
    setSelectedPoint(null);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="spinner h-8 w-8 border-primary" />
      </div>
    );
  }

  if (!landPlan) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Land plan not found</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex h-14 items-center justify-between border-b bg-card px-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="font-semibold">{landPlan.name}</h1>
            <p className="text-xs text-muted-foreground">
              {landPlan.totalArea.toLocaleString()} m² • {landPlan.soilType}
            </p>
          </div>
        </div>

        <Button onClick={handleSave} isLoading={saveMutation.isPending}>
          <Save className="mr-2 h-4 w-4" />
          Save
        </Button>
      </header>

      {/* Tabs */}
      <nav className="flex border-b bg-card px-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={cn(
              'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
            onClick={() => setActiveTab(tab.id as ActiveTab)}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas Area */}
        <main className="flex-1 overflow-hidden bg-muted/30 p-4">
          <div className="h-full rounded-lg border bg-white relative">
            {/* Grid overlay */}
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />
            
            {/* Topography visualization */}
            {activeTab === 'topography' && (
              <svg className="absolute inset-0 w-full h-full">
                {topographyPoints.map((point) => (
                  <g key={point.id}>
                    <circle
                      cx={`${point.x}%`}
                      cy={`${point.y}%`}
                      r={selectedPoint === point.id ? 12 : 8}
                      fill={point.elevation >= 0 ? '#22c55e' : '#ef4444'}
                      stroke={selectedPoint === point.id ? '#3b82f6' : '#fff'}
                      strokeWidth={2}
                      className="cursor-pointer"
                      onClick={() => setSelectedPoint(point.id)}
                    />
                    <text
                      x={`${point.x}%`}
                      y={`${point.y - 3}%`}
                      textAnchor="middle"
                      className="text-xs fill-gray-700"
                    >
                      {point.elevation}m
                    </text>
                  </g>
                ))}
              </svg>
            )}

            {/* Empty state */}
            {activeTab === 'topography' && topographyPoints.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Mountain className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-lg font-medium">No topography data</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add elevation points to map your terrain
                  </p>
                  <Button className="mt-4" onClick={addTopographyPoint}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Point
                  </Button>
                </div>
              </div>
            )}

            {activeTab === 'drainage' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Droplets className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-lg font-medium">Drainage Planning</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Plan water flow and drainage systems
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'utilities' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Zap className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-lg font-medium">Utilities Planning</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Map electrical, water, and gas lines
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'foundation' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Building2 className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-lg font-medium">Foundation Planning</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Design building foundations and support structures
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'environmental' && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <TreeDeciduous className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-lg font-medium">Environmental Analysis</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Analyze sun exposure, wind patterns, and vegetation
                  </p>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Properties Panel */}
        <aside className="w-80 border-l bg-card overflow-y-auto">
          {activeTab === 'topography' && (
            <div className="p-4 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Elevation Points</h3>
                <Button size="sm" onClick={addTopographyPoint}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {selectedPoint && (
                <Card className="p-4 space-y-4">
                  <h4 className="font-medium">Edit Point</h4>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-xs">X Position (%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={topographyPoints.find(p => p.id === selectedPoint)?.x || 0}
                        onChange={(e) => updatePoint(selectedPoint, { x: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Y Position (%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={topographyPoints.find(p => p.id === selectedPoint)?.y || 0}
                        onChange={(e) => updatePoint(selectedPoint, { y: parseFloat(e.target.value) || 0 })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs">Elevation (m)</Label>
                    <Input
                      type="number"
                      value={topographyPoints.find(p => p.id === selectedPoint)?.elevation || 0}
                      onChange={(e) => updatePoint(selectedPoint, { elevation: parseFloat(e.target.value) || 0 })}
                    />
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    className="w-full"
                    onClick={() => deletePoint(selectedPoint)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Point
                  </Button>
                </Card>
              )}

              <div className="space-y-2">
                <h4 className="text-sm font-medium">All Points</h4>
                {topographyPoints.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No points added yet.</p>
                ) : (
                  <div className="space-y-1">
                    {topographyPoints.map((point) => (
                      <button
                        key={point.id}
                        className={cn(
                          'w-full flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors',
                          selectedPoint === point.id
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted'
                        )}
                        onClick={() => setSelectedPoint(point.id)}
                      >
                        <span>Point at ({point.x.toFixed(0)}, {point.y.toFixed(0)})</span>
                        <span className={cn(
                          'font-medium',
                          point.elevation >= 0 ? 'text-green-500' : 'text-red-500',
                          selectedPoint === point.id && 'text-primary-foreground'
                        )}>
                          {point.elevation}m
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'drainage' && (
            <div className="p-4 space-y-6">
              <h3 className="font-semibold">Drainage System</h3>
              
              <Card className="p-4 space-y-4">
                <h4 className="text-sm font-medium">Land Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Soil Type</span>
                    <span>{landPlan.soilType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Average Slope</span>
                    <span>{landPlan.averageSlope || 'N/A'}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Water Table</span>
                    <span>{landPlan.waterTableDepth || 'N/A'}m</span>
                  </div>
                </div>
              </Card>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Drainage Elements</h4>
                <Button size="sm" variant="outline" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Drain
                </Button>
                <Button size="sm" variant="outline" className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Retention Pond
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'utilities' && (
            <div className="p-4 space-y-6">
              <h3 className="font-semibold">Utilities</h3>
              
              <div className="space-y-2">
                <Button size="sm" variant="outline" className="w-full justify-start">
                  <Zap className="mr-2 h-4 w-4" />
                  Add Electrical Line
                </Button>
                <Button size="sm" variant="outline" className="w-full justify-start">
                  <Droplets className="mr-2 h-4 w-4" />
                  Add Water Line
                </Button>
                <Button size="sm" variant="outline" className="w-full justify-start">
                  <Thermometer className="mr-2 h-4 w-4" />
                  Add Gas Line
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'foundation' && (
            <div className="p-4 space-y-6">
              <h3 className="font-semibold">Foundation</h3>
              
              <Card className="p-4 space-y-4">
                <h4 className="text-sm font-medium">Recommended Types</h4>
                <div className="space-y-2 text-sm">
                  <div className="p-2 rounded-md bg-muted">
                    <p className="font-medium">Slab Foundation</p>
                    <p className="text-xs text-muted-foreground">Best for flat terrain</p>
                  </div>
                  <div className="p-2 rounded-md bg-muted">
                    <p className="font-medium">Crawl Space</p>
                    <p className="text-xs text-muted-foreground">Good for sloped terrain</p>
                  </div>
                  <div className="p-2 rounded-md bg-muted">
                    <p className="font-medium">Full Basement</p>
                    <p className="text-xs text-muted-foreground">Additional living space</p>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'environmental' && (
            <div className="p-4 space-y-6">
              <h3 className="font-semibold">Environmental Factors</h3>
              
              <Card className="p-4 space-y-4">
                <h4 className="text-sm font-medium">Analysis</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-yellow-100">
                      <Thermometer className="h-4 w-4 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Sun Exposure</p>
                      <p className="text-xs text-muted-foreground">Analyze sun patterns</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-blue-100">
                      <Wind className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Wind Patterns</p>
                      <p className="text-xs text-muted-foreground">Prevailing wind direction</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-green-100">
                      <TreeDeciduous className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Vegetation</p>
                      <p className="text-xs text-muted-foreground">Existing trees and plants</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
