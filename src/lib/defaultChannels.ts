import type { Category } from "./types";

/** Default list. Channel ids were resolved from each handle's channel page. */
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "infotainment",
    name: "Infotainment",
    channels: [
      { channelId: "UC-CSyyi47VX1lD9zyeABW3w", name: "Dhruv Rathee", handle: "dhruvrathee" },
      { channelId: "UC6WzPg6yxF9dQx2_O6R4lww", name: "Nitish Rajput", handle: "NitishRajput" },
      { channelId: "UC5fcjujOsqD-126Chn_BAuA", name: "Sarthak Goswami", handle: "SundaySarthak" },
      { channelId: "UCIVtii63NI21oiIEzKcbmHw", name: "CEO Reacts (Sham Sharma)", handle: "shamsharmashowreaction" },
      { channelId: "UCz4a7agVFr1TxU-mpAP8hkw", name: "Mohak Mangal", handle: "mohak_mangal" },
    ],
  },
  {
    id: "timepass",
    name: "Timepass",
    channels: [
      { channelId: "UCzomcbJruaL2-BXkqI-v6PA", name: "Fing Extra", handle: "fingextra3266" },
      { channelId: "UC0rE2qq81of4fojo-KhO5rg", name: "Tanmay Bhat", handle: "tanmaybhat" },
      { channelId: "UCAov2BBv1ZJav0c_yHEciAw", name: "Samay Raina", handle: "SamayRainaOfficial" },
      { channelId: "UCCC4-ZHzMHUKNyDENY7Pk6Q", name: "OnlyDesi", handle: "OnlyDesi" },
      { channelId: "UC9NWjXbt97jHJ1O-jtzBipg", name: "Pahul Walia", handle: "PahulWalia" },
      { channelId: "UCadPKrZKWAuyA6klaA3zp2w", name: "Yoga Baba OG", handle: "yogibabaog" },
      { channelId: "UCQwh4aoymaFf4gXv7MSxpMw", name: "Men of Culture Ultra", handle: "MenOfCultureUltra" },
    ],
  },
];

export const CHANNEL_ID_RE = /^UC[\w-]{22}$/;
