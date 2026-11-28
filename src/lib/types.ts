export type Channel = {
  /** YouTube channel id, e.g. UC-CSyyi47VX1lD9zyeABW3w. Stable key. */
  channelId: string;
  name: string;
  /** Handle without the leading @, used for the channel link. */
  handle: string;
};

export type Category = {
  id: string;
  name: string;
  /** Array order is the priority order (index 0 = priority 1). */
  channels: Channel[];
};

export type Video = {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  published: string;
  views: number | null;
};

export type ChannelFeed = {
  channelId: string;
  avatar: string | null;
  video: Video | null;
  /** Set when the latest video could not be verified. */
  error?: string;
};

export type LatestResponse = {
  feeds: Record<string, ChannelFeed>;
  fetchedAt: string;
};
