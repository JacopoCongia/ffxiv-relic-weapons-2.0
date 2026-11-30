// MaterialsContainer component for displaying a list of materials with icons, names, and amounts

import MaterialCard from "./MaterialCard.jsx";
import Materials from "./Materials.jsx";
import { countMainHand } from "../../../utilities/ownedWeapons.js";
import { remainingTomestones } from "../../../utilities/materials.js";

function MaterialsContainer({
  counter,
  materials,
  notes,
  tomestoneAmount,
  tomestones,
  items,
}) {
  // Main-hand weapons in the step: shields excluded (every weapon category
  // has exactly one, the PLD shield)
  const mainHandTotal = countMainHand(items);

  // Tomestones still needed for the main-hand weapons not owned yet
  const tomestonesLeft = remainingTomestones(
    mainHandTotal,
    counter.length,
    tomestoneAmount,
  );

  return (
    <div className="mx-auto w-full max-w-4xl p-4">
      {/* The Grid Container */}
      <div
        className={`grid grid-cols-1 gap-3 md:grid-cols-2 ${materials.length > 1 ? "lg:grid-cols-3" : ""}`}
      >
        {/* Tomestone Card only rendered if tomestones are present */}
        {tomestones !== null && (
          <MaterialCard
            name={tomestones.name}
            icon={tomestones.icon}
            amount={tomestonesLeft}
            type="Currency"
          />
        )}

        {/* Material Cards */}
        <Materials
          materials={materials}
          counter={counter}
          mainHandTotal={mainHandTotal}
        />
      </div>

      {notes && (
        <div className="mt-8 rounded-r-md border-l-4 border-red-600 bg-red-900/10 p-4">
          <span className="text-xs font-bold uppercase tracking-widest text-red-500">
            Notes
          </span>
          {/* A list of notes reads as separate points, a string as one */}
          {Array.isArray(notes) ? (
            <ul className="mt-2 list-disc space-y-2 pl-5 text-gray-300">
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-gray-300">{notes}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default MaterialsContainer;
