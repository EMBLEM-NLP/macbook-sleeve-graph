"use strict";

// This hand-curated public dataset contains summaries and public revision labels.
const release = {
  snapshot: "2026-12-21T23:32:42Z",
  milestones: [
    {
      id: "air-patterns", model: "air", title: "Air cut patterns",
      kind: "Cricut source", revision: "v1.4.0", status: "baseline",
      description: "The six Air source mats feed the Air and Combined paper-proof projects. The Air cut paths also inform the installed layer plans."
    },
    {
      id: "air-layers", model: "air", title: "Air installed layers",
      kind: "Geometry", revision: "Rev X", status: "active",
      time: "2026-12-18T10:54:42Z", event: "Last committed",
      description: "The installed geometry supplies the Air corrugated assembly and, through the side-access geometry, the Air side-access drawing."
    },
    {
      id: "air-blender", model: "air", title: "Air Blender assembly",
      kind: "3D assembly", revision: "Rev X", status: "active",
      time: "2026-12-18T18:10:17Z", event: "Last committed",
      description: "The corrugated assembly was rebuilt from the Air installed layer plans for 3D review."
    },
    {
      id: "air-sheet", model: "air", title: "Air side access",
      kind: "Engineering drawing", revision: "Sheet 16 · Review 01", status: "active",
      time: "2026-12-21T00:27:26Z", event: "Last committed",
      description: "Sheet 16 records Air side access from the reviewed geometry. Measured connector clearance remains open."
    },
    {
      id: "pro-patterns", model: "pro", title: "Pro cut patterns",
      kind: "Cricut source", revision: "v1.4.0", status: "baseline",
      description: "The six Pro source mats feed the Pro and Combined paper-proof projects. Their cut paths also inform the installed layer plans."
    },
    {
      id: "pro-layers", model: "pro", title: "Pro installed layers",
      kind: "Geometry", revision: "Rev X", status: "active",
      time: "2026-12-18T10:54:42Z", event: "Last committed",
      description: "The installed geometry supplies the Pro corrugated assembly and, through the side-access geometry, the Pro side-access drawing."
    },
    {
      id: "pro-blender", model: "pro", title: "Pro Blender assembly",
      kind: "3D assembly", revision: "Rev X", status: "active",
      time: "2026-12-18T18:10:17Z", event: "Last committed",
      description: "The corrugated assembly was rebuilt from the Pro installed layer plans for 3D review."
    },
    {
      id: "pro-sheet", model: "pro", title: "Pro side access",
      kind: "Engineering drawing", revision: "Sheet 17 · Review 01", status: "active",
      time: "2026-12-21T00:27:28Z", event: "Last committed",
      description: "Sheet 17 supplies the Pro left-wall geometry used by the regenerated MagSafe paper proof."
    },
    {
      id: "pro-proof", model: "pro", title: "MagSafe 1:1 proof",
      kind: "Paper-fit proof", revision: "From Sheet 17", status: "active",
      time: "2026-12-21T23:29:26Z", event: "Generated",
      description: "Regenerated from the Pro Sheet 17 geometry as matching actual-size PDF and SVG proofs. Physical connector clearance still needs a fit check."
    },
    {
      id: "pro-trial", model: "pro", title: "Earlier MagSafe trial",
      kind: "Paper-fit proof", revision: "Earlier opening", status: "stale",
      time: "2026-12-17T13:06:36.481Z", event: "Old drawing modified",
      description: "The earlier opening differs from Sheet 17. The archived drawing, preview, notes and package remain marked stale. Follow the replacement to the regenerated 1:1 proof."
    },
    {
      id: "air-native", model: "air", title: "Air paper proof",
      kind: "Cricut Design Space", revision: "v1.4.0 · 6 mats", status: "baseline",
      time: "2026-12-21", event: "Observed",
      description: "The Air native project passed Prepare at the paper-proof stage. Physical fit is a separate check."
    },
    {
      id: "pro-native", model: "pro", title: "Pro paper proof",
      kind: "Cricut Design Space", revision: "v1.4.0 · 6 mats", status: "baseline",
      time: "2026-12-21", event: "Observed",
      description: "The Pro native project passed Prepare at the paper-proof stage. Physical fit is a separate check."
    },
    {
      id: "combined-native", model: "shared", title: "Combined paper proof",
      kind: "Cricut Design Space", revision: "v1.4.0 · 12 mats", status: "baseline",
      time: "2026-12-21", event: "Observed",
      description: "This native project groups six Air and six Pro source mats. Prepare passed at the paper-proof stage."
    },
    {
      id: "pro-guides", model: "pro", title: "Pro pen guide revision",
      kind: "Cricut source", revision: "v1.5.0", status: "active",
      description: "The dashed guide revision changes Pen marking on two Pro mats while preserving their Basic Cut geometry. The remaining Pro mats carry forward."
    },
    {
      id: "pro-native-draft", model: "pro", title: "Pro paper-proof draft",
      kind: "Cricut Design Space", revision: "v1.5.0", status: "active",
      time: "2026-12-21", event: "Observed",
      description: "The native Pro draft uses the revised guides together with the unchanged source mats."
    },
    {
      id: "combined-native-draft", model: "shared", title: "Combined paper-proof draft",
      kind: "Cricut Design Space", revision: "v1.5.0", status: "open",
      time: "2026-12-21", event: "Observed",
      description: "The Combined draft uses the v1.4.0 Air mats with the v1.5.0 Pro paper-proof sources. Its native Prepare check remains open."
    }
  ],
  relationships: [
    { from: "air-patterns", to: "air-layers", label: "Informs geometry" },
    { from: "air-layers", to: "air-blender", label: "Builds assembly" },
    { from: "air-layers", to: "air-sheet", label: "Via side-access geometry" },
    { from: "pro-patterns", to: "pro-layers", label: "Informs geometry" },
    { from: "pro-layers", to: "pro-blender", label: "Builds assembly" },
    { from: "pro-layers", to: "pro-sheet", label: "Via side-access geometry" },
    { from: "pro-sheet", to: "pro-proof", label: "Supplies proof geometry" },
    { from: "pro-trial", to: "pro-proof", label: "Superseded by", superseded: true },
    { from: "air-patterns", to: "air-native", label: "Supplies mats" },
    { from: "air-patterns", to: "combined-native", label: "Supplies Air mats" },
    { from: "pro-patterns", to: "pro-native", label: "Supplies mats" },
    { from: "pro-patterns", to: "combined-native", label: "Supplies Pro mats" },
    { from: "pro-patterns", to: "pro-guides", label: "Pen revision retains cut paths" },
    { from: "pro-guides", to: "pro-native-draft", label: "Supplies revised guides" },
    { from: "pro-guides", to: "combined-native-draft", label: "Supplies revised guides" },
    { from: "air-patterns", to: "combined-native-draft", label: "Supplies unchanged Air mats" }
  ],
  views: {
    drawings: {
      title: "Drawing dependencies",
      columns: ["Pattern source", "Installed & 3D", "Review drawing", "Paper fit"],
      lanes: [
        {
          model: "air", title: "Air 13 M5", rows: [
            ["air-patterns", "air-layers", "air-sheet", null],
            [null, "air-blender", null, null]
          ]
        },
        {
          model: "pro", title: "Pro 14 M5 Max", rows: [
            ["pro-patterns", "pro-layers", "pro-sheet", "pro-proof"],
            [null, "pro-blender", null, "pro-trial"]
          ]
        }
      ]
    },
    cricut: {
      title: "Paper-proof dependencies",
      columns: ["Source mats", "Native v1.4", "Guide revision", "Native v1.5"],
      lanes: [
        {
          model: "shared", title: "Cricut Design Space", rows: [
            ["air-patterns", "air-native", null, null],
            ["pro-patterns", "pro-native", "pro-guides", "pro-native-draft"],
            [null, "combined-native", null, "combined-native-draft"]
          ]
        }
      ]
    }
  }
};
