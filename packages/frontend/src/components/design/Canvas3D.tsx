import { Environment, Grid, Html, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';

interface Element {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  fill?: string;
  name?: string;
  roomType?: string;
}

interface Room {
  id: string;
  name: string;
  type: string;
  shape: { x: number; y: number }[];
  area: number;
  height: number;
  wallColor: string;
  floorMaterial: string;
}

interface Canvas3DProps {
  elements: Element[];
  rooms: Room[];
  selectedElement: string | null;
  onSelectElement: (id: string | null) => void;
}

function Room3D({ element, isSelected, onClick }: { element: Element; isSelected: boolean; onClick: () => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const wallHeight = 2.7;
  
  // Convert 2D coordinates to 3D (scale down and center)
  const scale = 0.01;
  const x = element.x * scale;
  const z = element.y * scale;
  const width = element.width * scale;
  const depth = element.height * scale;

  return (
    <group position={[x + width / 2, 0, z + depth / 2]}>
      {/* Floor */}
      <mesh
        ref={meshRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={element.fill || '#e2e8f0'} side={THREE.DoubleSide} />
      </mesh>

      {/* Walls */}
      <mesh position={[0, wallHeight / 2, -depth / 2]}>
        <boxGeometry args={[width, wallHeight, 0.1]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      <mesh position={[0, wallHeight / 2, depth / 2]}>
        <boxGeometry args={[width, wallHeight, 0.1]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      <mesh position={[-width / 2, wallHeight / 2, 0]}>
        <boxGeometry args={[0.1, wallHeight, depth]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      <mesh position={[width / 2, wallHeight / 2, 0]}>
        <boxGeometry args={[0.1, wallHeight, depth]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>

      {/* Selection highlight */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[width + 0.05, depth + 0.05]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.3} />
        </mesh>
      )}

      {/* Label */}
      {element.name && (
        <Html position={[0, 0.1, 0]} center>
          <div className="rounded bg-black/75 px-2 py-1 text-xs text-white whitespace-nowrap">
            {element.name}
          </div>
        </Html>
      )}
    </group>
  );
}

function Scene({ elements, selectedElement, onSelectElement }: Omit<Canvas3DProps, 'rooms'>) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[5, 8, 10]} fov={50} />
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minPolarAngle={0}
        maxPolarAngle={Math.PI / 2}
        target={[2, 0, 2]}
      />

      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-10, 10, -10]} intensity={0.3} />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#f0f0f0" />
      </mesh>

      {/* Grid */}
      <Grid
        args={[50, 50]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#d1d5db"
        sectionSize={2}
        sectionThickness={1}
        sectionColor="#9ca3af"
        fadeDistance={30}
        fadeStrength={1}
        followCamera={false}
        position={[0, 0, 0]}
      />

      {/* Rooms */}
      {elements.map((element) => (
        <Room3D
          key={element.id}
          element={element}
          isSelected={element.id === selectedElement}
          onClick={() => onSelectElement(element.id)}
        />
      ))}

      {/* Environment */}
      <Environment preset="apartment" background={false} />
    </>
  );
}

export function Canvas3D({ elements, selectedElement, onSelectElement }: Canvas3DProps) {
  return (
    <div className="h-full w-full">
      <Canvas shadows>
        <Suspense fallback={null}>
          <Scene
            elements={elements}
            selectedElement={selectedElement}
            onSelectElement={onSelectElement}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
