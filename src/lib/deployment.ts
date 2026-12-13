// Read on each server request so the same local build can also be reviewed
// in a private environment. Provider previews are safe by default.
export function isPreview() {
  return process.env.CLICKBOOST_PREVIEW === "1" || process.env.VERCEL_ENV === "preview";
}
