import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { toast } from '@/components/ui/Toaster';
import { gardenPlansAPI, plantsAPI } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import
    {
        ArrowLeft,
        Cloudy,
        Droplets,
        Flower2,
        Leaf,
        MoonStar,
        Move,
        Plus,
        Save,
        Search,
        Sun,
        SunDim,
        Trash2,
        TreeDeciduous
    } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

type ActiveTool = 'select' | 'plant' | 'path' | 'water';
type Season = 'spring' | 'summer' | 'autumn' | 'winter';
type TimeOfDay = 'morning' | 'noon' | 'evening';

interface PlacedPlant {
  id: string;
  plantId: string;
  name: string;
  x: number;
  y: number;
  size: number;
  color: string;
}

interface Plant {
  id: string;
  commonName: string;
  scientificName: string;
  category: string;
  sunRequirement: string;
  waterNeeds: string;
  matureHeight: number;
  matureSpread: number;
}

export function GardenPlannerPage() {
  const { gardenPlanId } = useParams<{ gardenPlanId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [activeTool, setActiveTool] = useState<ActiveTool>('select');
  const [season, setSeason] = useState<Season>('summer');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('noon');
  const [placedPlants, setPlacedPlants] = useState<PlacedPlant[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<string | null>(null);
  const [selectedPlantType, setSelectedPlantType] = useState<Plant | null>(null);
  const [showPlantLibrary, setShowPlantLibrary] = useState(false);
  const [plantSearch, setPlantSearch] = useState('');

  const { data: gardenPlanData, isLoading } = useQuery({
    queryKey: ['gardenPlan', gardenPlanId],
    queryFn: () => gardenPlansAPI.get(gardenPlanId!),
    enabled: !!gardenPlanId,
  });

  const { data: plantsData } = useQuery({
    queryKey: ['plants', plantSearch],
    queryFn: () => plantsAPI.list({ search: plantSearch }),
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) => gardenPlansAPI.update(gardenPlanId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gardenPlan', gardenPlanId] });
      toast.success('Garden plan saved');
    },
    onError: () => {
      toast.error('Failed to save garden plan');
    },
  });

  const gardenPlan = gardenPlanData?.data.data;
  const plants = plantsData?.data.data || [];

  const handleSave = () => {
    saveMutation.mutate({
      plantings: placedPlants,
    });
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTool !== 'plant' || !selectedPlantType) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newPlant: PlacedPlant = {
      id: `plant_${Date.now()}`,
      plantId: selectedPlantType.id,
      name: selectedPlantType.commonName,
      x,
      y,
      size: Math.max(selectedPlantType.matureSpread, 30),
      color: getCategoryColor(selectedPlantType.category),
    };

    setPlacedPlants([...placedPlants, newPlant]);
  };

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      TREE: '#166534',
      SHRUB: '#15803d',
      PERENNIAL: '#84cc16',
      ANNUAL: '#f97316',
      BULB: '#eab308',
      GRASS: '#65a30d',
      GROUND_COVER: '#86efac',
      VINE: '#14b8a6',
      VEGETABLE: '#dc2626',
      FRUIT: '#db2777',
      HERB: '#8b5cf6',
    };
    return colors[category] || '#22c55e';
  };

  const getSeasonalColor = (baseColor: string): string => {
    if (season === 'autumn') return '#f59e0b';
    if (season === 'winter') return '#9ca3af';
    return baseColor;
  };

  const getSunlightOpacity = (): number => {
    if (timeOfDay === 'morning') return 0.7;
    if (timeOfDay === 'evening') return 0.5;
    return 1;
  };

  const deletePlant = (id: string) => {
    setPlacedPlants(plants => plants.filter(p => p.id !== id));
    setSelectedPlant(null);
  };

  const tools = [
    { id: 'select', icon: Move, label: 'Select' },
    { id: 'plant', icon: Flower2, label: 'Plant' },
    { id: 'path', icon: TreeDeciduous, label: 'Path' },
    { id: 'water', icon: Droplets, label: 'Water' },
  ];

  const seasons = [
    { id: 'spring', label: 'Spring', icon: Flower2 },
    { id: 'summer', label: 'Summer', icon: Sun },
    { id: 'autumn', label: 'Autumn', icon: Leaf },
    { id: 'winter', label: 'Winter', icon: Cloudy },
  ];

  const times = [
    { id: 'morning', label: 'Morning', icon: SunDim },
    { id: 'noon', label: 'Noon', icon: Sun },
    { id: 'evening', label: 'Evening', icon: MoonStar },
  ];

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="spinner h-8 w-8 border-primary" />
      </div>
    );
  }

  if (!gardenPlan) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Garden plan not found</p>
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
            <h1 className="font-semibold">{gardenPlan.name}</h1>
            <p className="text-xs text-muted-foreground">
              {gardenPlan.style} • {gardenPlan.totalArea?.toLocaleString()} m²
            </p>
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
                onClick={() => setActiveTool(tool.id as ActiveTool)}
                title={tool.label}
              >
                <tool.icon className="h-4 w-4" />
              </Button>
            ))}
          </div>

          <div className="mx-2 h-6 w-px bg-border" />

          {/* Seasons */}
          <div className="flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
            {seasons.map((s) => (
              <Button
                key={s.id}
                variant={season === s.id ? 'default' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setSeason(s.id as Season)}
                title={s.label}
              >
                <s.icon className="h-4 w-4" />
              </Button>
            ))}
          </div>

          <div className="mx-2 h-6 w-px bg-border" />

          {/* Time of Day */}
          <div className="flex items-center gap-1 rounded-lg border bg-muted/50 p-1">
            {times.map((t) => (
              <Button
                key={t.id}
                variant={timeOfDay === t.id ? 'default' : 'ghost'}
                size="icon"
                className="h-8 w-8"
                onClick={() => setTimeOfDay(t.id as TimeOfDay)}
                title={t.label}
              >
                <t.icon className="h-4 w-4" />
              </Button>
            ))}
          </div>

          <div className="mx-2 h-6 w-px bg-border" />

          <Button onClick={handleSave} isLoading={saveMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Plant Library */}
        <aside className="w-64 border-r bg-card overflow-y-auto">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Plant Library</h3>
            <div className="mt-2 relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search plants..."
                className="pl-9"
                value={plantSearch}
                onChange={(e) => setPlantSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="p-2">
            <Button
              size="sm"
              variant="outline"
              className="w-full mb-2"
              onClick={() => setShowPlantLibrary(true)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Browse All Plants
            </Button>

            {selectedPlantType && (
              <Card className="p-3 mb-2 border-primary">
                <p className="text-xs text-muted-foreground">Selected</p>
                <p className="font-medium">{selectedPlantType.commonName}</p>
                <p className="text-xs text-muted-foreground">{selectedPlantType.category}</p>
              </Card>
            )}

            <p className="px-2 text-xs font-medium text-muted-foreground uppercase mt-4 mb-2">
              Quick Add
            </p>
            
            <div className="space-y-1">
              {plants.slice(0, 10).map((plant: Plant) => (
                <button
                  key={plant.id}
                  className={cn(
                    'w-full flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors',
                    selectedPlantType?.id === plant.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  )}
                  onClick={() => {
                    setSelectedPlantType(plant);
                    setActiveTool('plant');
                  }}
                >
                  <div
                    className="h-4 w-4 rounded-full"
                    style={{ backgroundColor: getCategoryColor(plant.category) }}
                  />
                  <span className="truncate">{plant.commonName}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Canvas */}
        <main 
          className="flex-1 overflow-hidden p-4 bg-muted/30"
          style={{ opacity: getSunlightOpacity() }}
        >
          <div 
            className={cn(
              'h-full rounded-lg border relative overflow-hidden',
              season === 'winter' ? 'bg-gray-100' : 'bg-green-50'
            )}
            onClick={handleCanvasClick}
            style={{ cursor: activeTool === 'plant' && selectedPlantType ? 'crosshair' : 'default' }}
          >
            {/* Grid */}
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: 'linear-gradient(#666 1px, transparent 1px), linear-gradient(90deg, #666 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />

            {/* Placed Plants */}
            {placedPlants.map((plant) => (
              <div
                key={plant.id}
                className={cn(
                  'absolute rounded-full cursor-pointer transition-transform hover:scale-110',
                  selectedPlant === plant.id && 'ring-2 ring-primary ring-offset-2'
                )}
                style={{
                  left: `${plant.x}%`,
                  top: `${plant.y}%`,
                  width: plant.size,
                  height: plant.size,
                  marginLeft: -plant.size / 2,
                  marginTop: -plant.size / 2,
                  backgroundColor: getSeasonalColor(plant.color),
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPlant(plant.id);
                }}
              >
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs whitespace-nowrap bg-white/80 px-1 rounded">
                  {plant.name}
                </span>
              </div>
            ))}

            {/* Empty State */}
            {placedPlants.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <Flower2 className="mx-auto h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-lg font-medium">Start Your Garden</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Select a plant and click to place it
                  </p>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Properties Panel */}
        <aside className="w-72 border-l bg-card overflow-y-auto">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Properties</h3>
          </div>

          {selectedPlant ? (
            <div className="p-4 space-y-4">
              {(() => {
                const plant = placedPlants.find(p => p.id === selectedPlant);
                if (!plant) return null;
                return (
                  <>
                    <div>
                      <Label className="text-xs text-muted-foreground">Plant Name</Label>
                      <p className="font-medium">{plant.name}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">X Position</Label>
                        <Input
                          type="number"
                          value={plant.x.toFixed(1)}
                          readOnly
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Y Position</Label>
                        <Input
                          type="number"
                          value={plant.y.toFixed(1)}
                          readOnly
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs">Size (px)</Label>
                      <Input
                        type="number"
                        value={plant.size}
                        onChange={(e) => {
                          setPlacedPlants(plants =>
                            plants.map(p =>
                              p.id === selectedPlant
                                ? { ...p, size: parseInt(e.target.value) || 30 }
                                : p
                            )
                          );
                        }}
                      />
                    </div>

                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => deletePlant(selectedPlant)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Remove Plant
                    </Button>
                  </>
                );
              })()}
            </div>
          ) : (
            <div className="p-4">
              <p className="text-sm text-muted-foreground">
                Select a plant to view and edit its properties.
              </p>
            </div>
          )}

          <div className="p-4 border-t">
            <h4 className="font-medium mb-3">Garden Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Plants</span>
                <span className="font-medium">{placedPlants.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plant Types</span>
                <span className="font-medium">
                  {new Set(placedPlants.map(p => p.plantId)).size}
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Plant Library Dialog */}
      <Dialog open={showPlantLibrary} onOpenChange={setShowPlantLibrary}>
        <DialogContent className="max-w-3xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Plant Library</DialogTitle>
          </DialogHeader>
          
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search plants by name..."
              className="pl-9"
              value={plantSearch}
              onChange={(e) => setPlantSearch(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 overflow-y-auto max-h-96">
            {plants.map((plant: Plant) => (
              <Card
                key={plant.id}
                className={cn(
                  'p-3 cursor-pointer transition-colors hover:bg-muted',
                  selectedPlantType?.id === plant.id && 'border-primary bg-primary/5'
                )}
                onClick={() => setSelectedPlantType(plant)}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="h-10 w-10 rounded-full shrink-0"
                    style={{ backgroundColor: getCategoryColor(plant.category) }}
                  />
                  <div className="min-w-0">
                    <p className="font-medium truncate">{plant.commonName}</p>
                    <p className="text-xs text-muted-foreground italic truncate">
                      {plant.scientificName}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Sun className="h-3 w-3" />
                        {plant.sunRequirement}
                      </span>
                      <span className="flex items-center gap-1">
                        <Droplets className="h-3 w-3" />
                        {plant.waterNeeds}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPlantLibrary(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowPlantLibrary(false);
                setActiveTool('plant');
              }}
              disabled={!selectedPlantType}
            >
              Select Plant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
