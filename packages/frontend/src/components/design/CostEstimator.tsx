import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { materialsAPI } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import
    {
        AlertTriangle,
        Building2,
        Calculator,
        ChevronDown,
        ChevronUp,
        DollarSign,
        Download,
        Hammer,
        Package,
        Percent
    } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

// Material categories with base prices
const MATERIAL_CATEGORIES = {
  flooring: {
    name: 'Flooring',
    unit: 'sq ft',
    materials: [
      { id: 'hardwood', name: 'Hardwood', pricePerUnit: 8.5, laborPerUnit: 4.0 },
      { id: 'laminate', name: 'Laminate', pricePerUnit: 3.5, laborPerUnit: 2.5 },
      { id: 'tile-ceramic', name: 'Ceramic Tile', pricePerUnit: 5.0, laborPerUnit: 6.0 },
      { id: 'tile-porcelain', name: 'Porcelain Tile', pricePerUnit: 7.5, laborPerUnit: 7.0 },
      { id: 'vinyl', name: 'Vinyl', pricePerUnit: 2.5, laborPerUnit: 2.0 },
      { id: 'carpet', name: 'Carpet', pricePerUnit: 4.0, laborPerUnit: 1.5 },
      { id: 'marble', name: 'Marble', pricePerUnit: 15.0, laborPerUnit: 10.0 },
    ],
  },
  walls: {
    name: 'Walls',
    unit: 'sq ft',
    materials: [
      { id: 'drywall', name: 'Drywall', pricePerUnit: 1.5, laborPerUnit: 2.0 },
      { id: 'paint', name: 'Paint', pricePerUnit: 0.5, laborPerUnit: 1.0 },
      { id: 'wallpaper', name: 'Wallpaper', pricePerUnit: 3.0, laborPerUnit: 2.5 },
      { id: 'wood-paneling', name: 'Wood Paneling', pricePerUnit: 8.0, laborPerUnit: 5.0 },
      { id: 'brick-veneer', name: 'Brick Veneer', pricePerUnit: 12.0, laborPerUnit: 8.0 },
    ],
  },
  roofing: {
    name: 'Roofing',
    unit: 'sq ft',
    materials: [
      { id: 'asphalt-shingle', name: 'Asphalt Shingle', pricePerUnit: 3.5, laborPerUnit: 2.5 },
      { id: 'metal-roof', name: 'Metal Roofing', pricePerUnit: 8.0, laborPerUnit: 4.0 },
      { id: 'clay-tile', name: 'Clay Tile', pricePerUnit: 12.0, laborPerUnit: 6.0 },
      { id: 'slate', name: 'Slate', pricePerUnit: 18.0, laborPerUnit: 10.0 },
      { id: 'flat-roof', name: 'Flat Membrane', pricePerUnit: 5.0, laborPerUnit: 3.0 },
    ],
  },
  windows: {
    name: 'Windows',
    unit: 'unit',
    materials: [
      { id: 'single-pane', name: 'Single Pane', pricePerUnit: 150, laborPerUnit: 80 },
      { id: 'double-pane', name: 'Double Pane', pricePerUnit: 350, laborPerUnit: 100 },
      { id: 'triple-pane', name: 'Triple Pane', pricePerUnit: 550, laborPerUnit: 120 },
      { id: 'bay-window', name: 'Bay Window', pricePerUnit: 1200, laborPerUnit: 300 },
      { id: 'skylight', name: 'Skylight', pricePerUnit: 800, laborPerUnit: 400 },
    ],
  },
  doors: {
    name: 'Doors',
    unit: 'unit',
    materials: [
      { id: 'interior-basic', name: 'Interior (Basic)', pricePerUnit: 80, laborPerUnit: 60 },
      { id: 'interior-solid', name: 'Interior (Solid)', pricePerUnit: 200, laborPerUnit: 80 },
      { id: 'exterior-steel', name: 'Exterior Steel', pricePerUnit: 400, laborPerUnit: 150 },
      { id: 'exterior-fiberglass', name: 'Exterior Fiberglass', pricePerUnit: 600, laborPerUnit: 180 },
      { id: 'exterior-wood', name: 'Exterior Wood', pricePerUnit: 1000, laborPerUnit: 200 },
      { id: 'french-doors', name: 'French Doors', pricePerUnit: 1500, laborPerUnit: 300 },
      { id: 'sliding-glass', name: 'Sliding Glass', pricePerUnit: 1200, laborPerUnit: 250 },
    ],
  },
  kitchen: {
    name: 'Kitchen',
    unit: 'linear ft',
    materials: [
      { id: 'cabinets-stock', name: 'Stock Cabinets', pricePerUnit: 150, laborPerUnit: 75 },
      { id: 'cabinets-semi', name: 'Semi-Custom Cabinets', pricePerUnit: 350, laborPerUnit: 100 },
      { id: 'cabinets-custom', name: 'Custom Cabinets', pricePerUnit: 800, laborPerUnit: 150 },
      { id: 'counter-laminate', name: 'Laminate Countertop', pricePerUnit: 25, laborPerUnit: 15 },
      { id: 'counter-granite', name: 'Granite Countertop', pricePerUnit: 75, laborPerUnit: 35 },
      { id: 'counter-quartz', name: 'Quartz Countertop', pricePerUnit: 90, laborPerUnit: 40 },
    ],
  },
  bathroom: {
    name: 'Bathroom',
    unit: 'unit',
    materials: [
      { id: 'toilet-basic', name: 'Toilet (Basic)', pricePerUnit: 200, laborPerUnit: 150 },
      { id: 'toilet-premium', name: 'Toilet (Premium)', pricePerUnit: 500, laborPerUnit: 180 },
      { id: 'vanity-basic', name: 'Vanity (Basic)', pricePerUnit: 300, laborPerUnit: 150 },
      { id: 'vanity-custom', name: 'Vanity (Custom)', pricePerUnit: 1200, laborPerUnit: 300 },
      { id: 'tub-standard', name: 'Bathtub (Standard)', pricePerUnit: 400, laborPerUnit: 300 },
      { id: 'tub-soaking', name: 'Soaking Tub', pricePerUnit: 1500, laborPerUnit: 500 },
      { id: 'shower-prefab', name: 'Shower (Prefab)', pricePerUnit: 600, laborPerUnit: 350 },
      { id: 'shower-tile', name: 'Shower (Tile)', pricePerUnit: 2000, laborPerUnit: 800 },
    ],
  },
  electrical: {
    name: 'Electrical',
    unit: 'unit',
    materials: [
      { id: 'outlet', name: 'Outlet', pricePerUnit: 5, laborPerUnit: 50 },
      { id: 'switch', name: 'Light Switch', pricePerUnit: 8, laborPerUnit: 45 },
      { id: 'light-basic', name: 'Light Fixture (Basic)', pricePerUnit: 50, laborPerUnit: 80 },
      { id: 'light-chandelier', name: 'Chandelier', pricePerUnit: 500, laborPerUnit: 150 },
      { id: 'panel-upgrade', name: 'Panel Upgrade', pricePerUnit: 800, laborPerUnit: 1000 },
    ],
  },
  plumbing: {
    name: 'Plumbing',
    unit: 'fixture',
    materials: [
      { id: 'sink-kitchen', name: 'Kitchen Sink', pricePerUnit: 300, laborPerUnit: 250 },
      { id: 'sink-bathroom', name: 'Bathroom Sink', pricePerUnit: 150, laborPerUnit: 200 },
      { id: 'faucet-basic', name: 'Faucet (Basic)', pricePerUnit: 80, laborPerUnit: 100 },
      { id: 'faucet-premium', name: 'Faucet (Premium)', pricePerUnit: 350, laborPerUnit: 120 },
      { id: 'water-heater', name: 'Water Heater', pricePerUnit: 1200, laborPerUnit: 800 },
    ],
  },
  hvac: {
    name: 'HVAC',
    unit: 'system',
    materials: [
      { id: 'central-ac', name: 'Central AC', pricePerUnit: 5000, laborPerUnit: 3000 },
      { id: 'furnace', name: 'Furnace', pricePerUnit: 3500, laborPerUnit: 2000 },
      { id: 'heat-pump', name: 'Heat Pump', pricePerUnit: 7000, laborPerUnit: 3500 },
      { id: 'mini-split', name: 'Mini Split', pricePerUnit: 3000, laborPerUnit: 1500 },
    ],
  },
};

