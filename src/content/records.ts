export type RecordItem = {
  title: string;
  artist: string;
  year: number;
  /** Where to listen. Defaults to an Apple Music search for it. */
  url?: string;
};

/** The records that have been on repeat lately, left to right. Replace them with your own. */
export const records: RecordItem[] = [
  { artist: "Avicii", title: "TIM", year: 2019 },
  { artist: "J. Cole", title: "The Fall-Off", year: 2026 },
  { artist: "NF", title: "HOPE", year: 2023 },
  { artist: "CRO", title: "Melodie", year: 2014 },
  { artist: "Dr. Dre", title: "2001", year: 1999 },
  { artist: "twenty one pilots", title: "Trench", year: 2018 },
  { artist: "twenty one pilots", title: "Clancy", year: 2024 },
  { artist: "twenty one pilots", title: "Breach", year: 2025, url: "https://music.apple.com/us/album/breach/1827507396" },
  { artist: "The Weeknd", title: "Starboy", year: 2016 },
  { artist: "The Weeknd", title: "After Hours", year: 2020 },
  { artist: "The Weeknd", title: "Hurry Up Tomorrow", year: 2025 },
  { artist: "Eminem", title: "The Death of Slim Shady (Coup De Grâce)", year: 2024 },
  { artist: "Daft Punk", title: "Random Access Memories", year: 2013 },
  { artist: "Alina Baraz & Galimatias", title: "Urban Flora", year: 2015 },
];

export const recordHref = (r: RecordItem) => r.url ?? `https://music.apple.com/search?term=${encodeURIComponent(`${r.artist} ${r.title}`)}`;
