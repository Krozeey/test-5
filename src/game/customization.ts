import { CharacterAppearance, ClassId } from './types';

export type AppearanceSlot = 'hat' | 'body' | 'feet' | 'face';

export interface AppearanceOption {
  index: number;
  name: string;
  primary: string;
  secondary?: string;
  style?: number;
}

export interface ClassCustomizationCatalog {
  hat: AppearanceOption[];
  body: AppearanceOption[];
  feet: AppearanceOption[];
  face: AppearanceOption[];
}

export const DEFAULT_APPEARANCE: CharacterAppearance = {
  hat: 0,
  body: 0,
  feet: 0,
  face: 0,
};

export function clampAppearanceIndex(n: unknown): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(9, Math.floor(n)));
}

export function normalizeAppearance(raw?: Partial<CharacterAppearance> | null): CharacterAppearance {
  if (!raw) return { ...DEFAULT_APPEARANCE };
  return {
    hat: clampAppearanceIndex(raw.hat),
    body: clampAppearanceIndex(raw.body),
    feet: clampAppearanceIndex(raw.feet),
    face: clampAppearanceIndex(raw.face),
  };
}

export const CLASS_CUSTOMIZATIONS: Record<ClassId, ClassCustomizationCatalog> = {
  wizard: {
    hat: [
      { index: 0, name: 'Classic Point', primary: '', style: 0 },
      { index: 1, name: 'Starlight Brim', primary: '#38bdf8', secondary: '#fef08a', style: 1 },
      { index: 2, name: 'Crimson Arch', primary: '#e11d48', secondary: '#fca5a5', style: 1 },
      { index: 3, name: 'Astral Crown', primary: '#facc15', secondary: '#60a5fa', style: 2 },
      { index: 4, name: 'Void Cowl', primary: '#581c87', secondary: '#c084fc', style: 3 },
      { index: 5, name: 'Frost Spire', primary: '#bae6fd', secondary: '#0284c7', style: 1 },
      { index: 6, name: 'Solar Halo', primary: '#fde047', secondary: '#f97316', style: 4 },
      { index: 7, name: 'Emerald Sage', primary: '#10b981', secondary: '#a7f3d0', style: 1 },
      { index: 8, name: 'Obsidian Horns', primary: '#334155', secondary: '#f43f5e', style: 5 },
      { index: 9, name: 'Celestial Mitre', primary: '#f8fafc', secondary: '#eab308', style: 2 },
    ],
    body: [
      { index: 0, name: 'Apprentice Robe', primary: '', style: 0 },
      { index: 1, name: 'Nebula Mantle', primary: '#4f46e5', secondary: '#38bdf8', style: 1 },
      { index: 2, name: 'Pyromancer Coat', primary: '#dc2626', secondary: '#fbbf24', style: 1 },
      { index: 3, name: 'Glacial Silk', primary: '#0ea5e9', secondary: '#e0f2fe', style: 2 },
      { index: 4, name: 'Arcane Goldweave', primary: '#b45309', secondary: '#fef08a', style: 2 },
      { index: 5, name: 'Shadow Cloak', primary: '#1e1b4b', secondary: '#a855f7', style: 1 },
      { index: 6, name: 'Verdant Vestment', primary: '#047857', secondary: '#6ee7b7', style: 2 },
      { index: 7, name: 'Rose Mystic', primary: '#be123c', secondary: '#fda4af', style: 1 },
      { index: 8, name: 'Storm Herald', primary: '#334155', secondary: '#7dd3fc', style: 2 },
      { index: 9, name: 'Astral Sovereign', primary: '#f1f5f9', secondary: '#f59e0b', style: 3 },
    ],
    feet: [
      { index: 0, name: 'Cloth Slippers', primary: '', style: 0 },
      { index: 1, name: 'Sapphire Treads', primary: '#0284c7', secondary: '#bae6fd', style: 1 },
      { index: 2, name: 'Ember Boots', primary: '#b91c1c', secondary: '#fdba74', style: 1 },
      { index: 3, name: 'Gilded Sandals', primary: '#d97706', secondary: '#fef08a', style: 1 },
      { index: 4, name: 'Void Striders', primary: '#4c1d95', secondary: '#d8b4fe', style: 1 },
      { index: 5, name: 'Frost Walkers', primary: '#e0f2fe', secondary: '#38bdf8', style: 1 },
      { index: 6, name: 'Jade Loafers', primary: '#059669', secondary: '#a7f3d0', style: 1 },
      { index: 7, name: 'Obsidian Heels', primary: '#1e293b', secondary: '#94a3b8', style: 1 },
      { index: 8, name: 'Crimson Greaves', primary: '#9f1239', secondary: '#fda4af', style: 1 },
      { index: 9, name: 'Starborne Soles', primary: '#facc15', secondary: '#ffffff', style: 1 },
    ],
    face: [
      { index: 0, name: 'Arcane Gaze', primary: '', style: 0 },
      { index: 1, name: 'Azure Eyes', primary: '#38bdf8', secondary: '#e0f2fe', style: 1 },
      { index: 2, name: 'Flame Eyes', primary: '#f97316', secondary: '#fef08a', style: 1 },
      { index: 3, name: 'Elder Beard', primary: '#e2e8f0', secondary: '#94a3b8', style: 2 },
      { index: 4, name: 'Mystic Visor', primary: '#a855f7', secondary: '#f0abfc', style: 3 },
      { index: 5, name: 'Golden Specs', primary: '#facc15', secondary: '#fef9c3', style: 4 },
      { index: 6, name: 'Void Mask', primary: '#1e1b4b', secondary: '#38bdf8', style: 5 },
      { index: 7, name: 'Emerald Stare', primary: '#34d399', secondary: '#ecfdf5', style: 1 },
      { index: 8, name: 'Ruby Scar', primary: '#f43f5e', secondary: '#fda4af', style: 6 },
      { index: 9, name: 'Seraph Glow', primary: '#fef08a', secondary: '#ffffff', style: 3 },
    ],
  },
  archer: {
    hat: [
      { index: 0, name: 'Ranger Hood', primary: '', style: 0 },
      { index: 1, name: 'Forest Plume', primary: '#16a34a', secondary: '#facc15', style: 1 },
      { index: 2, name: 'Crimson Feather', primary: '#be123c', secondary: '#fef08a', style: 1 },
      { index: 3, name: 'Sovereign Crown', primary: '#eab308', secondary: '#34d399', style: 2 },
      { index: 4, name: 'Winter Pelt', primary: '#cbd5e1', secondary: '#38bdf8', style: 3 },
      { index: 5, name: 'Shadow Cowl', primary: '#1e293b', secondary: '#22c55e', style: 3 },
      { index: 6, name: 'Sunband Headband', primary: '#f97316', secondary: '#fef08a', style: 4 },
      { index: 7, name: 'Tundra Hat', primary: '#0284c7', secondary: '#e0f2fe', style: 1 },
      { index: 8, name: 'Warden Antlers', primary: '#78350f', secondary: '#fde68a', style: 5 },
      { index: 9, name: 'Phoenix Crest', primary: '#f59e0b', secondary: '#ef4444', style: 2 },
    ],
    body: [
      { index: 0, name: 'Sylvan Tunic', primary: '', style: 0 },
      { index: 1, name: 'Emerald Cloak', primary: '#15803d', secondary: '#fde047', style: 1 },
      { index: 2, name: 'Autumn Leather', primary: '#9a3412', secondary: '#fbbf24', style: 2 },
      { index: 3, name: 'Nightstalker Garb', primary: '#0f172a', secondary: '#2dd4bf', style: 1 },
      { index: 4, name: 'Royal Brigandine', primary: '#1d4ed8', secondary: '#facc15', style: 3 },
      { index: 5, name: 'Frosthide Coat', primary: '#0369a1', secondary: '#e0f2fe', style: 2 },
      { index: 6, name: 'Crimson Ranger', primary: '#9f1239', secondary: '#fca5a5', style: 1 },
      { index: 7, name: 'Sandstrider Wrap', primary: '#b45309', secondary: '#fef3c7', style: 2 },
      { index: 8, name: 'Void Hunter', primary: '#4c1d95', secondary: '#c4b5fd', style: 1 },
      { index: 9, name: 'Prestige Mantle', primary: '#047857', secondary: '#facc15', style: 3 },
    ],
    feet: [
      { index: 0, name: 'Trail Boots', primary: '', style: 0 },
      { index: 1, name: 'Moss Striders', primary: '#166534', secondary: '#86efac', style: 1 },
      { index: 2, name: 'Oak Greaves', primary: '#78350f', secondary: '#fcd34d', style: 1 },
      { index: 3, name: 'Windrunners', primary: '#0ea5e9', secondary: '#f0f9ff', style: 1 },
      { index: 4, name: 'Viper Treads', primary: '#1e293b', secondary: '#22c55e', style: 1 },
      { index: 5, name: 'Gilded Spurs', primary: '#ca8a04', secondary: '#fef08a', style: 1 },
      { index: 6, name: 'Ruby Moccs', primary: '#be123c', secondary: '#fecdd3', style: 1 },
      { index: 7, name: 'Dune Wraps', primary: '#d97706', secondary: '#fef3c7', style: 1 },
      { index: 8, name: 'Night Steps', primary: '#312e81', secondary: '#a5b4fc', style: 1 },
      { index: 9, name: 'Crown Greaves', primary: '#f59e0b', secondary: '#ecfdf5', style: 1 },
    ],
    face: [
      { index: 0, name: 'Sharp Eyes', primary: '', style: 0 },
      { index: 1, name: 'Emerald Focus', primary: '#22c55e', secondary: '#dcfce7', style: 1 },
      { index: 2, name: 'Scout Scarf', primary: '#15803d', secondary: '#86efac', style: 5 },
      { index: 3, name: 'Golden Patch', primary: '#eab308', secondary: '#1e293b', style: 6 },
      { index: 4, name: 'Hawk Visor', primary: '#f97316', secondary: '#fef08a', style: 3 },
      { index: 5, name: 'Frost Gaze', primary: '#38bdf8', secondary: '#e0f2fe', style: 1 },
      { index: 6, name: 'Red Bandana', primary: '#dc2626', secondary: '#fecaca', style: 5 },
      { index: 7, name: 'Woodsman Beard', primary: '#78350f', secondary: '#b45309', style: 2 },
      { index: 8, name: 'Amber Specs', primary: '#fbbf24', secondary: '#fef3c7', style: 4 },
      { index: 9, name: 'Legend Aura', primary: '#fde047', secondary: '#34d399', style: 3 },
    ],
  },
  knight: {
    hat: [
      { index: 0, name: 'Steel Helm', primary: '', style: 0 },
      { index: 1, name: 'Crimson Plume', primary: '#94a3b8', secondary: '#ef4444', style: 1 },
      { index: 2, name: 'Golden Crown', primary: '#facc15', secondary: '#ef4444', style: 2 },
      { index: 3, name: 'Cobalt Crest', primary: '#1d4ed8', secondary: '#93c5fd', style: 1 },
      { index: 4, name: 'Dragon Horns', primary: '#334155', secondary: '#f97316', style: 5 },
      { index: 5, name: 'Paladin Halo', primary: '#fef08a', secondary: '#f8fafc', style: 4 },
      { index: 6, name: 'Obsidian Greathelm', primary: '#0f172a', secondary: '#e11d48', style: 3 },
      { index: 7, name: 'Glacier Visor', primary: '#7dd3fc', secondary: '#f8fafc', style: 1 },
      { index: 8, name: 'Emerald Laurel', primary: '#16a34a', secondary: '#facc15', style: 4 },
      { index: 9, name: 'Sunburst Helm', primary: '#f59e0b', secondary: '#fef9c3', style: 2 },
    ],
    body: [
      { index: 0, name: 'Iron Plate', primary: '', style: 0 },
      { index: 1, name: 'Royal Cobalt', primary: '#1e40af', secondary: '#facc15', style: 3 },
      { index: 2, name: 'Bloodforged Mail', primary: '#991b1b', secondary: '#fca5a5', style: 2 },
      { index: 3, name: 'Sunfire Aegis', primary: '#d97706', secondary: '#fef08a', style: 3 },
      { index: 4, name: 'Obsidian Bulwark', primary: '#1e293b', secondary: '#f43f5e', style: 2 },
      { index: 5, name: 'Frostplate', primary: '#0284c7', secondary: '#e0f2fe', style: 2 },
      { index: 6, name: 'Verdant Guard', primary: '#166534', secondary: '#fde047', style: 3 },
      { index: 7, name: 'Ivory Paladin', primary: '#e2e8f0', secondary: '#eab308', style: 3 },
      { index: 8, name: 'Void Knight', primary: '#3b0764', secondary: '#c084fc', style: 2 },
      { index: 9, name: 'Titan Regalia', primary: '#f59e0b', secondary: '#ffffff', style: 3 },
    ],
    feet: [
      { index: 0, name: 'Iron Sabatons', primary: '', style: 0 },
      { index: 1, name: 'Gold Sabatons', primary: '#ca8a04', secondary: '#fef08a', style: 1 },
      { index: 2, name: 'Crimson Greaves', primary: '#b91c1c', secondary: '#fca5a5', style: 1 },
      { index: 3, name: 'Cobalt Warboots', primary: '#1d4ed8', secondary: '#93c5fd', style: 1 },
      { index: 4, name: 'Obsidian Stompers', primary: '#0f172a', secondary: '#f43f5e', style: 1 },
      { index: 5, name: 'Frost Iron', primary: '#38bdf8', secondary: '#f8fafc', style: 1 },
      { index: 6, name: 'Emerald Plate', primary: '#15803d', secondary: '#bbf7d0', style: 1 },
      { index: 7, name: 'Silver Guards', primary: '#cbd5e1', secondary: '#ffffff', style: 1 },
      { index: 8, name: 'Void Sabatons', primary: '#581c87', secondary: '#d8b4fe', style: 1 },
      { index: 9, name: 'Solar Warboots', primary: '#eab308', secondary: '#fb923c', style: 1 },
    ],
    face: [
      { index: 0, name: 'Slit Visor', primary: '', style: 0 },
      { index: 1, name: 'Red Visor Glow', primary: '#ef4444', secondary: '#fecaca', style: 3 },
      { index: 2, name: 'Blue Visor Glow', primary: '#38bdf8', secondary: '#e0f2fe', style: 3 },
      { index: 3, name: 'Gold Visor Trim', primary: '#facc15', secondary: '#fef9c3', style: 4 },
      { index: 4, name: 'Crusader Beard', primary: '#92400e', secondary: '#d97706', style: 2 },
      { index: 5, name: 'Steel Mask', primary: '#94a3b8', secondary: '#f8fafc', style: 5 },
      { index: 6, name: 'Battle Scar', primary: '#f43f5e', secondary: '#94a3b8', style: 6 },
      { index: 7, name: 'Emerald Gaze', primary: '#10b981', secondary: '#d1fae5', style: 1 },
      { index: 8, name: 'Purple Fury', primary: '#c084fc', secondary: '#f5d0fe', style: 3 },
      { index: 9, name: 'Divine Visage', primary: '#fef08a', secondary: '#ffffff', style: 3 },
    ],
  },
  priest: {
    hat: [
      { index: 0, name: 'White Hood', primary: '', style: 0 },
      { index: 1, name: 'Golden Halo', primary: '#facc15', secondary: '#fef9c3', style: 4 },
      { index: 2, name: 'Sunburst Mitre', primary: '#f59e0b', secondary: '#f8fafc', style: 2 },
      { index: 3, name: 'Azure Veil', primary: '#0ea5e9', secondary: '#e0f2fe', style: 1 },
      { index: 4, name: 'Crimson Mantle', primary: '#e11d48', secondary: '#fecdd3', style: 3 },
      { index: 5, name: 'Verdant Wreath', primary: '#10b981', secondary: '#fef08a', style: 4 },
      { index: 6, name: 'Seraph Crown', primary: '#fde047', secondary: '#38bdf8', style: 2 },
      { index: 7, name: 'Silver Tiara', primary: '#e2e8f0', secondary: '#60a5fa', style: 2 },
      { index: 8, name: 'Void Hood', primary: '#4c1d95', secondary: '#e9d5ff', style: 3 },
      { index: 9, name: 'Dawn Diadem', primary: '#fb923c', secondary: '#fef08a', style: 4 },
    ],
    body: [
      { index: 0, name: 'Cleric Vestment', primary: '', style: 0 },
      { index: 1, name: 'Gilded Alb', primary: '#f8fafc', secondary: '#facc15', style: 3 },
      { index: 2, name: 'Azure Choir', primary: '#0284c7', secondary: '#fef08a', style: 2 },
      { index: 3, name: 'Rose Healer', primary: '#be123c', secondary: '#ffe4e6', style: 1 },
      { index: 4, name: 'Emerald Druid', primary: '#059669', secondary: '#d1fae5', style: 2 },
      { index: 5, name: 'Solar Saint', primary: '#d97706', secondary: '#fef9c3', style: 3 },
      { index: 6, name: 'Moonlight Silk', primary: '#334155', secondary: '#bae6fd', style: 2 },
      { index: 7, name: 'Amethyst Oracle', primary: '#6d28d9', secondary: '#f5d0fe', style: 1 },
      { index: 8, name: 'Crimson Martyr', primary: '#991b1b', secondary: '#fde68a', style: 2 },
      { index: 9, name: 'Celestial Mantle', primary: '#e0f2fe', secondary: '#f59e0b', style: 3 },
    ],
    feet: [
      { index: 0, name: 'Linen Sandals', primary: '', style: 0 },
      { index: 1, name: 'Gold Sandals', primary: '#eab308', secondary: '#fef9c3', style: 1 },
      { index: 2, name: 'Sky Slippers', primary: '#38bdf8', secondary: '#f0f9ff', style: 1 },
      { index: 3, name: 'Ruby Shoes', primary: '#e11d48', secondary: '#fecdd3', style: 1 },
      { index: 4, name: 'Moss Wraps', primary: '#10b981', secondary: '#ecfdf5', style: 1 },
      { index: 5, name: 'Ivory Boots', primary: '#e2e8f0', secondary: '#facc15', style: 1 },
      { index: 6, name: 'Twilight Steps', primary: '#4338ca', secondary: '#c7d2fe', style: 1 },
      { index: 7, name: 'Amber Striders', primary: '#d97706', secondary: '#fde68a', style: 1 },
      { index: 8, name: 'Silver Treads', primary: '#94a3b8', secondary: '#f8fafc', style: 1 },
      { index: 9, name: 'Angel Soles', primary: '#fef08a', secondary: '#ffffff', style: 1 },
    ],
    face: [
      { index: 0, name: 'Serene Eyes', primary: '', style: 0 },
      { index: 1, name: 'Radiant Eyes', primary: '#facc15', secondary: '#ffffff', style: 1 },
      { index: 2, name: 'Sky Blessing', primary: '#38bdf8', secondary: '#e0f2fe', style: 1 },
      { index: 3, name: 'Saint Beard', primary: '#f1f5f9', secondary: '#cbd5e1', style: 2 },
      { index: 4, name: 'Oracle Veil', primary: '#e2e8f0', secondary: '#facc15', style: 5 },
      { index: 5, name: 'Gold Monocle', primary: '#eab308', secondary: '#fef9c3', style: 4 },
      { index: 6, name: 'Rose Blush', primary: '#fb7185', secondary: '#ffe4e6', style: 1 },
      { index: 7, name: 'Light Visor', primary: '#fef08a', secondary: '#38bdf8', style: 3 },
      { index: 8, name: 'Jade Mark', primary: '#34d399', secondary: '#ecfdf5', style: 6 },
      { index: 9, name: 'Divine Shine', primary: '#ffffff', secondary: '#fde047', style: 3 },
    ],
  },
  rogue: {
    hat: [
      { index: 0, name: 'Night Cowl', primary: '', style: 0 },
      { index: 1, name: 'Scarlet Band', primary: '#dc2626', secondary: '#fecaca', style: 4 },
      { index: 2, name: 'Phantom Hood', primary: '#312e81', secondary: '#818cf8', style: 3 },
      { index: 3, name: 'Venom Mask', primary: '#166534', secondary: '#4ade80', style: 3 },
      { index: 4, name: 'Gilded Crown', primary: '#ca8a04', secondary: '#1e293b', style: 2 },
      { index: 5, name: 'Frost Cap', primary: '#0284c7', secondary: '#bae6fd', style: 1 },
      { index: 6, name: 'Shadow Horns', primary: '#0f172a', secondary: '#a855f7', style: 5 },
      { index: 7, name: 'Corsair Plume', primary: '#78350f', secondary: '#f43f5e', style: 1 },
      { index: 8, name: 'Desert Turban', primary: '#b45309', secondary: '#fef08a', style: 3 },
      { index: 9, name: 'Blood Moon', primary: '#9f1239', secondary: '#fda4af', style: 4 },
    ],
    body: [
      { index: 0, name: 'Shadow Jerkin', primary: '', style: 0 },
      { index: 1, name: 'Crimson Blade', primary: '#881337', secondary: '#fda4af', style: 1 },
      { index: 2, name: 'Toxic Leather', primary: '#14532d', secondary: '#4ade80', style: 2 },
      { index: 3, name: 'Abyssal Shroud', primary: '#09090b', secondary: '#c084fc', style: 1 },
      { index: 4, name: 'Sapphire Thief', primary: '#1e3a8a', secondary: '#38bdf8', style: 2 },
      { index: 5, name: 'Gold Bandit', primary: '#713f12', secondary: '#facc15', style: 3 },
      { index: 6, name: 'Frost Assassin', primary: '#0c4a6e', secondary: '#e0f2fe', style: 1 },
      { index: 7, name: 'Dune Raider', primary: '#92400e', secondary: '#fed7aa', style: 2 },
      { index: 8, name: 'Ash Stalker', primary: '#334155', secondary: '#cbd5e1', style: 1 },
      { index: 9, name: 'Royal Phantom', primary: '#4c1d95', secondary: '#facc15', style: 3 },
    ],
    feet: [
      { index: 0, name: 'Silent Boots', primary: '', style: 0 },
      { index: 1, name: 'Crimson Steps', primary: '#9f1239', secondary: '#fda4af', style: 1 },
      { index: 2, name: 'Viper Treads', primary: '#15803d', secondary: '#86efac', style: 1 },
      { index: 3, name: 'Void Runners', primary: '#3b0764', secondary: '#d8b4fe', style: 1 },
      { index: 4, name: 'Blue Striders', primary: '#1d4ed8', secondary: '#93c5fd', style: 1 },
      { index: 5, name: 'Gold Greaves', primary: '#ca8a04', secondary: '#fef08a', style: 1 },
      { index: 6, name: 'Ice Soles', primary: '#0284c7', secondary: '#e0f2fe', style: 1 },
      { index: 7, name: 'Sand Boots', primary: '#b45309', secondary: '#fde68a', style: 1 },
      { index: 8, name: 'Smoke Treads', primary: '#1e293b', secondary: '#64748b', style: 1 },
      { index: 9, name: 'Blood Greaves', primary: '#dc2626', secondary: '#09090b', style: 1 },
    ],
    face: [
      { index: 0, name: 'Masked Gaze', primary: '', style: 0 },
      { index: 1, name: 'Red Bandana', primary: '#dc2626', secondary: '#fecaca', style: 5 },
      { index: 2, name: 'Venom Mask', primary: '#22c55e', secondary: '#14532d', style: 5 },
      { index: 3, name: 'Violet Eyes', primary: '#c084fc', secondary: '#f5d0fe', style: 1 },
      { index: 4, name: 'Night Goggles', primary: '#38bdf8', secondary: '#0f172a', style: 4 },
      { index: 5, name: 'Crimson Scar', primary: '#f43f5e', secondary: '#fda4af', style: 6 },
      { index: 6, name: 'Amber Slit', primary: '#f59e0b', secondary: '#fef3c7', style: 3 },
      { index: 7, name: 'Ice Gaze', primary: '#7dd3fc', secondary: '#f0f9ff', style: 1 },
      { index: 8, name: 'Gold Eyepatch', primary: '#eab308', secondary: '#0f172a', style: 6 },
      { index: 9, name: 'Shadow Glow', primary: '#a855f7', secondary: '#ffffff', style: 3 },
    ],
  },
  necromancer: {
    hat: [
      { index: 0, name: 'Bone Hood', primary: '', style: 0 },
      { index: 1, name: 'Soulflame Crown', primary: '#2dd4bf', secondary: '#99f6e4', style: 2 },
      { index: 2, name: 'Lich Horns', primary: '#581c87', secondary: '#e9d5ff', style: 5 },
      { index: 3, name: 'Blood Mitre', primary: '#9f1239', secondary: '#f43f5e', style: 2 },
      { index: 4, name: 'Plague Hood', primary: '#166534', secondary: '#4ade80', style: 3 },
      { index: 5, name: 'Frost Skullcap', primary: '#0369a1', secondary: '#7dd3fc', style: 1 },
      { index: 6, name: 'Reaper Halo', primary: '#a855f7', secondary: '#f0abfc', style: 4 },
      { index: 7, name: 'Obsidian Helm', primary: '#0f172a', secondary: '#2dd4bf', style: 3 },
      { index: 8, name: 'Bone Antlers', primary: '#e2e8f0', secondary: '#475569', style: 5 },
      { index: 9, name: 'Dread Diadem', primary: '#facc15', secondary: '#a855f7', style: 2 },
    ],
    body: [
      { index: 0, name: 'Grave Shroud', primary: '', style: 0 },
      { index: 1, name: 'Blight Robe', primary: '#14532d', secondary: '#4ade80', style: 1 },
      { index: 2, name: 'Soulweaver Coat', primary: '#0f766e', secondary: '#99f6e4', style: 2 },
      { index: 3, name: 'Bloodlord Mantle', primary: '#7f1d1d', secondary: '#f87171', style: 3 },
      { index: 4, name: 'Violet Lich', primary: '#3b0764', secondary: '#d8b4fe', style: 2 },
      { index: 5, name: 'Cryptbone Plate', primary: '#334155', secondary: '#e2e8f0', style: 3 },
      { index: 6, name: 'Frostgrave Silk', primary: '#0c4a6e', secondary: '#bae6fd', style: 1 },
      { index: 7, name: 'Ash Wraith', primary: '#18181b', secondary: '#a1a1aa', style: 2 },
      { index: 8, name: 'Void Reaver', primary: '#4c1d95', secondary: '#f43f5e', style: 1 },
      { index: 9, name: 'Gilded Lich', primary: '#1e1b4b', secondary: '#facc15', style: 3 },
    ],
    feet: [
      { index: 0, name: 'Grave Boots', primary: '', style: 0 },
      { index: 1, name: 'Soul Steps', primary: '#0d9488', secondary: '#99f6e4', style: 1 },
      { index: 2, name: 'Blight Greaves', primary: '#15803d', secondary: '#86efac', style: 1 },
      { index: 3, name: 'Bone Treads', primary: '#cbd5e1', secondary: '#475569', style: 1 },
      { index: 4, name: 'Blood Boots', primary: '#991b1b', secondary: '#fca5a5', style: 1 },
      { index: 5, name: 'Void Soles', primary: '#581c87', secondary: '#e9d5ff', style: 1 },
      { index: 6, name: 'Frost Greaves', primary: '#0284c7', secondary: '#bae6fd', style: 1 },
      { index: 7, name: 'Ash Sandals', primary: '#27272a', secondary: '#71717a', style: 1 },
      { index: 8, name: 'Gold Lich', primary: '#ca8a04', secondary: '#fde047', style: 1 },
      { index: 9, name: 'Phantom Steps', primary: '#a855f7', secondary: '#f5d0fe', style: 1 },
    ],
    face: [
      { index: 0, name: 'Hollow Gaze', primary: '', style: 0 },
      { index: 1, name: 'Soulfire Eyes', primary: '#2dd4bf', secondary: '#ccfbf1', style: 1 },
      { index: 2, name: 'Blight Eyes', primary: '#4ade80', secondary: '#dcfce7', style: 1 },
      { index: 3, name: 'Skull Mask', primary: '#e2e8f0', secondary: '#0f172a', style: 5 },
      { index: 4, name: 'Crimson Visor', primary: '#f43f5e', secondary: '#fecdd3', style: 3 },
      { index: 5, name: 'Lich Beard', primary: '#94a3b8', secondary: '#475569', style: 2 },
      { index: 6, name: 'Void Specs', primary: '#c084fc', secondary: '#f5d0fe', style: 4 },
      { index: 7, name: 'Bone Scar', primary: '#f1f5f9', secondary: '#64748b', style: 6 },
      { index: 8, name: 'Ice Stare', primary: '#38bdf8', secondary: '#e0f2fe', style: 1 },
      { index: 9, name: 'Reaper Glow', primary: '#e879f9', secondary: '#2dd4bf', style: 3 },
    ],
  },
};

