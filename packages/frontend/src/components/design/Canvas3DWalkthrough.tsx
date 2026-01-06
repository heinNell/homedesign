import { Button } from '@/components/ui/Button';
import
    {
        Environment,
        Html,
        PerspectiveCamera,
        PointerLockControls,
        Sky
    } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import
    {
        Camera,
        Eye,
        Maximize,
        Pause
    } from 'lucide-react';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface Room {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  wallHeight?: number;
  floorMaterial?: string;
  wallColor?: string;
  ceilingColor?: string;
}

interface WalkthroughProps {
  rooms: Room[];
  furniture?: any[];
  onScreenshot?: (dataUrl: string) => void;
  onExitWalkthrough?: () => void;
}

// Material textures for realistic rendering
const FLOOR_MATERIALS: Record<string, { color: string; roughness: number }> = {
  hardwood: { color: '#8B4513', roughness: 0.4 },
  tile: { color: '#E8E8E8', roughness: 0.2 },
  carpet: { color: '#696969', roughness: 0.9 },
  marble: { color: '#F5F5F5', roughness: 0.1 },
  concrete: { color: '#808080', roughness: 0.7 },
  laminate: { color: '#D2691E', roughness: 0.3 },
};

// First-person controller component
function FirstPersonController({ 
  enabled, 
  position,
  onPositionChange 
}: { 
  enabled: boolean; 
  position: THREE.Vector3;
  onPositionChange?: (pos: THREE.Vector3) => void;
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const moveForward = useRef(false);
  const moveBackward = useRef(false);
  const moveLeft = useRef(false);
  const moveRight = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
          moveForward.current = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          moveBackward.current = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          moveLeft.current = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          moveRight.current = true;
          break;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW':
        case 'ArrowUp':
          moveForward.current = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          moveBackward.current = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          moveLeft.current = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          moveRight.current = false;
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [enabled]);

  useFrame((_, delta) => {
    if (!enabled || !controlsRef.current?.isLocked) return;

    const speed = 5.0;
    velocity.current.x -= velocity.current.x * 10.0 * delta;
    velocity.current.z -= velocity.current.z * 10.0 * delta;

    direction.current.z = Number(moveForward.current) - Number(moveBackward.current);
    direction.current.x = Number(moveRight.current) - Number(moveLeft.current);
    direction.current.normalize();

    if (moveForward.current || moveBackward.current) {
      velocity.current.z -= direction.current.z * speed * delta;
    }
    if (moveLeft.current || moveRight.current) {
      velocity.current.x -= direction.current.x * speed * delta;
    }

    controlsRef.current.moveRight(-velocity.current.x);
    controlsRef.current.moveForward(-velocity.current.z);

    // Keep camera at walking height
    camera.position.y = 1.6;
    
    onPositionChange?.(camera.position.clone());
  });

  useEffect(() => {
    camera.position.copy(position);
  }, [camera, position]);

  return enabled ? (
    <PointerLockControls ref={controlsRef} args={[camera, gl.domElement]} />
  ) : null;
}

