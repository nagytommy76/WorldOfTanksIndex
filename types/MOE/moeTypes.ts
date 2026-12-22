/** One day of Poliroid gunmarks data, newest day first: { date: '2026-12-20', marks: { 65: 1281, 85: 1906, ... } } */
export interface IMoe {
   marks: { [markPercent: number]: number }
   date: string
}

/** One day of Poliroid mastery data, newest day first: [3rd Class, 2nd Class, 1st Class, Ace Tanker] base XP */
export interface IMastery {
   mastery: [number, number, number, number]
   date: string
}
