/** Education and awards: shown on the home page and on /resume. */
export type Entry = { title: string; detail: string; when: string };

export const education: Entry[] = [
  { title: "MCA", detail: "Bharathiar University · CGPA 7.0", when: "2020 – 2022" },
  { title: "BCA", detail: "NPR Arts and Science College · CGPA 6.8", when: "2017 – 2020" },
];

export const awards: Entry[] = [
  { title: "World Record Achiever", detail: "IoT Hackathon", when: "2019" },
  { title: "Geek Math", detail: "Web designing", when: "2019" },
  { title: "CICRT", detail: "Collection Intelligence and Computing Revolution Technologies", when: "2020" },
];
