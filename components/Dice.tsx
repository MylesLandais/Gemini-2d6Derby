import React from 'react';

interface DiceProps {
  value: number;
  rolling: boolean;
}

const Dot = () => <div className="w-2.5 h-2.5 bg-black rounded-full" />;

const Face = ({ value }: { value: number }) => {
  // Dot positioning based on standard die faces
  const renderDots = () => {
    switch (value) {
      case 1: return <div className="flex justify-center items-center h-full"><Dot /></div>;
      case 2: return <div className="flex justify-between p-1 h-full"><Dot /><div className="self-end"><Dot /></div></div>;
      case 3: return <div className="flex justify-between p-1 h-full"><Dot /><div className="self-center"><Dot /></div><div className="self-end"><Dot /></div></div>;
      case 4: return <div className="flex justify-between p-1 h-full"><div className="flex flex-col justify-between"><Dot /><Dot /></div><div className="flex flex-col justify-between"><Dot /><Dot /></div></div>;
      case 5: return <div className="flex justify-between p-1 h-full"><div className="flex flex-col justify-between"><Dot /><Dot /></div><div className="self-center"><Dot /></div><div className="flex flex-col justify-between"><Dot /><Dot /></div></div>;
      case 6: return <div className="flex justify-between p-1 h-full"><div className="flex flex-col justify-between"><Dot /><Dot /><Dot /></div><div className="flex flex-col justify-between"><Dot /><Dot /><Dot /></div></div>;
      default: return null;
    }
  };

  return (
    <div className="w-16 h-16 bg-paper rounded-lg border-2 border-gray-300 shadow-[2px_2px_0px_rgba(0,0,0,0.2)] flex flex-col relative overflow-hidden">
        {renderDots()}
    </div>
  );
};

export const Dice: React.FC<DiceProps> = ({ value, rolling }) => {
  return (
    <div className={`transition-transform duration-300 ${rolling ? 'animate-shake' : ''}`}>
      <Face value={value} />
    </div>
  );
};
