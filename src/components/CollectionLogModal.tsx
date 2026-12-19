import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CreditCard,
  GripHorizontal,
  HelpCircle,
  KeyRound,
  Skull,
  Sparkles,
  X,
} from 'lucide-react';
import { getItem, getRareGlowClass } from '../game/items';
import {
  OwnedPetEntry,
  PET_LIST,
  PetCollectionState,
  PetDefinition,
} from '../game/pets';
import { getSpriteBank } from '../game/sprites';
import { useDraggablePanel } from '../hooks/useDraggablePanel';

export const COLLECTION_CRATE_KEY_IDS = [
  'crate_key_cove',
  'crate_key_crypt',
  'crate_key_lair',
  'crate_key_forge',
  'crate_key_sanctum',
] as const;

export const COLLECTION_KEYCARD_IDS = [
  'key_cove',
  'key_crypt',
  'key_lair',
  'key_forge',
  'key_sanctum',
  'raid_key_citadel',
  'raid_key_abyss',
  'raid_key_pantheon',
] as const;

export const COLLECTION_WORLD_BOSSES = [
  {
    id: 'kraken',
    name: 'Abyssal Kraken',
    arena: 'Southern Beach Coast',
    spriteId: 'stamp_boss_kraken',
    accent: '#2dd4bf',
    desc: 'Terror of the deep trenches. Summons tidal tentacles and whirlpool volleys.',
  },
  {
    id: 'iron_golem',
    name: 'Iron Titan Golem',
    arena: 'Highlands Colosseum',
    spriteId: 'stamp_boss_golem',
    accent: '#f59e0b',
    desc: 'Ancient war-engine forged in steel and flame. Shakes the earth with seismic slams.',
  },
  {
    id: 'giant_spider',
    name: 'Brood Queen Arachna',
    arena: 'Darkwood Spider Lair',
    spriteId: 'stamp_boss_spider',
    accent: '#c084fc',
    desc: 'Monarch of the silk abyss. Floods the arena with venom waves and spiderlings.',
  },
] as const;

export function computeCollectionLogSummary(
  petCollection: PetCollectionState,
  ownedPets: OwnedPetEntry[],
  crateKeysFound: string[] = [],
  keycardsFound: string[] = [],
  worldBossKills: Record<string, number> = {}
) {
  const ownedPetIds = new Set(ownedPets.map((p) => p.petId));
  let petEggsFound = 0;
  let petsHatched = 0;
  for (const pet of PET_LIST) {
    const entry = petCollection[pet.id];
    const isHatched = Boolean(entry?.hatchedAtMs) || ownedPetIds.has(pet.id);
    const isFound = isHatched || Boolean(entry?.eggFoundAtMs);
    if (isFound) petEggsFound++;
    if (isHatched) petsHatched++;
  }
  const crateKeySet = new Set(crateKeysFound);
  const crateKeysUnlocked = COLLECTION_CRATE_KEY_IDS.filter((id) => crateKeySet.has(id)).length;
  const keycardSet = new Set(keycardsFound);
  const keycardsUnlocked = COLLECTION_KEYCARD_IDS.filter((id) => keycardSet.has(id)).length;
  const bossesDefeated = COLLECTION_WORLD_BOSSES.filter((b) => (worldBossKills[b.id] ?? 0) > 0).length;

  const totalUnlocked = petsHatched + crateKeysUnlocked + keycardsUnlocked + bossesDefeated;
  const totalSlots =
    PET_LIST.length +
    COLLECTION_CRATE_KEY_IDS.length +
    COLLECTION_KEYCARD_IDS.length +
    COLLECTION_WORLD_BOSSES.length;

  return {
    petEggsFound,
    petsHatched,
    crateKeysUnlocked,
    keycardsUnlocked,
    bossesDefeated,
    totalUnlocked,
    totalSlots,
  };
}

type LogTab = 'pets' | 'crate_keys' | 'keycards' | 'world_bosses';

