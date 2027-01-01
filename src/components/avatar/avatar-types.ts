import type { AvatarConfig } from "@/types/journey";

export interface PaletteOption {
  id: string;
  name: string;
  color: string;
}

export interface StyleOption {
  id: string;
  name: string;
  description?: string;
}

export const SKIN_TONES: (PaletteOption & { shadowColor: string; blushColor: string })[] = [
  { id: "fair", name: "Fair", color: "#fceade", shadowColor: "#f1cbb3", blushColor: "#ff8fa3" },
  { id: "warm", name: "Warm", color: "#fcd6b6", shadowColor: "#e6b087", blushColor: "#f87171" },
  { id: "tan", name: "Tan", color: "#dfa77b", shadowColor: "#c2875b", blushColor: "#dc2626" },
  { id: "deep", name: "Deep", color: "#9a613d", shadowColor: "#794625", blushColor: "#b91c1c" },
  { id: "rich", name: "Rich", color: "#5c3821", shadowColor: "#422412", blushColor: "#881337" },
];

export const HAIR_STYLES: StyleOption[] = [
  { id: "short-messy", name: "Messy Fringe", description: "Youthful modern adventurer style" },
  { id: "bob", name: "Clean Bob", description: "Sharp, elegant neat hair" },
  { id: "curly", name: "Fluffy Curls", description: "Lively, textured volumetric curls" },
  { id: "ponytail", name: "High Ponytail", description: "Sporty, ready-for-action look" },
  { id: "wavy", name: "Side Waves", description: "Relaxed flowing wavy hair" },
  { id: "spiky", name: "Spiky Hero", description: "Dynamic classic anime/RPG spikes" },
];

export const HAIR_COLORS: PaletteOption[] = [
  { id: "charcoal", name: "Charcoal", color: "#1e232a" },
  { id: "espresso", name: "Espresso", color: "#382417" },
  { id: "chestnut", name: "Chestnut", color: "#6d4327" },
  { id: "blonde", name: "Honey", color: "#d4a359" },
  { id: "crimson", name: "Crimson", color: "#943535" },
  { id: "indigo", name: "Indigo", color: "#3b4f84" },
  { id: "emerald", name: "Emerald", color: "#225740" },
  { id: "lilac", name: "Lilac", color: "#876899" },
];

export const EYE_STYLES: StyleOption[] = [
  { id: "sparkle", name: "Sparkle", description: "Bright enthusiastic RPG eyes" },
  { id: "confident", name: "Confident", description: "Determined, focused sharp look" },
  { id: "curious", name: "Curious", description: "Wide friendly open eyes" },
  { id: "focused", name: "Focused", description: "Disciplined and analytical" },
  { id: "chill", name: "Chill Smile", description: "Calm, warm crescent eyes" },
];

export const OUTFIT_STYLES: StyleOption[] = [
  { id: "hoodie", name: "Adventurer Hoodie", description: "Relaxed street and questwear" },
  { id: "tech-jacket", name: "Techwear Jacket", description: "Cybernetic collar and zips" },
  { id: "academic-blazer", name: "Scholar Blazer", description: "Academic jacket with shirt" },
  { id: "casual-tee", name: "Minimalist Tee", description: "Simple comfortable crewneck" },
  { id: "cozy-knit", name: "Cable Sweater", description: "Warm collegiate knit" },
];

export const OUTFIT_COLORS: PaletteOption[] = [
  { id: "emerald", name: "Forest", color: "#287a5b" },
  { id: "ocean", name: "Ocean", color: "#2563eb" },
  { id: "amber", name: "Amber", color: "#d97706" },
  { id: "violet", name: "Violet", color: "#7c3aed" },
  { id: "crimson", name: "Ruby", color: "#dc2626" },
  { id: "charcoal", name: "Stealth", color: "#374151" },
  { id: "rose", name: "Rose", color: "#e11d48" },
  { id: "sand", name: "Sand", color: "#9ca3af" },
];

export interface AccessoryStyleOption extends StyleOption {
  isAchievementReward?: boolean;
  unlockRequirement?: string;
  badge?: string;
}

export const ACCESSORY_STYLES: AccessoryStyleOption[] = [
  { id: "none", name: "None" },
  { id: "round-glasses", name: "Classic Glasses" },
  { id: "headphones", name: "Studio Headphones" },
  { id: "cap", name: "Runner Cap" },
  { id: "badge", name: "Hero Star Badge" },
  {
    id: "gold-glasses",
    name: "极客学霸金边眼镜",
    description: "Gleaming golden wireframes with sparkle reflection",
    isAchievementReward: true,
    unlockRequirement: "Reach Level 2",
    badge: "🎓 Lv.2",
  },
  {
    id: "dev-cape",
    name: "全栈先锋披风",
    description: "Flowing hero cape with golden clasps",
    isAchievementReward: true,
    unlockRequirement: "Complete 3+ quests",
    badge: "⚔️ 3 Quests",
  },
  {
    id: "flame-staff",
    name: "火焰法杖光环",
    description: "Arcane ruby floating staff with warm flame aura",
    isAchievementReward: true,
    unlockRequirement: "Amass 150+ XP",
    badge: "🔥 150 XP",
  },
  {
    id: "champion-crown",
    name: "主线冠军王冠",
    description: "Majestic jeweled golden crown",
    isAchievementReward: true,
    unlockRequirement: "Reach 50%+ on any Goal",
    badge: "👑 50% Goal",
  },
];

export const BACKGROUND_STYLES: PaletteOption[] = [
  { id: "mint", name: "Mint Aura", color: "#e8f5ed" },
  { id: "lavender", name: "Dreamy Lilac", color: "#f1edf8" },
  { id: "sky", name: "Azure Sky", color: "#e8f2fc" },
  { id: "amber", name: "Dawn Amber", color: "#fef3e7" },
  { id: "slate", name: "Night Slate", color: "#27303f" },
];

export const defaultAvatarConfig: AvatarConfig = {
  skinTone: "warm",
  hairStyle: "short-messy",
  hairColor: "#1e232a",
  eyes: "sparkle",
  outfit: "hoodie",
  outfitColor: "#287a5b",
  accessory: "headphones",
  background: "mint",
};

export function getRandomAvatarConfig(unlockedRewardIds: string[] = []): AvatarConfig {
  const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const availableAccessories = ACCESSORY_STYLES.filter(
    (a) => !a.isAchievementReward || unlockedRewardIds.includes(a.id),
  );
  return {
    skinTone: pick(SKIN_TONES).id,
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLORS).color,
    eyes: pick(EYE_STYLES).id,
    outfit: pick(OUTFIT_STYLES).id,
    outfitColor: pick(OUTFIT_COLORS).color,
    accessory: pick(availableAccessories).id,
    background: pick(BACKGROUND_STYLES).id,
  };
}
