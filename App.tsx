import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, Horse, Player, DiceState, CommentaryMessage, HORSE_CONFIG, INITIAL_PLAYERS } from './types';
import { RaceTrack } from './components/RaceTrack';
import { Dice } from './components/Dice';
import { Commentary } from './components/Commentary';
import { generateRaceCommentary } from './services/geminiService';
import { Coins, RotateCw, Trophy, User } from 'lucide-react';

// Utility for delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const App: React.FC = () => {
  // Game State
  const [gameState, setGameState] = useState<GameState>(GameState.SETUP);
  const [horses, setHorses] = useState<Horse[]>([]);
  const [players, setPlayers] = useState<Player[]>(INITIAL_PLAYERS);
  const [activePlayerIndex, setActivePlayerIndex] = useState<number>(0);
  const [dice, setDice] = useState<DiceState>({ die1: 1, die2: 1, rolling: false });
  const [commentary, setCommentary] = useState<CommentaryMessage[]>([]);
  const [winner, setWinner] = useState<Horse | null>(null);

  // References for async operations to prevent stale closures/loops
  const processingTurn = useRef(false);

  // Initialize Horses
  useEffect(() => {
    const initialHorses: Horse[] = Object.entries(HORSE_CONFIG).map(([numStr, config]) => ({
      number: parseInt(numStr),
      name: config.name,
      position: 0,
      maxSteps: config.steps,
      color: config.color,
      odds: config.odds
    }));
    setHorses(initialHorses);
    addCommentary("Welcome to the Royal Dice Derby. Place your wagers, gentlemen!", 'intro');
  }, []);

  const addCommentary = useCallback((text: string, type: CommentaryMessage['type']) => {
    setCommentary(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      text,
      timestamp: Date.now(),
      type
    }]);
  }, []);

  // --- Betting Logic ---
  const handleBet = (horseNumber: number) => {
    // Only user (index 0) bets manually
    setPlayers(prev => {
      const newPlayers = [...prev];
      newPlayers[0] = { ...newPlayers[0], selectedHorse: horseNumber };
      
      // Auto-assign random bets for CPUs
      for (let i = 1; i < newPlayers.length; i++) {
        const randomHorse = Math.floor(Math.random() * 11) + 2; // 2-12
        newPlayers[i] = { ...newPlayers[i], selectedHorse: randomHorse };
      }
      return newPlayers;
    });
  };

  const startGame = async () => {
    if (players[0].selectedHorse === null) return;
    
    setGameState(GameState.RACING);
    
    // Initial commentary
    const introText = await generateRaceCommentary('start', null, horses[0], null);
    addCommentary(introText, 'intro');
    
    setActivePlayerIndex(0);
  };

  // --- Race Logic ---

  const getLeadingHorse = useCallback(() => {
    return [...horses].sort((a, b) => 
      (b.position / b.maxSteps) - (a.position / a.maxSteps)
    )[0];
  }, [horses]);

  const executeTurn = useCallback(async (playerIndex: number) => {
    if (processingTurn.current || gameState !== GameState.RACING) return;
    processingTurn.current = true;

    const currentPlayer = players[playerIndex];

    // Start rolling animation
    setDice(prev => ({ ...prev, rolling: true }));
    
    // Audio effect could go here
    
    await delay(600); // Roll duration

    // Calculate Roll
    const die1 = Math.floor(Math.random() * 6) + 1;
    const die2 = Math.floor(Math.random() * 6) + 1;
    const total = die1 + die2;

    setDice({ die1, die2, rolling: false });

    // Update Player's last roll
    setPlayers(prev => {
        const copy = [...prev];
        copy[playerIndex].lastRoll = total;
        return copy;
    });

    await delay(500); // Read the dice pause

    // Move Horse
    let raceWon = false;
    let winningHorse: Horse | null = null;
    let movedHorse: Horse | null = null;

    setHorses(prevHorses => {
      const newHorses = prevHorses.map(h => {
        if (h.number === total) {
          const newPos = h.position + 1;
          movedHorse = { ...h, position: newPos }; // Capture state for commentary
          if (newPos >= h.maxSteps) {
            raceWon = true;
            winningHorse = { ...h, position: newPos };
          }
          return { ...h, position: newPos };
        }
        return h;
      });
      return newHorses;
    });

    // Generate Commentary occasionally
    // We don't want to spam the API, so maybe 30% chance on normal moves, or 100% if human or specific events
    const shouldComment = Math.random() < 0.3 || raceWon || currentPlayer.isHuman;
    
    if (movedHorse && shouldComment) {
        // We use a functional update or ref to get latest horses if needed, but for 'leader' we need updated state.
        // Since state update is async, we estimate leader or pass current horses. 
        // For simplicity, we pass the 'movedHorse' as the active one.
        const leader = getLeadingHorse();
        const comment = await generateRaceCommentary(
            raceWon ? 'win' : 'move', 
            movedHorse, 
            leader || movedHorse, 
            currentPlayer
        );
        addCommentary(comment, raceWon ? 'win' : 'move');
    }

    if (raceWon && winningHorse) {
      setWinner(winningHorse);
      setGameState(GameState.FINISHED);
      
      // Update chips
      setPlayers(prev => prev.map(p => {
        if (p.selectedHorse === (winningHorse as Horse).number) {
            // Simple payout logic based on odds string is hard to parse dynamically perfectly without mapping
            // Simulating a 5x payout for simplicity or parsing logic
            return { ...p, chips: p.chips + 50 };
        } else {
            return { ...p, chips: p.chips - 10 };
        }
      }));

    } else {
      // Next turn
      setActivePlayerIndex(prev => (prev + 1) % players.length);
    }
    
    processingTurn.current = false;

  }, [gameState, players, addCommentary, getLeadingHorse]);


  // --- Game Loop Effect ---
  // Watches for turn changes. If CPU, trigger turn automatically.
  useEffect(() => {
    if (gameState === GameState.RACING) {
      const currentPlayer = players[activePlayerIndex];
      if (!currentPlayer.isHuman && !processingTurn.current) {
        const timer = setTimeout(() => {
          executeTurn(activePlayerIndex);
        }, 1500); // Delay between CPU turns for pacing
        return () => clearTimeout(timer);
      }
    }
  }, [activePlayerIndex, gameState, players, executeTurn]);


  // --- Render Helpers ---

  const renderSetup = () => (
    <div className="flex flex-col items-center justify-center min-h-[50vh] animate-fade-in">
        <h2 className="text-3xl font-display text-gold mb-8 text-center">Place Your Wagers</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl px-4">
            {horses.map(h => (
                <button
                    key={h.number}
                    onClick={() => handleBet(h.number)}
                    className={`
                        relative group overflow-hidden p-4 rounded-lg border-2 transition-all
                        ${players[0].selectedHorse === h.number 
                            ? 'bg-gold text-felt-dark border-white scale-105 shadow-[0_0_15px_rgba(212,175,55,0.6)]' 
                            : 'bg-felt-dark text-paper border-wood-light hover:border-gold hover:bg-green-900'}
                    `}
                >
                    <div className="flex justify-between items-center mb-2">
                        <span className="font-display text-2xl">{h.number}</span>
                        <span className="text-xs bg-black/30 px-2 py-1 rounded">{h.odds}</span>
                    </div>
                    <div className="font-serif text-sm truncate">{h.name}</div>
                    <div className="text-[10px] opacity-70 mt-1">{h.maxSteps} Steps</div>
                </button>
            ))}
        </div>
        
        {players[0].selectedHorse && (
            <button 
                onClick={startGame}
                className="mt-12 bg-gold hover:bg-yellow-300 text-felt-dark font-display text-xl px-12 py-4 rounded-full shadow-lg border-4 border-double border-felt-dark transition-transform hover:scale-105 active:scale-95"
            >
                Start The Race
            </button>
        )}
    </div>
  );

  const renderGameInfo = () => (
     <div className="flex flex-col md:flex-row gap-6 items-start w-full max-w-7xl mx-auto px-4">
        {/* Left: Players List */}
        <div className="w-full md:w-64 bg-felt-dark/50 p-4 rounded-lg border border-wood-light/30">
            <h3 className="text-gold font-classic mb-4 border-b border-white/10 pb-2">Gentlemen</h3>
            <div className="space-y-3">
                {players.map((p, idx) => (
                    <div key={p.id} className={`flex items-center gap-3 p-2 rounded transition-colors ${idx === activePlayerIndex ? 'bg-white/10 ring-1 ring-gold' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${p.isHuman ? 'bg-blue-600' : 'bg-gray-600'}`}>
                           <User size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-bold truncate text-paper">{p.name}</div>
                            <div className="text-xs text-gold/80 flex items-center gap-1">
                                <Coins size={10} /> {p.chips} 
                                {p.selectedHorse && <span className="ml-2 text-white/50">Backs #{p.selectedHorse}</span>}
                            </div>
                        </div>
                        {p.lastRoll && idx === activePlayerIndex && (
                             <div className="text-xl font-display text-gold animate-bounce-short">{p.lastRoll}</div>
                        )}
                    </div>
                ))}
            </div>
        </div>

        {/* Center: Track */}
        <div className="flex-1 w-full overflow-hidden">
             <RaceTrack horses={horses} />
             
             {/* Controls Area */}
             <div className="mt-8 flex flex-col items-center justify-center min-h-[160px]">
                {gameState === GameState.RACING && (
                    <>
                        <div className="flex gap-8 mb-6">
                            <Dice value={dice.die1} rolling={dice.rolling} />
                            <Dice value={dice.die2} rolling={dice.rolling} />
                        </div>
                        
                        {players[activePlayerIndex].isHuman ? (
                             <button
                                onClick={() => executeTurn(activePlayerIndex)}
                                disabled={dice.rolling || processingTurn.current}
                                className="bg-wood-light hover:bg-wood-dark text-paper font-display px-8 py-3 rounded border-2 border-gold shadow-lg transition-all active:translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                             >
                                <RotateCw size={20} /> Roll Dice
                             </button>
                        ) : (
                            <div className="text-gold font-serif italic animate-pulse">
                                {players[activePlayerIndex].name} is rolling...
                            </div>
                        )}
                    </>
                )}
                
                {gameState === GameState.FINISHED && winner && (
                    <div className="text-center animate-fade-in">
                        <Trophy className="w-16 h-16 text-gold mx-auto mb-4" />
                        <h2 className="text-3xl font-display text-gold mb-2">{winner.name} Wins!</h2>
                        <button 
                            onClick={() => {
                                setGameState(GameState.SETUP);
                                setHorses(prev => prev.map(h => ({...h, position: 0})));
                                setPlayers(prev => prev.map(p => ({...p, selectedHorse: null, lastRoll: null})));
                                setWinner(null);
                                setCommentary([]);
                                addCommentary("A new race is about to begin!", 'intro');
                            }}
                            className="bg-gold text-black font-bold px-6 py-2 rounded hover:bg-white transition-colors"
                        >
                            Play Again
                        </button>
                    </div>
                )}
             </div>
        </div>

        {/* Right: Commentary */}
        <div className="w-full md:w-auto flex-shrink-0">
            <Commentary messages={commentary} />
        </div>
     </div>
  );

  return (
    <div className="min-h-screen bg-felt-green font-sans selection:bg-gold selection:text-black pb-10">
      {/* Navbar / Header */}
      <header className="bg-wood-dark border-b-4 border-gold shadow-lg py-4 px-6 mb-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
            <h1 className="text-2xl md:text-4xl font-display text-gold tracking-wider drop-shadow-md">Royal Dice Derby</h1>
            <div className="text-paper/60 text-xs md:text-sm font-serif hidden md:block">
                Est. 1924 • The Gentlemen's Club
            </div>
        </div>
      </header>

      <main>
        {gameState === GameState.SETUP ? renderSetup() : renderGameInfo()}
      </main>
    </div>
  );
};

export default App;