interface CollectionLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  petCollection: PetCollectionState;
  ownedPets: OwnedPetEntry[];
  crateKeysFound?: string[];
  keycardsFound?: string[];
  worldBossKills?: Record<string, number>;
}

export const CollectionLogModal: React.FC<CollectionLogModalProps> = ({
  isOpen,
  onClose,
  petCollection,
  ownedPets,
  crateKeysFound = [],
  keycardsFound = [],
  worldBossKills = {},
}) => {
  const sprites = useMemo(() => getSpriteBank(), []);
  const [activeTab, setActiveTab] = useState<LogTab>('pets');
  const [selectedPetId, setSelectedPetId] = useState<string>(PET_LIST[0]?.id ?? 'copper_pup');
  const { panelRef, containerStyle, onHeaderMouseDown } = useDraggablePanel(isOpen);

  const ownedPetIds = useMemo(() => new Set(ownedPets.map((p) => p.petId)), [ownedPets]);
  const crateKeySet = useMemo(() => new Set(crateKeysFound), [crateKeysFound]);
  const keycardSet = useMemo(() => new Set(keycardsFound), [keycardsFound]);

  const summary = useMemo(
    () =>
      computeCollectionLogSummary(
        petCollection,
        ownedPets,
        crateKeysFound,
        keycardsFound,
        worldBossKills
      ),
    [petCollection, ownedPets, crateKeysFound, keycardsFound, worldBossKills]
  );

  if (!isOpen) return null;

  const selectedPet: PetDefinition =
    PET_LIST.find((p) => p.id === selectedPetId) ?? PET_LIST[0];
  const selectedEntry = petCollection[selectedPet.id];
  const selectedHatched =
    Boolean(selectedEntry?.hatchedAtMs) || ownedPetIds.has(selectedPet.id);
  const selectedFound = selectedHatched || Boolean(selectedEntry?.eggFoundAtMs);

  return (
    <div
      ref={panelRef}
      style={{
        ...containerStyle,
        contain: 'layout paint style',
        transform: `${containerStyle.transform ?? ''} translateZ(0)`,
      }}
      onMouseDown={(e) => e.stopPropagation()}
      className="fixed z-40 w-[680px] max-w-[calc(100vw-324px)] max-h-[calc(100vh-24px)] bg-[#0c1014] border border-emerald-500/60 shadow-2xl flex flex-col overflow-hidden text-slate-100 select-none"
    >
      {/* Header */}
      <div
        onMouseDown={onHeaderMouseDown}
        title="Click and drag to move window"
        className="flex items-center justify-between px-4 py-2.5 border-b border-emerald-500/35 bg-[#0a1410] cursor-move"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <GripHorizontal className="w-4 h-4 text-emerald-500/70 shrink-0" />
          <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
          <h2 className="text-sm font-mono font-bold tracking-wide text-emerald-300 uppercase">
            Collection Log
          </h2>
          <span className="px-1.5 py-0.5 text-[10px] font-mono bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 tabular-nums">
            {summary.totalUnlocked}/{summary.totalSlots} Collected
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white bg-[#131d19] border border-emerald-900 hover:border-emerald-400 cursor-pointer"
          aria-label="Close Collection Log"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 bg-[#090e0c] border-b border-[#1c2a24]">
        <button
          type="button"
          onClick={() => setActiveTab('pets')}
          className={`px-2.5 py-1 text-[11px] font-mono font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'pets'
              ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
              : 'bg-[#0c1210] border-[#1f3028] text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3 h-3" />
          Pets ({summary.petsHatched}/{PET_LIST.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('crate_keys')}
          className={`px-2.5 py-1 text-[11px] font-mono font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'crate_keys'
              ? 'bg-amber-950/90 border-amber-400 text-amber-200'
              : 'bg-[#0c1210] border-[#1f3028] text-slate-400 hover:text-slate-200'
          }`}
        >
          <KeyRound className="w-3 h-3" />
          Crate Keys ({summary.crateKeysUnlocked}/{COLLECTION_CRATE_KEY_IDS.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('keycards')}
          className={`px-2.5 py-1 text-[11px] font-mono font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'keycards'
              ? 'bg-sky-950/90 border-sky-400 text-sky-200'
              : 'bg-[#0c1210] border-[#1f3028] text-slate-400 hover:text-slate-200'
          }`}
        >
          <CreditCard className="w-3 h-3" />
          Keycards ({summary.keycardsUnlocked}/{COLLECTION_KEYCARD_IDS.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('world_bosses')}
          className={`px-2.5 py-1 text-[11px] font-mono font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'world_bosses'
              ? 'bg-fuchsia-950/90 border-fuchsia-400 text-fuchsia-200'
              : 'bg-[#0c1210] border-[#1f3028] text-slate-400 hover:text-slate-200'
          }`}
        >
          <Skull className="w-3 h-3" />
          World Bosses ({summary.bossesDefeated}/{COLLECTION_WORLD_BOSSES.length})
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
        {activeTab === 'pets' && (
          <>
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>Eggs Found: {summary.petEggsFound}/{PET_LIST.length}</span>
              <span>Grey = Locked · Egg = Found · Pet = Hatched</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {PET_LIST.map((pet) => {
                const entry = petCollection[pet.id];
                const isHatched = Boolean(entry?.hatchedAtMs) || ownedPetIds.has(pet.id);
                const isFound = isHatched || Boolean(entry?.eggFoundAtMs);
                const isSelected = selectedPet.id === pet.id;

                const spriteSrc = isHatched
                  ? sprites.dataUrls[pet.spriteId]
                  : sprites.dataUrls[pet.eggSpriteId];

                const labelText = isHatched
                  ? pet.name
                  : isFound
                  ? pet.eggName
                  : `Mystery (${pet.tierLabel})`;

                return (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => setSelectedPetId(pet.id)}
                    className={`p-2.5 border text-left flex flex-col items-center gap-1.5 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-emerald-950/50 border-emerald-400 ring-1 ring-emerald-400/50'
                        : isHatched
                        ? `bg-[#0e1513] border-[#264237] hover:border-emerald-400/70 ${getRareGlowClass(
                            pet.tier
                          )}`
                        : isFound
                        ? 'bg-[#101419] border-amber-500/45 hover:border-amber-300'
                        : 'bg-[#090c0e] border-[#1c2329] hover:border-slate-600'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[9px] font-mono">
                      <span
                        className={`px-1 border ${
                          isHatched
                            ? 'border-emerald-500/50 text-emerald-300 bg-emerald-950/60'
                            : isFound
                            ? 'border-amber-500/50 text-amber-300 bg-amber-950/50'
                            : 'border-slate-700 text-slate-500 bg-slate-900/60'
                        }`}
                      >
                        {pet.tierLabel}
                      </span>
                      <span
                        className={`font-bold ${
                          isHatched
                            ? 'text-emerald-400'
                            : isFound
                            ? 'text-amber-300'
                            : 'text-slate-600'
                        }`}
                      >
                        {isHatched ? 'HATCHED' : isFound ? 'EGG' : 'LOCKED'}
                      </span>
                    </div>

                    <div className="w-12 h-12 flex items-center justify-center bg-[#070a0b] border border-white/10">
                      {spriteSrc ? (
                        <img
                          src={spriteSrc}
                          alt={labelText}
                          draggable={false}
                          decoding="async"
                          className={`w-9 h-9 pixelated ${
                            isFound ? '' : 'grayscale opacity-30 brightness-50'
                          }`}
                        />
                      ) : (
                        <HelpCircle className="w-6 h-6 text-slate-600" />
                      )}
                    </div>

                    <div
                      className={`text-[10px] font-mono font-bold text-center truncate w-full ${
                        isHatched
                          ? 'text-slate-100'
                          : isFound
                          ? 'text-amber-200'
                          : 'text-slate-500'
                      }`}
                    >
                      {labelText}
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className={`p-3 border flex items-start gap-3 ${
                selectedHatched
                  ? 'bg-[#0b1512] border-emerald-500/45'
                  : selectedFound
                  ? 'bg-[#12110b] border-amber-500/45'
                  : 'bg-[#090b0d] border-[#1f262e]'
              }`}
            >
              <div className="w-14 h-14 bg-[#07090b] border border-white/15 flex items-center justify-center shrink-0">
                <img
                  src={
                    sprites.dataUrls[
                      selectedHatched ? selectedPet.spriteId : selectedPet.eggSpriteId
                    ]
                  }
                  alt={selectedHatched ? selectedPet.name : selectedPet.eggName}
                  draggable={false}
                  className={`w-10 h-10 pixelated ${
                    selectedFound ? '' : 'grayscale opacity-30 brightness-50'
                  }`}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="text-sm font-mono font-bold"
                    style={{
                      color: selectedHatched
                        ? selectedPet.accentColor
                        : selectedFound
                        ? '#fde68a'
                        : '#64748b',
                    }}
                  >
                    {selectedHatched
                      ? selectedPet.name
                      : selectedFound
                      ? selectedPet.eggName
                      : `Undiscovered ${selectedPet.tierLabel} Pet Egg`}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#070a0d] border border-white/15 text-slate-300">
                    Tier {selectedPet.tierLabel} · {selectedPet.incubateLabel} Hatch
                  </span>
                </div>

                {selectedHatched ? (
                  <>
                    <p className="text-xs text-slate-300">{selectedPet.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {selectedPet.perkLines.map((line) => (
                        <span
                          key={line}
                          className="text-[10px] font-mono px-1.5 py-0.5 bg-emerald-950/70 border border-emerald-500/40 text-emerald-200"
                        >
                          {line}
                        </span>
                      ))}
                    </div>
                  </>
                ) : selectedFound ? (
                  <p className="text-xs font-mono text-amber-200/90">
                    You have obtained this egg! Incubate and hatch it in your Homestead Pet Sanctuary to reveal its identity, appearance, and perks.
                  </p>
                ) : (
                  <p className="text-xs font-mono text-slate-400">
                    {selectedPet.rarityHint}. Loot the egg to unlock this slot, then hatch it to reveal what lives inside!
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'crate_keys' && (
          <div className="space-y-3">
            <div className="text-[11px] font-mono text-amber-200/90">
              Toothed Crate Keys open matching Loot Crates inside the Crate Room. Collect all {COLLECTION_CRATE_KEY_IDS.length} tiers!
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {COLLECTION_CRATE_KEY_IDS.map((id) => {
                const item = getItem(id);
                const found = crateKeySet.has(id);
                return (
                  <div
                    key={id}
                    className={`p-3 border flex flex-col items-center gap-2 text-center ${
                      found
                        ? 'bg-[#171209] border-amber-400/70'
                        : 'bg-[#090c0e] border-[#1c2329]'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[9px] font-mono">
                      <span className="text-amber-300/90">CRATE KEY</span>
                      <span className={found ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                        {found ? 'COLLECTED' : 'LOCKED'}
                      </span>
                    </div>
                    <div className="w-14 h-14 bg-[#070a0b] border border-white/10 flex items-center justify-center">
                      {item && sprites.dataUrls[item.spriteId] ? (
                        <img
                          src={sprites.dataUrls[item.spriteId]}
                          alt={item.name}
                          className={`w-10 h-10 pixelated ${
                            found ? '' : 'grayscale opacity-25 brightness-50'
                          }`}
                        />
                      ) : (
                        <KeyRound className="w-6 h-6 text-slate-600" />
                      )}
                    </div>
                    <div className={`text-[11px] font-mono font-bold ${found ? 'text-amber-200' : 'text-slate-500'}`}>
                      {item?.name ?? id}
                    </div>
                    <div className="text-[10px] text-slate-400 line-clamp-2">
                      {item?.description ?? 'Rare toothed key for opening loot crates.'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'keycards' && (
          <div className="space-y-3">
            <div className="text-[11px] font-mono text-sky-200/90">
              High-security Dungeon &amp; Raid Keycards required to unlock portals across the Realm.
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {COLLECTION_KEYCARD_IDS.map((id) => {
                const item = getItem(id);
                const found = keycardSet.has(id);
                const isRaid = id.startsWith('raid_key_');
                return (
                  <div
                    key={id}
                    className={`p-3 border flex flex-col items-center gap-2 text-center ${
                      found
                        ? isRaid
                          ? 'bg-[#1a0b11] border-rose-400/75'
                          : 'bg-[#09131a] border-sky-400/75'
                        : 'bg-[#090c0e] border-[#1c2329]'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between text-[9px] font-mono">
                      <span className={isRaid ? 'text-rose-300' : 'text-sky-300'}>
                        {isRaid ? 'RAID' : 'DUNGEON'}
                      </span>
                      <span className={found ? 'text-emerald-400 font-bold' : 'text-slate-600'}>
                        {found ? 'COLLECTED' : 'LOCKED'}
                      </span>
                    </div>
                    <div className="w-14 h-14 bg-[#070a0b] border border-white/10 flex items-center justify-center">
                      {item && sprites.dataUrls[item.spriteId] ? (
                        <img
                          src={sprites.dataUrls[item.spriteId]}
                          alt={item.name}
                          className={`w-10 h-10 pixelated ${
                            found ? '' : 'grayscale opacity-25 brightness-50'
                          }`}
                        />
                      ) : (
                        <CreditCard className="w-6 h-6 text-slate-600" />
                      )}
                    </div>
                    <div
                      className={`text-[10px] font-mono font-bold leading-tight ${
                        found ? (isRaid ? 'text-rose-200' : 'text-sky-200') : 'text-slate-500'
                      }`}
                    >
                      {item?.name ?? id}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'world_bosses' && (
          <div className="space-y-3">
            <div className="text-[11px] font-mono text-fuchsia-200/90">
              Defeat scheduled World Bosses in their arena to earn permanent victory stamps!
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {COLLECTION_WORLD_BOSSES.map((boss) => {
                const kills = worldBossKills[boss.id] ?? 0;
                const defeated = kills > 0;
                return (
                  <div
                    key={boss.id}
                    className={`relative p-3.5 border flex flex-col items-center gap-2.5 text-center overflow-hidden ${
                      defeated
                        ? 'bg-[#140e1f] border-fuchsia-400/75 shadow-lg'
                        : 'bg-[#090c0e] border-[#1f262e]'
                    }`}
                  >
                    {/* Victory Stamp Overlay */}
                    {defeated && (
                      <div className="pointer-events-none absolute top-2.5 right-2 rotate-12 px-2 py-0.5 border-2 border-red-400 bg-red-950/85 text-[9px] font-mono font-black tracking-widest text-red-200 uppercase shadow">
                        STAMPED ×{kills}
                      </div>
                    )}

                    <div
                      className={`w-24 h-24 bg-[#07090d] border flex items-center justify-center ${
                        defeated ? 'border-fuchsia-400/60' : 'border-white/10'
                      }`}
                    >
                      {sprites.dataUrls[boss.spriteId] ? (
                        <img
                          src={sprites.dataUrls[boss.spriteId]}
                          alt={boss.name}
                          className={`w-20 h-20 pixelated ${
                            defeated ? '' : 'grayscale opacity-30 brightness-50'
                          }`}
                        />
                      ) : (
                        <Skull className="w-10 h-10 text-slate-600" />
                      )}
                    </div>

                    <div>
                      <div
                        className="text-xs font-mono font-bold"
                        style={{ color: defeated ? boss.accent : '#64748b' }}
                      >
                        {boss.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {boss.arena}
                      </div>
                    </div>

                    <p className="text-[10px] text-slate-400 leading-snug">{boss.desc}</p>

                    <div
                      className={`mt-auto w-full py-1 text-[10px] font-mono font-bold border ${
                        defeated
                          ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
                          : 'bg-[#0b0e14] border-slate-700 text-slate-500'
                      }`}
                    >
                      {defeated ? `DEFEATED · ${kills} ${kills === 1 ? 'KILL' : 'KILLS'}` : 'NOT YET DEFEATED'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
