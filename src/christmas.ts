export const decorations = {
  bauble: ["Red bauble", "聖誕彩球", "圣诞彩球"],
  cookie: ["Gingerbread friend", "薑餅人", "姜饼人"],
  bell: ["Golden bell", "金鈴鐺", "金铃铛"],
  stocking: ["Stocking", "聖誕襪", "圣诞袜"],
  candy: ["Candy cane", "拐杖糖", "拐杖糖"],
  star: ["Little star", "小星星", "小星星"],
  bunny: ["Snow bunny", "雪兔", "雪兔"],
  deer: ["Reindeer", "馴鹿", "驯鹿"],
  penguin: ["Penguin", "小企鵝", "小企鹅"],
  beagle: ["Beagle", "小比格", "小比格"],
  snowman: ["Snowman", "雪人", "雪人"],
  bear: ["Polar bear", "北極熊", "北极熊"],
  cocoa: ["Hot chocolate", "熱朱古力", "热巧克力"],
  cottage: ["Gingerbread house", "薑餅屋", "姜饼屋"],
  mint: ["Peppermint", "薄荷糖", "薄荷糖"],
  flake: ["Snowflake", "雪花", "雪花"],
  mitten: ["Pink mitten", "粉紅手套", "粉红手套"],
  gift: ["Gift box", "禮物盒", "礼物盒"],
  cloud: ["Cloudy", "小雲朵", "小云朵"],
  letter: ["Love letter", "心意信封", "爱心信封"],
  book: ["Storybook", "故事書", "故事书"],
  moon: ["Crescent moon", "小月亮", "小月亮"],
  donut: ["Doughnut", "甜甜圈", "甜甜圈"],
  heart: ["Heart", "紅心", "红心"],
} as const;

export type Decoration = keyof typeof decorations;
export const kinds = Object.keys(decorations) as Decoration[];
export const maxName = 24;
export const maxMessage = 240;
export type Draft = { name: string; message: string; ornament: Decoration };
export type Ornament = { id: number; ornament: Decoration };
export type Wish = Draft & { id: number };
export type Tree = { mine: null; items: Ornament[] } | { mine: number; items: Wish[] };

export function readDraft(value: unknown): Draft | null {
  if (!value || typeof value !== "object") return null;
  const { name, message, ornament } = value as Record<string, unknown>;
  if (
    typeof name !== "string" ||
    typeof message !== "string" ||
    typeof ornament !== "string" ||
    !kinds.includes(ornament as Decoration)
  )
    return null;
  const clean = (s: string) =>
    s.replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === "\n" || c === "\u200d" ? c : "")).trim();
  const n = clean(name).replace(/\s+/g, " ");
  const m = clean(message);
  const visible = (s: string) => /[^\s\p{Cf}\p{Mn}\u2800\u3164]/u.test(s);
  if (!visible(n) || !visible(m) || n.length > maxName || m.length > maxMessage) return null;
  return { name: n, message: m, ornament: ornament as Decoration };
}
