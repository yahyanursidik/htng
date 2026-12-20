export const recordings = {
  sapa:"Apa kabar hari ini?",
  mulai:"Mari kita mulai perjalanan yang menyenangkan ini.",
  coba:"Jangan takut untuk melakukan kesalahan.",
  selesai:"Setiap tantangan adalah kesempatan untuk belajar dan bertumbuh.",
} as const;
export type Clip=keyof typeof recordings;
