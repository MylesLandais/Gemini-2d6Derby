export enum GameState {
  SETUP = 'SETUP',
  RACING = 'RACING',
  FINISHED = 'FINISHED'
}

export interface Horse {
  number: number;
  name: string;
  position: number;
  maxSteps: number; // Based on probability curve
  color: string;
  odds: string;
}

export interface Player {
  id: string;
  name: string;
  isHuman: boolean;
  chips: number;
  selectedHorse: number | null;
  lastRoll: number | null;
}

export interface DiceState {
  die1: number;
  die2: number;
  rolling: boolean;
}

export interface CommentaryMessage {
  id: string;
  text: string;
  timestamp: number;
  type: 'intro' | 'move' | 'win' | 'idle';
}

// Probability-balanced track lengths
// 7 is most common (6/36), so it needs the longest track.
// 2 and 12 are least common (1/36), shortest track.
export const HORSE_CONFIG: Record<number, {name: string, steps: number, color: string, odds: string}> = {
  2: { name: "Snake Eyes", steps: 3, color: "bg-red-500", odds: "35:1" },
  3: { name: "Tri-Hard", steps: 5, color: "bg-orange-500", odds: "17:1" },
  4: { name: "Four Leaf", steps: 7, color: "bg-yellow-500", odds: "11:1" },
  5: { name: "High Five", steps: 9, color: "bg-lime-500", odds: "8:1" },
  6: { name: "Six Shooter", steps: 11, color: "bg-green-500", odds: "31:5" },
  7: { name: "Lucky Seven", steps: 13, color: "bg-emerald-500", odds: "5:1" },
  8: { name: "Octavia", steps: 11, color: "bg-teal-500", odds: "31:5" },
  9: { name: "Cloud Nine", steps: 9, color: "bg-cyan-500", odds: "8:1" },
  10: { name: "Perfect Ten", steps: 7, color: "bg-blue-500", odds: "11:1" },
  11: { name: "Legs Eleven", steps: 5, color: "bg-indigo-500", odds: "17:1" },
  12: { name: "Midnight", steps: 3, color: "bg-violet-500", odds: "35:1" },
};

export const INITIAL_PLAYERS: Player[] = [
  { id: 'p1', name: 'You (Sir Player)', isHuman: true, chips: 100, selectedHorse: null, lastRoll: null },
  { id: 'cpu1', name: 'Lord Winklebottom', isHuman: false, chips: 100, selectedHorse: null, lastRoll: null },
  { id: 'cpu2', name: 'Col. Mustard', isHuman: false, chips: 100, selectedHorse: null, lastRoll: null },
  { id: 'cpu3', name: 'Lady Whistledown', isHuman: false, chips: 100, selectedHorse: null, lastRoll: null },
];
