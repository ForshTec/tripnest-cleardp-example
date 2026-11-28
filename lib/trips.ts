export type Trip = {
  id: string;
  title: string;
  place: string;
  days: number;
  price: number; // INR per person
  theme: string;
  summary: string;
  highlights: string[];
  gradient: string;
};

export const TRIPS: Trip[] = [
  {
    id: "goa-beach-offsite",
    title: "Goa Beach Offsite",
    place: "Candolim, Goa",
    days: 3,
    price: 18500,
    theme: "Beach",
    summary: "Strategy sessions in the morning, beach and sunset cruise in the evening.",
    highlights: ["Sea-view meeting hall", "Sunset cruise", "Team beach olympics"],
    gradient: "from-orange-400 to-pink-500",
  },
  {
    id: "rishikesh-adventure",
    title: "Rishikesh Adventure Camp",
    place: "Shivpuri, Rishikesh",
    days: 2,
    price: 9800,
    theme: "Adventure",
    summary: "River rafting, riverside camp and a bonfire retro for the whole team.",
    highlights: ["16 km rafting", "Riverside tents", "Ganga aarti visit"],
    gradient: "from-emerald-400 to-teal-600",
  },
  {
    id: "coorg-coffee-retreat",
    title: "Coorg Coffee Retreat",
    place: "Madikeri, Coorg",
    days: 3,
    price: 15200,
    theme: "Nature",
    summary: "Plantation stay with workshops, trekking and coffee tasting.",
    highlights: ["Plantation walk", "Abbey Falls trek", "Workshop pavilion"],
    gradient: "from-lime-500 to-green-700",
  },
  {
    id: "jaipur-heritage",
    title: "Jaipur Heritage Summit",
    place: "Jaipur, Rajasthan",
    days: 3,
    price: 16900,
    theme: "Culture",
    summary: "Town hall in a haveli, fort tours and a Rajasthani dinner night.",
    highlights: ["Amber Fort tour", "Haveli town hall", "Chokhi Dhani dinner"],
    gradient: "from-amber-400 to-red-500",
  },
  {
    id: "munnar-wellness",
    title: "Munnar Wellness Break",
    place: "Munnar, Kerala",
    days: 4,
    price: 21400,
    theme: "Wellness",
    summary: "Tea hills, yoga at sunrise and Ayurveda sessions to recharge the team.",
    highlights: ["Sunrise yoga", "Tea estate tour", "Ayurveda spa"],
    gradient: "from-cyan-400 to-blue-600",
  },
  {
    id: "andaman-island",
    title: "Andaman Island Escape",
    place: "Havelock, Andaman",
    days: 5,
    price: 38900,
    theme: "Beach",
    summary: "Award trip for top performers: scuba, island hopping and Radhanagar beach.",
    highlights: ["Scuba with instructor", "Island hopping", "Radhanagar beach"],
    gradient: "from-sky-400 to-indigo-600",
  },
];

export function getTrip(id: string): Trip | undefined {
  return TRIPS.find((t) => t.id === id);
}

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
