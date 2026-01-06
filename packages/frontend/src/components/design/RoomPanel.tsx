import { Button } from '@/components/ui/Button';
import { Bath, Bed, Briefcase, Car, Plus, Sofa, Square, UtensilsCrossed } from 'lucide-react';

interface Room {
  id: string;
  name: string;
  type: string;
  area: number;
}

interface RoomPanelProps {
  rooms: Room[];
  selectedRoom: string | null;
  onSelectRoom: (id: string | null) => void;
  onAddRoom: () => void;
}

const roomTypes = [
  { type: 'LIVING_ROOM', label: 'Living Room', icon: Sofa },
  { type: 'BEDROOM', label: 'Bedroom', icon: Bed },
  { type: 'BATHROOM', label: 'Bathroom', icon: Bath },
  { type: 'KITCHEN', label: 'Kitchen', icon: UtensilsCrossed },
  { type: 'OFFICE', label: 'Office', icon: Briefcase },
  { type: 'GARAGE', label: 'Garage', icon: Car },
  { type: 'OTHER', label: 'Other', icon: Square },
];

export function RoomPanel({ rooms, selectedRoom, onSelectRoom, onAddRoom }: RoomPanelProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="font-semibold">Rooms</h3>
        <p className="text-xs text-muted-foreground mt-1">
          Click to select or drag to canvas
        </p>
      </div>

      <div className="p-4 border-b">
        <Button onClick={onAddRoom} className="w-full gap-2">
          <Plus className="h-4 w-4" />
          Add Room
        </Button>
      </div>

      <div className="p-2 border-b">
        <p className="px-2 text-xs font-medium text-muted-foreground uppercase">
          Quick Add
        </p>
        <div className="mt-2 grid grid-cols-2 gap-1">
          {roomTypes.map((room) => (
            <button
              key={room.type}
              className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted transition-colors"
              onClick={onAddRoom}
            >
              <room.icon className="h-4 w-4" />
              <span className="truncate text-xs">{room.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        <p className="px-2 text-xs font-medium text-muted-foreground uppercase mb-2">
          Room List ({rooms.length})
        </p>
        
        {rooms.length === 0 ? (
          <p className="px-2 text-sm text-muted-foreground">
            No rooms yet. Draw on the canvas or click "Add Room".
          </p>
        ) : (
          <div className="space-y-1">
            {rooms.map((room) => {
              const roomType = roomTypes.find(t => t.type === room.type) || roomTypes[6];
              return (
                <button
                  key={room.id}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                    selectedRoom === room.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  }`}
                  onClick={() => onSelectRoom(room.id)}
                >
                  <roomType.icon className="h-4 w-4 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{room.name}</p>
                    <p className={`text-xs ${
                      selectedRoom === room.id
                        ? 'text-primary-foreground/70'
                        : 'text-muted-foreground'
                    }`}>
                      {room.area.toFixed(1)} m²
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
