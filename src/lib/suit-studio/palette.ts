const silk = ["Claret", "Black", "Navy", "Champagne", "Dark emerald", "Ivory"] as const;

// The swatch sheet shares one silk row. The dye table has a separate
// 256-pixel curve for each colour of each garment, including both silks.
export const parts = [
  { label: "Jacket", colours: ["Midnight navy", "Onyx black", "Charcoal", "Camel", "Burgundy", "Olive"], row: 0, offset: 0 },
  { label: "Tie", colours: silk, row: 1, offset: 6 },
  { label: "Pocket square", colours: silk, row: 1, offset: 12 },
  { label: "Shirt", colours: ["White", "Pale blue", "Blush"], row: 2, offset: 18 },
] as const;

export const presets = [
  { name: "Signature", code: "0000" },
  { name: "Evening", code: "1150" },
  { name: "Garden", code: "3450" },
  { name: "Autumn", code: "4330" },
] as const;

export function parseLook(value: unknown): string {
  return typeof value === "string" && /^[0-5]{3}[0-2]$/.test(value) ? value : presets[0].code;
}

export function describeLook(code: string) {
  return parts.map(({ label, colours }, i) => colours[Number(code[i])] + " " + label.toLowerCase()).join(", ");
}

export function material(dyes: Uint8ClampedArray, code: string) {
  const stride = 256 * 4;
  const data = new Uint8Array(parts.length * stride);
  parts.forEach(({ offset }, i) => {
    const start = (offset + Number(code[i])) * stride;
    data.set(dyes.subarray(start, start + stride), i * stride);
  });
  return data;
}
