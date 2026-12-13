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

function lookColours(code: string) {
  return parts.map(({ colours }, i) => colours[Number(code[i])]);
}

export function describeLook(code: string) {
  return lookColours(code).map((colour, i) => colour + " " + parts[i].label.toLowerCase()).join(", ");
}

export function summarizeLook(code: string) {
  const [jacket, tie, square, shirt] = lookColours(code);
  return `${jacket} · ${tie} tie · ${square} square · ${shirt} shirt`;
}

export function labelForLook(code: string) {
  return presets.find(preset => preset.code === code)?.name ?? lookColours(code).slice(0, 2).join(" · ");
}

export function compareBaseline(active: string) {
  return active === presets[0].code ? presets[1].code : presets[0].code;
}

export function swapLooks(reference: string, active: string) {
  return { reference: active, active: reference };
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
