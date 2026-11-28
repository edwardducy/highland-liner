export const BUS_CLASS_FEATURES = [
  "Comfort room on board",
  "No rest stops",
  "More legroom",
  "USB charging",
  "Wide seat with leg rest",
] as const;

export const BUS_CLASSES = [
  {
    name: "Regular Aircon",
    seatsPerRow: 4,
    includedFeatures: [],
  },
  {
    name: "Deluxe",
    seatsPerRow: 4,
    includedFeatures: ["Comfort room on board", "No rest stops", "More legroom", "USB charging"],
  },
  {
    name: "First Class",
    seatsPerRow: 3,
    includedFeatures: BUS_CLASS_FEATURES,
  },
] as const;

export type BusClass = (typeof BUS_CLASSES)[number];
