import { Scene } from "@/components/game/Scene";
import { GameUI } from "@/components/game/GameUI";
import { useGames, useCreateGame } from "@/hooks/use-games";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Loader2, PlayCircle, History, Trophy } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false);
  const { data: games, isLoading } = useGames();
  const { mutate: createGame, isPending } = useCreateGame();

  const handleStartGame = () => {
    createGame(undefined, {
      onSuccess: () => setIsPlaying(true)
    });
  };

  if (isPlaying) {
    return (
      <div className="w-full h-screen relative bg-black overflow-hidden">
        <Scene />
        <GameUI />
        
        {/* Back Button Overlay */}
        <div className="absolute top-6 left-6 z-20">
          <Button 
            variant="ghost" 
            className="text-white hover:bg-white/20"
            onClick={() => setIsPlaying(false)}
          >
            ← Leave Game
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')] opacity-10 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-background pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 z-10"
      >
        {/* Hero Section */}
        <div className="space-y-6 flex flex-col justify-center">
          <div>
            <h1 className="text-6xl md:text-8xl font-display font-bold text-primary tracking-tighter drop-shadow-sm">
              Bagh<span className="text-foreground">Chal</span>
            </h1>
            <p className="text-xl text-muted-foreground mt-2 font-medium">
              The Ancient Game of Tigers & Goats
            </p>
          </div>
          
          <p className="text-lg leading-relaxed">
            Experience the classic Nepali strategy game in 3D. 
            Command the tigers to hunt or lead the goats to trap the predators.
          </p>

          <div className="flex gap-4 pt-4">
            <Button 
              size="lg" 
              onClick={handleStartGame}
              disabled={isPending}
              className="text-lg px-8 py-6 rounded-xl shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
            >
              {isPending ? <Loader2 className="animate-spin mr-2" /> : <PlayCircle className="mr-2" />}
              New Game
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 py-6 rounded-xl border-2">
              How to Play
            </Button>
          </div>
        </div>

        {/* History / Recent Games */}
        <Card className="h-[400px] bg-card/50 backdrop-blur-sm border-primary/10 shadow-xl overflow-hidden flex flex-col">
          <div className="p-4 bg-muted/30 border-b flex items-center justify-between">
            <h3 className="font-display font-bold flex items-center gap-2">
              <History className="w-4 h-4 text-primary" /> 
              Recent Matches
            </h3>
            {isLoading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
          </div>
          
          <ScrollArea className="flex-1 p-4">
            {games && games.length > 0 ? (
              <div className="space-y-3">
                {games.map((game) => (
                  <div 
                    key={game.id} 
                    className="p-3 rounded-lg bg-background border border-border hover:border-primary/50 transition-colors group cursor-default"
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-mono text-muted-foreground">
                        {new Date(game.createdAt!).toLocaleDateString()}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                        game.status === 'completed' 
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                          : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                        {game.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {game.winner ? (
                        <>
                          <Trophy className="w-4 h-4 text-accent" />
                          <span className="font-bold text-foreground">{game.winner} Won</span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">In Progress</span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {game.moves} moves played
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                <History className="w-12 h-12 mb-2" />
                <p>No games played yet</p>
              </div>
            )}
          </ScrollArea>
        </Card>
      </motion.div>
    </div>
  );
}