// Regional cost multipliers
const REGIONAL_MULTIPLIERS = {
  'northeast': { name: 'Northeast', multiplier: 1.25 },
  'southeast': { name: 'Southeast', multiplier: 0.90 },
  'midwest': { name: 'Midwest', multiplier: 0.95 },
  'southwest': { name: 'Southwest', multiplier: 1.05 },
  'west': { name: 'West Coast', multiplier: 1.35 },
  'mountain': { name: 'Mountain', multiplier: 1.00 },
};

interface LineItem {
  id: string;
  category: string;
  materialId: string;
  quantity: number;
}

interface CostEstimatorProps {
  designData?: any;
  onExport?: (data: any) => void;
}

export function CostEstimator({ designData, onExport }: CostEstimatorProps) {
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [region, setRegion] = useState('midwest');
  const [contingencyPercent, setContingencyPercent] = useState(10);
  const [permitCost, setPermitCost] = useState(0);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  // Fetch materials from API (if available) - for future use
  useQuery({
    queryKey: ['materials'],
    queryFn: () => materialsAPI.list({ category: 'all' }),
  });

  // Auto-populate from design data
  useEffect(() => {
    if (designData?.rooms) {
      const autoItems: LineItem[] = [];
      let idCounter = 1;

      designData.rooms.forEach((room: any) => {
        const area = (room.width / 100) * (room.height / 100); // Convert from cm to sq ft (rough)
        
        // Add flooring
        autoItems.push({
          id: `auto-${idCounter++}`,
          category: 'flooring',
          materialId: 'hardwood',
          quantity: Math.ceil(area),
        });

        // Add wall painting
        const perimeter = 2 * (room.width / 100 + room.height / 100);
        const wallArea = perimeter * 8; // Assume 8ft ceiling
        autoItems.push({
          id: `auto-${idCounter++}`,
          category: 'walls',
          materialId: 'paint',
          quantity: Math.ceil(wallArea),
        });
      });

      if (autoItems.length > 0) {
        setLineItems(autoItems);
      }
    }
  }, [designData]);

  // Calculate costs
  const costs = useMemo(() => {
    const regionalMultiplier = REGIONAL_MULTIPLIERS[region as keyof typeof REGIONAL_MULTIPLIERS]?.multiplier || 1;
    
    let totalMaterials = 0;
    let totalLabor = 0;
    const categoryBreakdown: Record<string, { materials: number; labor: number; items: any[] }> = {};

    lineItems.forEach((item) => {
      const category = MATERIAL_CATEGORIES[item.category as keyof typeof MATERIAL_CATEGORIES];
      if (!category) return;

      const material = category.materials.find((m) => m.id === item.materialId);
      if (!material) return;

      const materialCost = material.pricePerUnit * item.quantity * regionalMultiplier;
      const laborCost = material.laborPerUnit * item.quantity * regionalMultiplier;

      totalMaterials += materialCost;
      totalLabor += laborCost;

      if (!categoryBreakdown[item.category]) {
        categoryBreakdown[item.category] = { materials: 0, labor: 0, items: [] };
      }
      categoryBreakdown[item.category].materials += materialCost;
      categoryBreakdown[item.category].labor += laborCost;
      categoryBreakdown[item.category].items.push({
        ...item,
        material,
        materialCost,
        laborCost,
      });
    });

    const subtotal = totalMaterials + totalLabor;
    const contingency = subtotal * (contingencyPercent / 100);
    const total = subtotal + contingency + permitCost;

    return {
      totalMaterials,
      totalLabor,
      subtotal,
      contingency,
      permitCost,
      total,
      categoryBreakdown,
    };
  }, [lineItems, region, contingencyPercent, permitCost]);

  const addLineItem = (category: string) => {
    const cat = MATERIAL_CATEGORIES[category as keyof typeof MATERIAL_CATEGORIES];
    if (!cat) return;

    setLineItems([
      ...lineItems,
      {
        id: `item-${Date.now()}`,
        category,
        materialId: cat.materials[0].id,
        quantity: 1,
      },
    ]);
  };

  const updateLineItem = (id: string, updates: Partial<LineItem>) => {
    setLineItems(lineItems.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const removeLineItem = (id: string) => {
    setLineItems(lineItems.filter((item) => item.id !== id));
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  };

  const handleExport = () => {
    onExport?.({
      lineItems,
      costs,
      region,
      contingencyPercent,
      permitCost,
      generatedAt: new Date().toISOString(),
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            <h2 className="text-xl font-bold">Cost Estimator</h2>
          </div>
          <Button onClick={handleExport} size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>

        {/* Settings */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label className="text-xs">Region</Label>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(REGIONAL_MULTIPLIERS).map(([key, { name, multiplier }]) => (
                  <SelectItem key={key} value={key}>
                    {name} ({multiplier}x)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs">Contingency %</Label>
            <Input
              type="number"
              min={0}
              max={50}
              value={contingencyPercent}
              onChange={(e) => setContingencyPercent(Number(e.target.value))}
              className="h-8"
            />
          </div>
          <div>
            <Label className="text-xs">Permits</Label>
            <Input
              type="number"
              min={0}
              value={permitCost}
              onChange={(e) => setPermitCost(Number(e.target.value))}
              className="h-8"
              placeholder="$0"
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Categories */}
        <div className="p-4 space-y-4">
          {Object.entries(MATERIAL_CATEGORIES).map(([categoryKey, category]) => {
            const breakdown = costs.categoryBreakdown[categoryKey];
            const isExpanded = expandedCategories.includes(categoryKey);
            const categoryTotal = breakdown ? breakdown.materials + breakdown.labor : 0;

            return (
              <Card key={categoryKey} className="overflow-hidden">
                <div
                  className="flex items-center justify-between p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleCategory(categoryKey)}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded">
                      <Package className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-medium">{category.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {breakdown?.items.length || 0} items • {category.unit}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{formatCurrency(categoryTotal)}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t p-3 space-y-3">
                    {/* Existing items */}
                    {breakdown?.items.map((item: any) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2 bg-muted/30 rounded"
                      >
                        <div className="flex-1 grid grid-cols-4 gap-2">
                          <Select
                            value={item.materialId}
                            onValueChange={(v) => updateLineItem(item.id, { materialId: v })}
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {category.materials.map((m) => (
                                <SelectItem key={m.id} value={m.id}>
                                  {m.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              updateLineItem(item.id, { quantity: Number(e.target.value) })
                            }
                            className="h-8"
                          />
                          <div className="text-sm text-center py-1">
                            <span className="text-muted-foreground">Mat:</span>{' '}
                            {formatCurrency(item.materialCost)}
                          </div>
                          <div className="text-sm text-center py-1">
                            <span className="text-muted-foreground">Labor:</span>{' '}
                            {formatCurrency(item.laborCost)}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeLineItem(item.id)}
                          className="h-8 w-8 p-0 text-destructive"
                        >
                          ×
                        </Button>
                      </div>
                    ))}

                    {/* Add item button */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => addLineItem(categoryKey)}
                    >
                      + Add {category.name} Item
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Summary Footer */}
      <div className="border-t p-4 bg-muted/30">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Materials
            </span>
            <span>{formatCurrency(costs.totalMaterials)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="flex items-center gap-2">
              <Hammer className="h-4 w-4" />
              Labor
            </span>
            <span>{formatCurrency(costs.totalLabor)}</span>
          </div>
          <div className="flex justify-between text-sm border-t pt-2">
            <span>Subtotal</span>
            <span>{formatCurrency(costs.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Percent className="h-4 w-4" />
              Contingency ({contingencyPercent}%)
            </span>
            <span>{formatCurrency(costs.contingency)}</span>
          </div>
          {permitCost > 0 && (
            <div className="flex justify-between text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Permits
              </span>
              <span>{formatCurrency(permitCost)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg border-t pt-2">
            <span className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Total Estimate
            </span>
            <span className="text-primary">{formatCurrency(costs.total)}</span>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded flex gap-2 text-xs text-yellow-700 dark:text-yellow-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <p>
            This is an estimate only. Actual costs may vary based on local market conditions,
            contractor availability, and project specifics. Get professional quotes before
            starting construction.
          </p>
        </div>
      </div>
    </div>
  );
}
