import React from "react";
import { Link } from "react-router-dom";

const programImages: Record<string, string> = {
  "Project Tiger":
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",

  "African Elephant Protection Initiative":
    "https://images.unsplash.com/photo-1557050543-4d5f4e07ef46",

  "The Panda Conservation Program":
    "https://media.istockphoto.com/id/523761634/photo/cute-panda-bear-climbing-in-tree.jpg?s=612x612&w=0&k=20&c=TxsmORsbuY1LpxQsc6T8fpWJo7lBwncciYhroAr8rXI=",

  "National Endangered Species Act (ESA)":
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",

  "Great Barrier Reef Protection Program":
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",

  "Amazon Rainforest Protection Program":
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
};

const fallbackImg =
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e";

interface ProgramCardProps {
  program: any;
}

const ProgramCard: React.FC<ProgramCardProps> = ({ program }) => {
  return (
    <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition overflow-hidden flex flex-col md:flex-row">

      {/* IMAGE */}
      <div className="md:w-2/5 h-60 md:h-auto">
        <img
          src={programImages[program["Program Name"]] || fallbackImg}
          alt={program["Program Name"] || "Program image"}
          className="w-full h-full object-cover"
        />
      </div>

      {/* CONTENT */}
      <div className="md:w-3/5 p-6 flex flex-col justify-between">

        <div>
          {/* DURATION BADGE */}
          <span className="inline-block mb-3 px-4 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-700">
            {program.Duration || "Ongoing"}
          </span>

          {/* TITLE */}
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {program["Program Name"]}
          </h2>

          {/* DESCRIPTION */}
          <p className="text-gray-600 mb-4 line-clamp-3">
            {program.Description}
          </p>

          {/* INFO */}
          <div className="text-sm text-gray-700 space-y-1">
            <p>
              <strong>Launched:</strong> {program["Year Launched"]}
            </p>
            <p>
              <strong>Target:</strong> {program["Target Species/Ecosystems"]}
            </p>
            <p>
              <strong>Status:</strong> {program["Current Status"]}
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-6">
          <Link
            to={`/programs/${program.ID || program.id}`}
            className="inline-flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            View Details →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProgramCard;
