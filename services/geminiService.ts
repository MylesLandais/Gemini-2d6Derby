import { GoogleGenAI } from "@google/genai";
import { Horse, Player } from "../types";

// Initialize the API client
// Note: process.env.API_KEY is guaranteed to be available in this environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const COMMENTATOR_SYSTEM_PROMPT = `
You are an enthusiastic, vintage 1920s horse race announcer (think fast-talking, old-timey radio style).
Your job is to provide brief, exciting commentary for a dice-based horse race.
Use slang from the era (e.g., "It's the bee's knees!", "Post haste!", "Tally ho!", "A real barn burner!").
Keep it short (1-2 sentences max).
Do not use emojis.
`;

export const generateRaceCommentary = async (
  event: 'start' | 'move' | 'lead_change' | 'win',
  activeHorse: Horse | null,
  leader: Horse,
  roller: Player | null
): Promise<string> => {
  try {
    const modelId = 'gemini-3-flash-preview'; 
    
    let prompt = "";
    
    if (event === 'start') {
      prompt = "The race has just begun! Introduce the atmosphere. The crowd is going wild.";
    } else if (event === 'move' && activeHorse && roller) {
      prompt = `${roller.name} rolled the dice! Horse #${activeHorse.number} (${activeHorse.name}) surges forward! It is now at step ${activeHorse.position} of ${activeHorse.maxSteps}. The current leader is ${leader.name}. Give a quick reaction.`;
    } else if (event === 'win' && activeHorse) {
      prompt = `UNBELIEVABLE! Horse #${activeHorse.number} (${activeHorse.name}) has crossed the finish line! It's a victory for the ages! Congratulate the winner.`;
    } else {
      prompt = "The tension is building. Describe the scene on the track.";
    }

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction: COMMENTATOR_SYSTEM_PROMPT,
        temperature: 0.8, // Slightly high for creativity
        maxOutputTokens: 60, // Keep it short
      }
    });

    return response.text || "And they're off!";
  } catch (error) {
    console.error("Gemini Commentary Error:", error);
    // Fallback phrases if API fails
    if (event === 'start') return "The flag is down, and they are off!";
    if (event === 'win') return "What a finish! A spectacular victory!";
    return "The horses are rounding the bend!";
  }
};
