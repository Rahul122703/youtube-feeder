import type { Category } from "./types";

/** Default list. Channel ids were resolved from each handle's channel page. */
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "infotainment",
    name: "Infotainment",
    color: "sky",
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
    color: "amber",
    channels: [
      { channelId: "UCzomcbJruaL2-BXkqI-v6PA", name: "Fing Extra", handle: "fingextra3266" },
      { channelId: "UC0rE2qq81of4fojo-KhO5rg", name: "Tanmay Bhat", handle: "tanmaybhat" },
      { channelId: "UCAov2BBv1ZJav0c_yHEciAw", name: "Samay Raina", handle: "SamayRainaOfficial" },
      { channelId: "UCCC4-ZHzMHUKNyDENY7Pk6Q", name: "OnlyDesi", handle: "OnlyDesi" },
      { channelId: "UC9NWjXbt97jHJ1O-jtzBipg", name: "Pahul Walia", handle: "PahulWalia" },
      { channelId: "UCadPKrZKWAuyA6klaA3zp2w", name: "Yoga Baba OG", handle: "yogibabaog" },
      { channelId: "UCQwh4aoymaFf4gXv7MSxpMw", name: "Men of Culture Ultra", handle: "MenOfCultureUltra" },
      { channelId: "UCXJa4mfU0HEIVPctogRqJ1Q", name: "Mumma Yaarr", handle: "Mummayaarr" },
    ],
  },
  {
    id: "music",
    name: "Music",
    color: "violet",
    channels: [{ channelId: "UCjT3WfzAkYhKqbOBC0A-OHg", name: "Rishab Rikhiram Sharma", handle: "Rishabsmusic" }],
  },
  {
    id: "tech",
    name: "Tech",
    color: "emerald",
    channels: [
      { channelId: "UCeVMnSShP_Iviwkknt83cww", name: "CodeWithHarry", handle: "CodeWithHarry" },
      { channelId: "UCsBjURrPoezykLs9EqgamOA", name: "Fireship", handle: "Fireship" },
      { channelId: "UCSWj8mqQCcrcBlXPi4ThRDQ", name: "KodeKloud", handle: "KodeKloud" },
      { channelId: "UCf9T51_FmMlfhiGpoes0yFA", name: "Piyush Garg", handle: "piyushgargdev" },
      { channelId: "UCJskGeByzRRSvmOyZOz61ig", name: "take U forward", handle: "takeUforward" },
    ],
  },
];

/**
 * Changelog of additions to the defaults. A list saved in this browser at an older version gets
 * each later step applied exactly once, so things the user deleted on purpose never come back.
 * To add a default: put it in DEFAULT_CATEGORIES above, then append a step here.
 */
export type DefaultsStep = {
  version: number;
  /** Whole categories (by id) appended at the end. */
  addCategories?: string[];
  /** Channels appended at the bottom (lowest priority) of an existing category. */
  addChannels?: { categoryId: string; channelId: string }[];
};

export const DEFAULTS_CHANGELOG: DefaultsStep[] = [
  { version: 2, addCategories: ["music", "tech"] },
  { version: 3, addChannels: [{ categoryId: "timepass", channelId: "UCXJa4mfU0HEIVPctogRqJ1Q" }] },
];

export const DEFAULTS_VERSION = DEFAULTS_CHANGELOG[DEFAULTS_CHANGELOG.length - 1].version;

export const CHANNEL_ID_RE = /^UC[\w-]{22}$/;