export function getAppearanceOption(
  classId: ClassId,
  slot: AppearanceSlot,
  index: number
): AppearanceOption {
  const list = CLASS_CUSTOMIZATIONS[classId]?.[slot] ?? CLASS_CUSTOMIZATIONS.wizard[slot];
  return list[clampAppearanceIndex(index)] ?? list[0];
}

const canvasCache = new Map<string, HTMLCanvasElement>();
const dataUrlCache = new Map<string, string>();

function paintOverlay(
  ctx: CanvasRenderingContext2D,
  classId: ClassId,
  appearance: CharacterAppearance,
  facingUp: boolean
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const sx = w / 16;
  const sy = h / 16;
  const px = (x: number, y: number, pw: number, ph: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x * sx), Math.round(y * sy), Math.max(1, Math.round(pw * sx)), Math.max(1, Math.round(ph * sy)));
  };

  // BODY overlay (tint armor/robe torso & trim)
  const body = getAppearanceOption(classId, 'body', appearance.body);
  if (body.index > 0 && body.primary) {
    const sec = body.secondary ?? '#facc15';
    px(4, 8, 8, 5, body.primary);
    if (body.style === 1) {
      px(7, 8, 2, 5, sec);
      px(4, 12, 8, 1, sec);
    } else if (body.style === 2) {
      px(4, 9, 8, 1, sec);
      px(5, 11, 6, 1, sec);
    } else if (body.style === 3) {
      px(4, 8, 8, 1, sec);
      px(7, 9, 2, 3, sec);
      px(3, 9, 1, 2, sec);
      px(12, 9, 1, 2, sec);
    }
    // subtle dark outline sides so silhouette stays crisp
    px(3, 8, 1, 4, 'rgba(0,0,0,0.55)');
    px(12, 8, 1, 4, 'rgba(0,0,0,0.55)');
  }

  // FEET overlay (boots / greaves)
  const feet = getAppearanceOption(classId, 'feet', appearance.feet);
  if (feet.index > 0 && feet.primary) {
    const sec = feet.secondary ?? '#ffffff';
    px(4, 13, 3, 2, feet.primary);
    px(9, 13, 3, 2, feet.primary);
    px(4, 13, 3, 1, sec);
    px(9, 13, 3, 1, sec);
  }

  // FACE overlay (only visible when facing forward/side)
  if (!facingUp) {
    const face = getAppearanceOption(classId, 'face', appearance.face);
    if (face.index > 0 && face.primary) {
      const sec = face.secondary ?? '#ffffff';
      if (face.style === 1) {
        // glowing eyes
        px(5, 5, 2, 2, face.primary);
        px(9, 5, 2, 2, face.primary);
        px(6, 5, 1, 1, sec);
        px(10, 5, 1, 1, sec);
      } else if (face.style === 2) {
        // beard
        px(5, 7, 6, 2, face.primary);
        px(6, 9, 4, 1, sec);
      } else if (face.style === 3) {
        // visor band
        px(4, 5, 8, 2, face.primary);
        px(5, 5, 6, 1, sec);
      } else if (face.style === 4) {
        // specs / goggles
        px(4, 5, 3, 2, face.primary);
        px(9, 5, 3, 2, face.primary);
        px(7, 5, 2, 1, face.primary);
        px(5, 5, 1, 1, sec);
        px(10, 5, 1, 1, sec);
      } else if (face.style === 5) {
        // scarf / mask
        px(4, 6, 8, 2, face.primary);
        px(5, 7, 6, 1, sec);
      } else if (face.style === 6) {
        // scar / eyepatch
        px(5, 4, 2, 4, face.primary);
        px(9, 5, 2, 1, sec);
      }
    }
  }

  // HAT overlay (drawn last on top of head)
  const hat = getAppearanceOption(classId, 'hat', appearance.hat);
  if (hat.index > 0 && hat.primary) {
    const sec = hat.secondary ?? '#fef08a';
    if (hat.style === 1) {
      // wide-brim / plume hat
      px(2, 2, 12, 2, hat.primary);
      px(4, 0, 8, 2, hat.primary);
      px(4, 2, 8, 1, sec);
      px(11, 0, 2, 2, sec);
    } else if (hat.style === 2) {
      // royal crown / mitre
      px(4, 2, 8, 2, hat.primary);
      px(4, 0, 2, 2, hat.primary);
      px(7, 0, 2, 2, hat.primary);
      px(10, 0, 2, 2, hat.primary);
      px(5, 2, 1, 1, sec);
      px(10, 2, 1, 1, sec);
      px(7, 1, 2, 1, sec);
    } else if (hat.style === 3) {
      // deep cowl / hood
      px(3, 1, 10, 3, hat.primary);
      px(3, 3, 2, 4, hat.primary);
      px(11, 3, 2, 4, hat.primary);
      px(4, 1, 8, 1, sec);
    } else if (hat.style === 4) {
      // radiant halo / headband
      px(3, 2, 10, 1, hat.primary);
      px(4, 0, 8, 1, sec);
      px(7, 1, 2, 1, sec);
    } else if (hat.style === 5) {
      // twin horns / antlers
      px(3, 2, 10, 2, hat.primary);
      px(2, 0, 2, 3, sec);
      px(12, 0, 2, 3, sec);
      px(1, 0, 1, 1, sec);
      px(14, 0, 1, 1, sec);
    }
  }
}

