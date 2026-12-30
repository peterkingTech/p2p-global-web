// The 11 P2P Global films (English web versions, 720p). Titles are the
// official titles; descriptions live in the message catalogues under
// Films.items.<id>. The English narration text is part of the picture, so
// no separate caption track is needed.
//
// Videos load from NEXT_PUBLIC_FILMS_BASE_URL when set (e.g. a storage
// bucket), otherwise from /media/films on this site. Thumbnails are always
// served from this site.

const base = (process.env.NEXT_PUBLIC_FILMS_BASE_URL || "/media/films").replace(/\/$/, "");

export type FilmId = "01" | "02" | "03" | "04" | "05" | "06" | "07" | "08" | "09" | "10" | "11" | "12" | "13";

export type Film = {
  id: FilmId;
  /** Running time, m:ss. */
  duration: string;
  /** ISO 8601 duration for structured data. */
  isoDuration: string;
};

const film = (id: FilmId, duration: string): Film => {
  const [m, s] = duration.split(":").map(Number);
  return { id, duration, isoDuration: `PT${m}M${s}S` };
};

export const films: Record<FilmId, Film> = {
  "01": film("01", "11:33"),
  "02": film("02", "1:09"),
  "03": film("03", "2:10"),
  "04": film("04", "2:20"),
  "05": film("05", "2:57"),
  "06": film("06", "2:11"),
  "07": film("07", "2:59"),
  "08": film("08", "2:05"),
  "09": film("09", "1:12"),
  "10": film("10", "1:07"),
  "11": film("11", "2:05"),
  // 12 = the complete App Manual (2026-12-19): every part of the app, step by step.
  "12": film("12", "32:08"),
  // 13 = the short How-To guides (2026-12-30): 24 one-task guides; the app's welcome film. The full manual stays one tap away.
  "13": film("13", "13:21"),
};

export const filmSrc = (id: FilmId) => `${base}/${id}.mp4`;
export const filmPoster = (id: FilmId) => `/media/films/thumbs/${id}.jpg`;

/** The library's groups, in order. Film 01 is also the featured film. */
export const filmGroups: { key: "vision" | "together" | "living" | "manual"; ids: FilmId[] }[] = [
  { key: "vision", ids: ["01", "02", "03"] },
  { key: "together", ids: ["04", "05", "08"] },
  { key: "living", ids: ["06", "07", "09", "10", "11"] },
  { key: "manual", ids: ["13", "12"] },
];
