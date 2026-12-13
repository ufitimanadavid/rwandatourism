export const MEDIA_CATEGORIES = [
  ["hotels", "Hotels"], ["lakes", "Lakes"], ["national-parks", "National Parks"], ["forests", "Forests"],
  ["nature-attractions", "Nature and Attractions"], ["culture", "Culture"], ["tourism-activities", "Tourism Activities"],
];
// Destination category (from the database) -> media category shown on that public page
export const MEDIA_FOR_DEST = { lake: "lakes", "national-park": "national-parks", mountain: "forests" };
export const fmtSize = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
export const fmtDate = (d) => new Date(d).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
// Client-side checks (the server checks again - never trust the browser alone)
export const OK_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm"];
