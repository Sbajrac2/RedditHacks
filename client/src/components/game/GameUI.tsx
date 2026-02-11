import { useGameStore } from '@/lib/baghchal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, RefreshCw, Skull, User, Monitor } from 'lucide-react';

export function GameUI() {
  const { 
    turn, 
    phase, 
    goatsPlaced, 
    goatsCaptured, 
    winner, 
    resetGame,
    gameMode,
    setGameMode,
    playerRole
  } = useGameStore();

  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between z-10">
      
      {/* Header Stats */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="flex flex-col gap-2">
          <Card className="bg-background/80 backdrop-blur-md border-primary/20 p-4 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Goats Placed</p>
                <div className="text-2xl font-display text-primary">{goatsPlaced}/20</div>
              </div>
              <div className="w-px h-8 bg-border" />
              <div className="text-center">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Goats Lost</p>
                <div className="text-2xl font-display text-destructive flex items-center gap-1">
                  {goatsCaptured} <Skull className="w-4 h-4" />
                </div>
              </div>
            </div>
          </Card>
          
          <div className="flex gap-2">
            <Button
              variant={gameMode === 'PVP' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setGameMode('PVP')}
              className="bg-background/80 backdrop-blur-md"
            >
              <User className="w-4 h-4 mr-2" /> 2 Players
            </Button>
            <Button
              variant={gameMode === 'PVE' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setGameMode('PVE')}
              className="bg-background/80 backdrop-blur-md"
            >
              <Monitor className="w-4 h-4 mr-2" /> vs Computer
            </Button>
          </div>
        </div>

        <Card className="bg-background/80 backdrop-blur-md border-primary/20 p-4 shadow-xl">
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-muted-foreground">TURN:</span>
              <span className={`text-lg font-bold ${turn === 'TIGER' ? 'text-orange-600' : 'text-slate-600'}`}>
                {turn}
              </span>
            </div>
            {gameMode === 'PVE' && (
              <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter">
                You are playing as {playerRole}S
              </span>
            )}
          </div>
        </Card>
      </div>

      {/* Game Over Modal */}
      <AnimatePresence>
        {winner && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm pointer-events-auto"
          >
            <Card className="w-full max-w-md p-8 text-center border-accent bg-card shadow-2xl">
              <Trophy className="w-16 h-16 mx-auto text-accent mb-4" />
              <h2 className="text-4xl font-display font-bold text-foreground mb-2">
                {winner} WINS!
              </h2>
              <p className="text-muted-foreground mb-8">
                {winner === 'TIGER' 
                  ? 'The tigers have feasted.' 
                  : 'The herd has trapped the predators.'}
              </p>
              <Button 
                size="lg" 
                onClick={resetGame}
                className="w-full font-bold text-lg bg-primary hover:bg-primary/90"
              >
                Play Again
              </Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Controls */}
      <div className="flex justify-between items-end pointer-events-auto">
        <div className="text-sm text-white/80 bg-black/50 p-2 rounded-lg backdrop-blur-sm">
          <p>Phase: <span className="font-bold text-accent">{phase}</span></p>
          {phase === 'PLACEMENT' && <p className="text-xs opacity-75">Click empty spots to place goats</p>}
          {phase === 'MOVEMENT' && <p className="text-xs opacity-75">Select piece to move</p>}
        </div>

        <Button 
          variant="outline" 
          size="icon" 
          onClick={resetGame}
          className="bg-background/80 backdrop-blur-md hover:bg-destructive/10 hover:text-destructive border-border"
        >
          <RefreshCw className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
