import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

interface PieceProps {
  type: 'TIGER' | 'GOAT';
  position: { r: number; c: number };
  isSelected: boolean;
  onClick: () => void;
}

export function Piece({ type, position, isSelected, onClick }: PieceProps) {
  const groupRef = useRef<Group>(null);
  
  // Convert grid position (0-4) to 3D coords (-2 to 2)
  const targetX = position.c - 2;
  const targetZ = position.r - 2;

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Smoothly move to target position
      groupRef.current.position.x += (targetX - groupRef.current.position.x) * 10 * delta;
      groupRef.current.position.z += (targetZ - groupRef.current.position.z) * 10 * delta;
      
      // Lift slightly when selected
      const targetY = isSelected ? 0.4 : 0.2;
      groupRef.current.position.y += (targetY - groupRef.current.position.y) * 10 * delta;
    }
  });

  return (
    <Float speed={isSelected ? 4 : 0} rotationIntensity={isSelected ? 0.5 : 0} floatIntensity={isSelected ? 0.5 : 0}>
      <group 
        ref={groupRef} 
        position={[targetX, 0.2, targetZ]} 
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        {type === 'TIGER' ? (
          // Stylized Tiger
          <group>
            {/* Body */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.5, 0.4, 0.7]} />
              <meshStandardMaterial color="#ea580c" />
            </mesh>
            {/* Head */}
            <mesh position={[0, 0.2, 0.3]} castShadow>
              <boxGeometry args={[0.4, 0.35, 0.3]} />
              <meshStandardMaterial color="#ea580c" />
            </mesh>
            {/* Ears */}
            <mesh position={[0.15, 0.4, 0.3]} castShadow>
              <coneGeometry args={[0.08, 0.15, 4]} />
              <meshStandardMaterial color="#c2410c" />
            </mesh>
            <mesh position={[-0.15, 0.4, 0.3]} castShadow>
              <coneGeometry args={[0.08, 0.15, 4]} />
              <meshStandardMaterial color="#c2410c" />
            </mesh>
            {/* Tail */}
            <mesh position={[0, 0.1, -0.4]} rotation={[Math.PI / 4, 0, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.4]} />
              <meshStandardMaterial color="#c2410c" />
            </mesh>
          </group>
        ) : (
          // Stylized Goat
          <group>
            {/* Body */}
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.25, 16, 16]} />
              <meshStandardMaterial color="#f3f4f6" />
            </mesh>
            {/* Head */}
            <mesh position={[0, 0.2, 0.15]} castShadow>
              <sphereGeometry args={[0.15, 12, 12]} />
              <meshStandardMaterial color="#f3f4f6" />
            </mesh>
            {/* Horns */}
            <mesh position={[0.08, 0.35, 0.1]} rotation={[0, 0, 0.3]} castShadow>
              <torusGeometry args={[0.06, 0.02, 8, 16, Math.PI / 2]} />
              <meshStandardMaterial color="#9ca3af" />
            </mesh>
            <mesh position={[-0.08, 0.35, 0.1]} rotation={[0, 0, -0.3]} castShadow>
              <torusGeometry args={[0.06, 0.02, 8, 16, Math.PI / 2]} />
              <meshStandardMaterial color="#9ca3af" />
            </mesh>
          </group>
        )}

        {/* Selection Ring */}
        {isSelected && (
          <mesh position={[0, -0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.45, 0.5, 32]} />
            <meshBasicMaterial color="#3b82f6" transparent opacity={0.8} />
          </mesh>
        )}
      </group>
    </Float>
  );
}