export function getCustomizedPlayerCanvas(
  baseCanvas: HTMLCanvasElement,
  classId: ClassId,
  appearance: CharacterAppearance | undefined,
  facingUp = false,
  cacheKeySuffix = ''
): HTMLCanvasElement {
  const norm = normalizeAppearance(appearance);
  if (norm.hat === 0 && norm.body === 0 && norm.feet === 0 && norm.face === 0) {
    return baseCanvas;
  }
  const key = `${classId}_${norm.hat}_${norm.body}_${norm.feet}_${norm.face}_${facingUp ? 'u' : 'd'}_${cacheKeySuffix}_${baseCanvas.width}x${baseCanvas.height}`;
  const existing = canvasCache.get(key);
  if (existing) return existing;

  const off = document.createElement('canvas');
  off.width = baseCanvas.width;
  off.height = baseCanvas.height;
  const ctx = off.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(baseCanvas, 0, 0);
    paintOverlay(ctx, classId, norm, facingUp);
  }
  if (canvasCache.size > 2400) canvasCache.clear();
  canvasCache.set(key, off);
  return off;
}

export function getCustomizedPlayerDataUrl(
  baseCanvas: HTMLCanvasElement,
  classId: ClassId,
  appearance: CharacterAppearance | undefined,
  cacheKeySuffix = ''
): string {
  const norm = normalizeAppearance(appearance);
  const key = `${classId}_${norm.hat}_${norm.body}_${norm.feet}_${norm.face}_${cacheKeySuffix}_${baseCanvas.width}x${baseCanvas.height}`;
  const existing = dataUrlCache.get(key);
  if (existing) return existing;

  const c = getCustomizedPlayerCanvas(baseCanvas, classId, norm, false, cacheKeySuffix);
  const url = c.toDataURL('image/png');
  if (dataUrlCache.size > 1200) dataUrlCache.clear();
  dataUrlCache.set(key, url);
  return url;
}
