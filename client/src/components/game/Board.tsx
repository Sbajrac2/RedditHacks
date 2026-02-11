import { useMemo } from 'react';
import { Line, Circle } from '@react-three/drei';
import { useGameStore, Position } from '@/lib/baghchal';
import * as THREE from 'three';

interface BoardProps {
  onTileClick: (pos: Position) => void;
}

export function Board({ onTileClick }: BoardProps) {
  const { validMoves, turn, phase } = useGameStore();

  const gridPoints = useMemo(() => {
    const points: [number, number, number][] = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        points.push([c - 2, 0, r - 2]); // Center at 0,0
      }
    }
    return points;
  }, []);

  const lines = useMemo(() => {
    const l: [THREE.Vector3, THREE.Vector3][] = [];
    // Horizontal & Vertical
    for (let i = 0; i < 5; i++) {
      l.push([new THREE.Vector3(-2, 0, i - 2), new THREE.Vector3(2, 0, i - 2)]); // Horz
      l.push([new THREE.Vector3(i - 2, 0, -2), new THREE.Vector3(i - 2, 0, 2)]); // Vert
    }
    
    // Diagonals (Large X)
    l.push([new THREE.Vector3(-2, 0, -2), new THREE.Vector3(2, 0, 2)]);
    l.push([new THREE.Vector3(-2, 0, 2), new THREE.Vector3(2, 0, -2)]);
    
    // Small Diagonals (Diamond around center)
    // Center is (0,0,0) which is grid(2,2)
    // Diamond logic: Connect (2,1) to (1,2), etc.
    // Based on "even sum" rule:
    // (0,2)-(1,1)-(2,0)
    // (2,0)-(3,1)-(4,2)
    // etc.
    // Let's explicitly draw the standard BaghChal diagonal grid
    // It's a grid of 4 squares, each has an X.
    // Square 1: Top-Left (0,0) to (2,2)
    l.push([new THREE.Vector3(-2, 0, -2), new THREE.Vector3(0, 0, 0)]);
    l.push([new THREE.Vector3(0, 0, -2), new THREE.Vector3(-2, 0, 0)]);
    
    // Top-Right
    l.push([new THREE.Vector3(0, 0, -2), new THREE.Vector3(2, 0, 0)]);
    l.push([new THREE.Vector3(2, 0, -2), new THREE.Vector3(0, 0, 0)]);
    
    // Bottom-Left
    l.push([new THREE.Vector3(-2, 0, 0), new THREE.Vector3(0, 0, 2)]);
    l.push([new THREE.Vector3(0, 0, 0), new THREE.Vector3(-2, 0, 2)]);
    
    // Bottom-Right
    l.push([new THREE.Vector3(0, 0, 0), new THREE.Vector3(2, 0, 2)]);
    l.push([new THREE.Vector3(2, 0, 0), new THREE.Vector3(0, 0, 2)]);

    return l;
  }, []);

  return (
    <group>
      {/* Wooden Base */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[5.5, 0.2, 5.5]} />
        <meshStandardMaterial color="#8B5A2B" roughness={0.8} />
      </mesh>

      {/* Grid Lines */}
      {lines.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color="#D4A017" // Gold
          lineWidth={2}
          transparent
          opacity={0.8}
        />
      ))}

      {/* Intersections (Clickable Tiles) */}
      {gridPoints.map((pos, i) => {
        const r = pos[2] + 2;
        const c = pos[0] + 2;
        const isValidMove = validMoves.some(m => m.r === r && m.c === c);
        const isPlacementTarget = phase === 'PLACEMENT' && turn === 'GOAT' && 
          !isValidMove; // Only if not occupied logic handled in parent, but visuals helper

        return (
          <group key={i} position={[pos[0], 0.02, pos[2]]}>
            <mesh 
              onClick={(e) => {
                e.stopPropagation();
                onTileClick({ r, c });
              }}
              onPointerOver={() => document.body.style.cursor = 'pointer'}
              onPointerOut={() => document.body.style.cursor = 'auto'}
            >
              <circleGeometry args={[0.15, 32]} />
              <meshBasicMaterial 
                color={isValidMove ? "#4ade80" : "#594030"} 
                transparent
                opacity={isValidMove ? 0.8 : 0.3}
              />
            </mesh>
            
            {isValidMove && (
              <mesh position={[0, 0.2, 0]}>
                <ringGeometry args={[0.2, 0.25, 32]} />
                <meshBasicMaterial color="#4ade80" side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
