// Simple Palette Plugin — Figma logic
// Receives palette data from the UI and creates Color Variables

figma.showUI(__html__, { width: 400, height: 540, title: "Simple Palette" });

figma.ui.onmessage = async (msg) => {
  if (msg.type === "import") {
    const palettes = msg.palettes;

    try {
      // Find or create a Variable Collection named "Simple Palette"
      const collections = figma.variables.getLocalVariableCollections();
      let collection = collections.find((c) => c.name === "Simple Palette");

      if (!collection) {
        collection = figma.variables.createVariableCollection("Simple Palette");
      }

      const modeId = collection.defaultModeId;
      let created = 0;
      let updated = 0;

      for (const palette of palettes) {
        for (const stop of palette.stops) {
          const varName = `${palette.name}/${stop.step}`;

          // Check if variable already exists
          const existing = figma.variables
            .getLocalVariables("COLOR")
            .find((v) => v.name === varName && v.variableCollectionId === collection.id);

          // Parse hex to RGBA
          const rgba = hexToRgba(stop.hex);

          if (existing) {
            existing.setValueForMode(modeId, rgba);
            updated++;
          } else {
            const variable = figma.variables.createVariable(varName, collection, "COLOR");
            variable.setValueForMode(modeId, rgba);
            created++;
          }
        }
      }

      figma.ui.postMessage({
        type: "success",
        created,
        updated,
      });

    } catch (err) {
      figma.ui.postMessage({
        type: "error",
        message: String(err),
      });
    }
  }

  if (msg.type === "close") {
    figma.closePlugin();
  }
};

function hexToRgba(hex) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  return { r, g, b, a: 1 };
}
