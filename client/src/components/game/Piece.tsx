import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { Text } from '@react-three/drei';

interface PieceProps {
  type: 'TIGER' | 'GOAT';
  position: { r: number; c: number };
  isSelected: boolean;
  onClick: () => void;
}

export function Piece({ type, position, isSelected, onClick }: PieceProps) {
  const meshRef = useRef<Mesh>(null);
  
  // Animate position smoothly
  const targetX = position.c - 2;
  const targetZ = position.r - 2;
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      // Lerp position
      meshRef.current.position.x += (targetX - meshRef.current.position.x) * 10 * delta;
      meshRef.current.position.z += (targetZ - meshRef.current.position.z) * 10 * delta;
      
      // Hover animation if selected
      const hoverY = isSelected ? 0.5 + Math.sin(state.clock.elapsedTime * 5) * 0.1 : 0.25;
      meshRef.current.position.y += (hoverY - meshRef.current.position.y) * 10 * delta;
    }
  });

  const color = type === 'TIGER' ? '#ea580c' : '#f3f4f6'; // Orange-600 vs Gray-100
  const emissive = isSelected ? '#ffffff' : '#000000';

  return (
    <group>
      <mesh
        ref={meshRef}
        position={[targetX, 10, targetZ]} // Start high (will drop due to lerp)
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        castShadow
        receiveShadow
      >
        {type === 'TIGER' ? (
          // Tiger Geometry (Cone/Pyramid)
          <coneGeometry args={[0.3, 0.8, 4]} />
        ) : (
          // Goat Geometry (Sphere)
          <sphereGeometry args={[0.25, 32, 32]} />
        )}
        <meshStandardMaterial 
          color={color} 
          emissive={emissive}
          emissiveIntensity={0.5}
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>
      
      {/* Shadow Blob */}
      <mesh 
        position={[targetX, 0.01, targetZ]} 
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.3, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.2} />
      </mesh>
    </group>
  );
}
