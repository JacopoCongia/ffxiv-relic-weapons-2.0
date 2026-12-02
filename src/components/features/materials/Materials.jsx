// Materials component for displaying a list of materials with icons, names, and amounts

import MaterialCard from "./MaterialCard.jsx";
import { remainingMaterial } from "../../../utilities/materials.js";

// `mainHandTotal`: main-hand weapons in the step (shields excluded)
function Materials({ materials, counter, mainHandTotal }) {
  return (
    <>
      {materials.map((material) => {
        const remaining = remainingMaterial(
          material,
          counter.length,
          mainHandTotal,
        );
        return (
          <MaterialCard
            key={material.id}
            name={material.name}
            icon={material.icon}
            amount={remaining}
            // Gil and seals are labelled like the tomestone card
            type={material.currency ? "Currency" : "Material"}
          />
        );
      })}
    </>
  );
}

export default Materials;
