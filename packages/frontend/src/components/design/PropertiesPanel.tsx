import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { HexColorPicker } from 'react-colorful';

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

interface PropertiesPanelProps {
  element: Element | undefined;
  onUpdate: (updates: Partial<Element>) => void;
  onDelete: () => void;
}

const roomTypes = [
  { value: 'LIVING_ROOM', label: 'Living Room' },
  { value: 'BEDROOM', label: 'Bedroom' },
  { value: 'BATHROOM', label: 'Bathroom' },
  { value: 'KITCHEN', label: 'Kitchen' },
  { value: 'DINING_ROOM', label: 'Dining Room' },
  { value: 'OFFICE', label: 'Office' },
  { value: 'GARAGE', label: 'Garage' },
  { value: 'LAUNDRY', label: 'Laundry' },
  { value: 'STORAGE', label: 'Storage' },
  { value: 'HALLWAY', label: 'Hallway' },
  { value: 'BALCONY', label: 'Balcony' },
  { value: 'OTHER', label: 'Other' },
];

export function PropertiesPanel({ element, onUpdate, onDelete }: PropertiesPanelProps) {
  const [showColorPicker, setShowColorPicker] = useState(false);

  if (!element) {
    return (
      <div className="p-4">
        <h3 className="font-semibold">Properties</h3>
        <p className="mt-4 text-sm text-muted-foreground">
          Select an element to view and edit its properties.
        </p>
      </div>
    );
  }

  const area = (element.width * element.height) / 10000; // Convert to m² (assuming 1 unit = 1cm)

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="font-semibold">Properties</h3>
        <p className="text-xs text-muted-foreground mt-1">{element.type}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            value={element.name || ''}
            onChange={(e) => onUpdate({ name: e.target.value })}
          />
        </div>

        {/* Room Type */}
        {element.type === 'room' && (
          <div className="space-y-2">
            <Label>Room Type</Label>
            <Select
              value={element.roomType || 'OTHER'}
              onValueChange={(value) => onUpdate({ roomType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roomTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Position */}
        <div className="space-y-2">
          <Label>Position</Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs text-muted-foreground">X</Label>
              <Input
                type="number"
                value={element.x}
                onChange={(e) => onUpdate({ x: parseFloat(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Y</Label>
              <Input
                type="number"
                value={element.y}
                onChange={(e) => onUpdate({ y: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>
        </div>

        {/* Size */}
        <div className="space-y-2">
          <Label>Size</Label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs text-muted-foreground">Width</Label>
              <Input
                type="number"
                value={element.width}
                onChange={(e) => onUpdate({ width: parseFloat(e.target.value) || 100 })}
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Height</Label>
              <Input
                type="number"
                value={element.height}
                onChange={(e) => onUpdate({ height: parseFloat(e.target.value) || 100 })}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Area: {area.toFixed(2)} m²
          </p>
        </div>

        {/* Rotation */}
        <div className="space-y-2">
          <Label htmlFor="rotation">Rotation</Label>
          <div className="flex gap-2">
            <Input
              id="rotation"
              type="number"
              value={element.rotation || 0}
              onChange={(e) => onUpdate({ rotation: parseFloat(e.target.value) || 0 })}
            />
            <span className="flex items-center text-sm text-muted-foreground">°</span>
          </div>
        </div>

        {/* Color */}
        <div className="space-y-2">
          <Label>Fill Color</Label>
          <div className="flex gap-2">
            <button
              className="h-10 w-10 rounded-md border"
              style={{ backgroundColor: element.fill || '#e2e8f0' }}
              onClick={() => setShowColorPicker(!showColorPicker)}
            />
            <Input
              value={element.fill || '#e2e8f0'}
              onChange={(e) => onUpdate({ fill: e.target.value })}
            />
          </div>
          {showColorPicker && (
            <div className="mt-2">
              <HexColorPicker
                color={element.fill || '#e2e8f0'}
                onChange={(color) => onUpdate({ fill: color })}
              />
            </div>
          )}
        </div>
      </div>

      {/* Delete */}
      <div className="p-4 border-t">
        <Button
          variant="destructive"
          className="w-full gap-2"
          onClick={onDelete}
        >
          <Trash2 className="h-4 w-4" />
          Delete Element
        </Button>
      </div>
    </div>
  );
}