// Room mesh component
function Room3D({ room, scale = 0.01 }: { room: Room; scale?: number }) {
  const x = room.x * scale;
  const z = room.y * scale;
  const width = room.width * scale;
  const depth = room.height * scale;
  const wallHeight = (room.wallHeight || 270) * scale;
  const wallThickness = 0.1;

  const floorMat = FLOOR_MATERIALS[room.floorMaterial || 'hardwood'];
  const wallColor = room.wallColor || '#FAFAFA';
  const ceilingColor = room.ceilingColor || '#FFFFFF';

  return (
    <group position={[x + width / 2, 0, z + depth / 2]}>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial 
          color={floorMat.color} 
          roughness={floorMat.roughness}
          metalness={0.1}
        />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, wallHeight, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={ceilingColor} />
      </mesh>

      {/* Walls */}
      {/* Back wall */}
      <mesh position={[0, wallHeight / 2, -depth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width, wallHeight, wallThickness]} />
        <meshStandardMaterial color={wallColor} side={THREE.DoubleSide} />
      </mesh>

      {/* Front wall */}
      <mesh position={[0, wallHeight / 2, depth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width, wallHeight, wallThickness]} />
        <meshStandardMaterial color={wallColor} side={THREE.DoubleSide} />
      </mesh>

      {/* Left wall */}
      <mesh position={[-width / 2, wallHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallThickness, wallHeight, depth]} />
        <meshStandardMaterial color={wallColor} side={THREE.DoubleSide} />
      </mesh>

      {/* Right wall */}
      <mesh position={[width / 2, wallHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[wallThickness, wallHeight, depth]} />
        <meshStandardMaterial color={wallColor} side={THREE.DoubleSide} />
      </mesh>

      {/* Room label */}
      <Html position={[0, 0.1, 0]} center>
        <div className="bg-black/60 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
          {room.name}
        </div>
      </Html>
    </group>
  );
}

// Furniture item component
function FurnitureItem({ item, scale = 0.01 }: { item: any; scale?: number }) {
  const x = item.x * scale;
  const z = item.y * scale;
  const width = item.width * scale;
  const height = item.height * scale;
  const depth = item.depth * scale;

  return (
    <mesh 
      position={[x + width / 2, height / 2, z + depth / 2]}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={item.color || '#8B4513'} />
    </mesh>
  );
}

// Minimap component
function Minimap({ 
  rooms, 
  playerPosition, 
  scale = 0.01 
}: { 
  rooms: Room[]; 
  playerPosition: THREE.Vector3;
  scale?: number;
}) {
  const minimapScale = 2;
  
  return (
    <div className="absolute bottom-4 right-4 w-48 h-48 bg-white/90 rounded-lg shadow-lg p-2 border">
      <div className="text-xs font-medium text-center mb-1">Floor Plan</div>
      <svg viewBox="-1 -1 12 12" className="w-full h-full">
        {/* Grid */}
        <defs>
          <pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse">
            <path d="M 1 0 L 0 0 0 1" fill="none" stroke="#e5e7eb" strokeWidth="0.02" />
          </pattern>
        </defs>
        <rect x="-1" y="-1" width="12" height="12" fill="url(#grid)" />
        
        {/* Rooms */}
        {rooms.map((room) => (
          <rect
            key={room.id}
            x={room.x * scale * minimapScale}
            y={room.y * scale * minimapScale}
            width={room.width * scale * minimapScale}
            height={room.height * scale * minimapScale}
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth="0.05"
          />
        ))}
        
        {/* Player position */}
        <circle
          cx={playerPosition.x * minimapScale}
          cy={playerPosition.z * minimapScale}
          r="0.15"
          fill="#3b82f6"
        />
      </svg>
    </div>
  );
}

// Main walkthrough scene
function WalkthroughScene({ 
  rooms, 
  furniture = [],
  walkthroughMode,
  onPositionChange
}: { 
  rooms: Room[];
  furniture: any[];
  walkthroughMode: boolean;
  onPositionChange: (pos: THREE.Vector3) => void;
}) {
  const initialPosition = new THREE.Vector3(2, 1.6, 2);

  return (
    <>
      <PerspectiveCamera makeDefault position={[5, 8, 10]} fov={75} />
      
      <FirstPersonController 
        enabled={walkthroughMode} 
        position={initialPosition}
        onPositionChange={onPositionChange}
      />

      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <pointLight position={[0, 2.5, 0]} intensity={0.5} />

      {/* Sky */}
      <Sky sunPosition={[100, 20, 100]} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#90EE90" />
      </mesh>

      {/* Rooms */}
      {rooms.map((room) => (
        <Room3D key={room.id} room={room} />
      ))}

      {/* Furniture */}
      {furniture.map((item, index) => (
        <FurnitureItem key={item.id || index} item={item} />
      ))}

      <Environment preset="apartment" background={false} />
    </>
  );
}

export function Canvas3DWalkthrough({ 
  rooms, 
  furniture = [],
  onScreenshot,
  onExitWalkthrough
}: WalkthroughProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [walkthroughMode, setWalkthroughMode] = useState(false);
  const [playerPosition, setPlayerPosition] = useState(new THREE.Vector3(2, 1.6, 2));
  const [, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleScreenshot = useCallback(() => {
    if (canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL('image/png');
      onScreenshot?.(dataUrl);
    }
  }, [onScreenshot]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const enterWalkthrough = useCallback(() => {
    setWalkthroughMode(true);
  }, []);

  const exitWalkthrough = useCallback(() => {
    setWalkthroughMode(false);
    onExitWalkthrough?.();
  }, [onExitWalkthrough]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && walkthroughMode) {
        exitWalkthrough();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [walkthroughMode, exitWalkthrough]);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {/* Controls overlay */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        {!walkthroughMode ? (
          <Button onClick={enterWalkthrough} size="sm">
            <Eye className="mr-2 h-4 w-4" />
            Enter Walkthrough
          </Button>
        ) : (
          <Button onClick={exitWalkthrough} size="sm" variant="destructive">
            <Pause className="mr-2 h-4 w-4" />
            Exit Walkthrough
          </Button>
        )}
        <Button onClick={handleScreenshot} size="sm" variant="outline">
          <Camera className="h-4 w-4" />
        </Button>
        <Button onClick={toggleFullscreen} size="sm" variant="outline">
          <Maximize className="h-4 w-4" />
        </Button>
      </div>

      {/* Instructions */}
      {walkthroughMode && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-black/70 text-white px-4 py-2 rounded-lg text-sm">
          <p>Click to look around • WASD to move • ESC to exit</p>
        </div>
      )}

      {/* 3D Canvas */}
      <Canvas
        ref={canvasRef}
        shadows
        gl={{ preserveDrawingBuffer: true }}
        camera={{ position: [5, 8, 10], fov: 60 }}
      >
        <Suspense fallback={null}>
          <WalkthroughScene 
            rooms={rooms}
            furniture={furniture}
            walkthroughMode={walkthroughMode}
            onPositionChange={setPlayerPosition}
          />
        </Suspense>
      </Canvas>

      {/* Minimap */}
      {walkthroughMode && (
        <Minimap rooms={rooms} playerPosition={playerPosition} />
      )}
    </div>
  );
}
