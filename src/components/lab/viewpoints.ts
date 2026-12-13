export type Room = "studio" | "clinic";
type XYZ = [number, number, number];
export type View = { name: string; eye: XYZ; target: XYZ; detail: string; photo?: [string,string] };

export const views: Record<Room, View[]> = {
  studio: [
    { name: "Show kitchen", eye: [1, 2.45, 3.05], target: [-2,.94,-1.8],
      detail: "The open counter puts the cook in view from the central island.",
      photo: ["cooking", "Chopped herbs in the Klas kitchen"] },
    { name: "Tasting island", eye: [2.5, 2.5, 4.5], target: [-1.33,.95,.58],
      detail: "A row of stools turns the preparation area into a place to gather.",
      photo: ["studio-wide", "Guests clinking glasses at Klas Studio"] },
    { name: "Dining room", eye: [4.8, 3.3, 4], target: [2.4,.85,.05],
      detail: "The table sits just beyond the island, within sight of the kitchen.",
      photo: ["event-table", "Klas Studio dining chairs and sign"] },
  ],
  clinic: [
    { name: "Cold plunge", eye: [1.2,3,4.4], target: [-2.5,.55,.3],
      detail: "A pair of steps beside the basin connects the pool area to the rest of the suite." },
    { name: "Sauna", eye: [2.2,2.3,3.7], target: [0,1.17,-1.6],
      detail: "A timber-lined sauna stands between the plunge pool and the seating area." },
    { name: "IV lounge", eye: [5.35,3,4], target: [2.7,.77,.44],
      detail: "A slatted screen separates two shaded seats from the rest of the room." },
  ],
};
export const overview: View = {
  name: "Overview", eye: [7,7.55,11.8], target: [0,.8,0], detail: "Orbit the model or pick a close-up to see the layout from another angle.",
};

