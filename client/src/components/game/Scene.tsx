import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Stars } from '@react-three/drei';
import { Board } from './Board';
import { Piece } from './Piece';
import { useGameStore } from '@/lib/baghchal';
import { Suspense } from 'react';

export function Scene() {
  const { tigers, goats, selectPiece, selectedPieceId, placeGoat, movePiece, phase, turn } = useGameStore();

  const handleTileClick = (pos: { r: number; c: number }) => {
    if (phase === 'PLACEMENT' && turn === 'GOAT') {
      placeGoat(pos);
    } else if (selectedPieceId) {
      movePiece(pos);
    }
  };

  return (
    <Canvas shadows dpr={[1, 2]}>
      <PerspectiveCamera makeDefault position={[0, 6, 6]} fov={50} />
      <OrbitControls 
        minPolarAngle={0} 
        maxPolarAngle={Math.PI / 2.5} 
        minDistance={5}
        maxDistance={15}
        enablePan={false}
      />
      
      <ambientLight intensity={0.4} />
      <spotLight 
        position={[10, 15, 10]} 
        angle={0.3} 
        penumbra={1} 
        intensity={1} 
        castShadow 
      />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ffd700" />

      <Suspense fallback={null}>
        <Environment preset="sunset" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <group rotation={[0, 0, 0]}>
          <Board onTileClick={handleTileClick} />
          
          {tigers.map(tiger => (
            <Piece
              key={tiger.id}
              type="TIGER"
              position={tiger.position}
              isSelected={selectedPieceId === tiger.id}
              onClick={() => selectPiece(tiger.id)}
            />
          ))}
          
          {goats.map(goat => (
            <Piece
              key={goat.id}
              type="GOAT"
              position={goat.position}
              isSelected={selectedPieceId === goat.id}
              onClick={() => selectPiece(goat.id)}
            />
          ))}
        </group>
      </Suspense>
    </Canvas>
  );
}
