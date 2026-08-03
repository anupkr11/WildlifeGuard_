import React from "react";
import ProgramCard from "./ProgramCard";

interface ProgramListProps {
  programs: any[];
}

const ProgramList: React.FC<ProgramListProps> = ({ programs }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      {programs.map((program, index) => (
        <ProgramCard key={program.ID || program.id || index} program={program} />
      ))}
    </div>
  );
};

export default ProgramList;
