import { CLASSES } from './classes';
import { getItem } from './items';
import {
  CharacterQuestState,
  ClassId,
  EnemyKind,
  EquipmentLoadout,
  ItemDefinition,
  MapId,
  QuestRecord,
  ZoneId,
} from './types';

export const MAX_ACTIVE_QUESTS = 3;
export const TUTORIAL_QUEST_ID = 'tutorial_awakening';
export const TUTORIAL_REGULAR_MOB_COUNT = 30;

export type QuestDifficulty = 'tutorial' | 'easy' | 'medium' | 'hard' | 'world_boss';

export interface QuestObjectiveTracker {
  event: 'kill' | 'chest';
  zones?: ZoneId[];
  enemyKinds?: EnemyKind[];
  dungeonIds?: MapId[];
  requireBoss?: boolean;
  requireElderOrGuard?: boolean;
  requireGod?: boolean;
  chestKinds?: ('world' | 'boss')[];
}

export interface QuestObjectiveDef {
  id: string;
  label: string;
  target: number;
  track?: QuestObjectiveTracker;
}

export type QuestRewardSpec =
  | { kind: 't1_starter_choice'; goldSackId: string }
  | { kind: 'smart_upgrade_and_sack'; difficulty: 'easy' | 'medium' | 'hard'; goldSackId: string }
  | { kind: 'mystery_world_boss' }
  | { kind: 'gold'; amount: number }
  | { kind: 'items'; itemIds: string[] };

export interface QuestDefinition {
  id: string;
  title: string;
  difficulty: QuestDifficulty;
  repeatable?: boolean;
  zoneLabel: string;
  giverNpcId: string;
  giverName: string;
  giverTitle: string;
  turnInNpcId: string;
  turnInName: string;
  turnInTitle: string;
  summary: string;
  introParagraphs: string[];
  acceptButtonLabel: string;
  inProgressParagraphs: string[];
  turnInParagraphs: string[];
  turnInReminder: string;
  claimButtonLabel: string;
  objectives: QuestObjectiveDef[];
  requiredTurnInItemId?: string;
  reward: QuestRewardSpec;
}

export const QUEST_REGISTRY: Record<string, QuestDefinition> = {
  [TUTORIAL_QUEST_ID]: {
    id: TUTORIAL_QUEST_ID,
    title: 'Awakening the Realm',
    difficulty: 'tutorial',
    repeatable: false,
    zoneLabel: 'Tutorial Crypt',
    giverNpcId: 'quest_tutorial_start',
    giverName: 'Elder Rowan',
    giverTitle: 'REALM GUIDE',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Purge all 30 Tutorial Slimes and the Shadow Vanguard to unseal the Sanctum Gate, loot the hidden strongbox, and defeat the Hollow Shadowlord.',
    introParagraphs: [
      'Easy now, traveler. You have crossed into the Realm of Pixelmancers—a land of ancient sanctums, endless riches, and creeping shadow.',
      'Slimes swarm every winding corridor of this Tutorial Crypt, a hidden gold strongbox rests behind cracked stone, and the Shadow Vanguard patrols the northern vault.',
      'The Grand Sanctum Gate at the end of the crypt remains sealed until every Slime and the Shadow Vanguard are slain. Clear the crypt, defeat the Hollow Shadowlord, and report to Commander Vael in the Nexus for your Tier 1 gear and a Mystery Gold Sack.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'You have accepted the trial. Shoot down cracked walls, purge every Slime in the winding alleyways, and defeat the Shadow Vanguard to unlock the Sanctum Gate.',
      'Once the Hollow Shadowlord falls and every objective is complete, enter the south Sanctum Portal and report to Commander Vael in the Nexus.',
    ],
    turnInParagraphs: [
      'By the stars—you actually did it! Word travels fast across the Nexus: the Hollow Shadowlord has fallen, and the crypt passage is free once more.',
      'For centuries the shadows clung to that gateway, turning back fresh recruits before they could ever set foot in the Realm. Today, you broke the seal and opened the road for everyone who follows.',
      'Step forward, hero. Choose one Tier 1 weapon, one Tier 1 armor, and one Tier 1 ability from the Nexus armory—plus a Mystery Gold Sack to kickstart your pouch.',
    ],
    turnInReminder:
      'Complete all objectives inside the Tutorial Crypt first, then return here to claim your Tier 1 gear.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'kill_mobs',
        label: 'Defeat Tutorial Slimes',
        target: TUTORIAL_REGULAR_MOB_COUNT,
      },
      {
        id: 'loot_chest',
        label: 'Loot the Hidden Gold Chest',
        target: 1,
      },
      {
        id: 'kill_elite',
        label: 'Defeat the Shadow Vanguard (Elite)',
        target: 1,
      },
      {
        id: 'kill_boss',
        label: 'Defeat the Hollow Shadowlord',
        target: 1,
      },
    ],
    reward: { kind: 't1_starter_choice', goldSackId: 'gold_sack_small' },
  },

  // ==================== EASY BOUNTIES (5) ====================
  easy_beach_scourge: {
    id: 'easy_beach_scourge',
    title: 'Tides of Plunder',
    difficulty: 'easy',
    repeatable: true,
    zoneLabel: 'Realm Beach',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Drive Beach Pirates and Sand Crabs off the shoreline and pry open a wild Realm Gold Chest.',
    introParagraphs: [
      'Fresh coastal squalls washed ashore more than driftwood, recruit. Brigands and iron-shelled Sand Crabs have claimed the western beaches and fenced off our landing coves.',
      'Push back the raiders along the Realm shoreline and crack open one of their stashed Gold Chests before they ferry the loot out to sea.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Step through the north Realm Portal and follow the outer beaches to hunt Beach Pirates, Sand Crabs, and wild Gold Chests.',
    ],
    turnInParagraphs: [
      'Clean work along the tide line, soldier. Our supply skiffs can moor safely again—take this upgraded equipment piece and a Small Gold Sack.',
    ],
    turnInReminder: 'Finish clearing the Beach raiders and open a Gold Chest in the Realm.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'beach_foes',
        label: 'Defeat Beach Pirates & Crabs',
        target: 45,
        track: { event: 'kill', zones: ['BEACH'], enemyKinds: ['pirate', 'crab'] },
      },
      {
        id: 'beach_chest',
        label: 'Open Realm Gold Chests',
        target: 3,
        track: { event: 'chest', chestKinds: ['world'], zones: ['BEACH', 'LOWLANDS', 'HIGHLANDS', 'FROSTWASTE', 'SUNKEN_MARSH', 'SHATTERED_DESERT', 'VOID_RIFT', 'GODLANDS', 'CELESTIAL_CITADEL'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'easy', goldSackId: 'gold_sack_small' },
  },

  easy_lowland_raiders: {
    id: 'easy_lowland_raiders',
    title: 'Shadows in the Scrub',
    difficulty: 'easy',
    repeatable: true,
    zoneLabel: 'Lowlands',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Scatter Goblin warbands and Hobbit Mages harassing scouts across the Lowlands.',
    introParagraphs: [
      'Look past the beaches and you will find the Lowland scrubland crawling with Goblin ambushers. Worse still, rogue Hobbit Mages have been lending them spark-bolts from the brush.',
      'March inland, thin out their warbands, and let them know the Nexus does not yield territory cheaply.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Sweep the Lowland grasslands just past the Beach ring and defeat Goblins and Hobbit Mages.',
    ],
    turnInParagraphs: [
      'Scouts report the Lowland trails are clear once more. Here—the quartermaster matched this upgrade straight to your loadout, along with a coin pouch.',
    ],
    turnInReminder: 'Defeat 55 Lowland Goblins or Hobbit Mages in the Lowlands.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'lowland_foes',
        label: 'Defeat Lowland Goblins & Mages',
        target: 55,
        track: { event: 'kill', zones: ['LOWLANDS'], enemyKinds: ['goblin', 'mage'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'easy', goldSackId: 'gold_sack_small' },
  },

  easy_cove_bounty: {
    id: 'easy_cove_bounty',
    title: 'Curse of Dread Cove',
    difficulty: 'easy',
    repeatable: true,
    zoneLabel: 'Pirate Cove (Lv 3+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Board the Pirate Cove dungeon, defeat Dread Captain Vance’s deckhands, and claim the Captain’s head.',
    introParagraphs: [
      'Pirate Cove doors have begun surfacing along the Realm coast—and Dread Captain Vance is rallying cutthroats inside his flooded grotto.',
      'Take a Pirate Cove Key, breach his hideout, cut down his deckhands, and put an end to the Captain himself.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Unlock a Pirate Cove door in the Realm beaches using a Pirate Cove Keycard and defeat Dread Captain Vance.',
    ],
    turnInParagraphs: [
      'Vance’s banner lies in the bilgewater! The Nexus armory owes you one—claim your tailored gear upgrade and Mystery Gold Sack.',
    ],
    turnInReminder: 'Clear 24 Cove Cutthroats and defeat Dread Captain Vance inside Pirate Cove.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'cove_crew',
        label: 'Defeat Cove Deckhands',
        target: 24,
        track: { event: 'kill', dungeonIds: ['DUNGEON_COVE'], enemyKinds: ['cove_deckhand'] },
      },
      {
        id: 'cove_boss',
        label: 'Defeat Dread Captain Vance',
        target: 1,
        track: { event: 'kill', dungeonIds: ['DUNGEON_COVE'], requireBoss: true },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'easy', goldSackId: 'gold_sack_small' },
  },

  easy_bone_patrol: {
    id: 'easy_bone_patrol',
    title: 'Bones Beneath the Turf',
    difficulty: 'easy',
    repeatable: true,
    zoneLabel: 'Lowlands & Crypt',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Break Lowland raiders and shatter the skeletal vanguard rising inside the Undead Crypt.',
    introParagraphs: [
      'Grave chill has been seeping up from Undead Crypt doors while Lowland marauders keep our sentries pinned above ground.',
      'Strike at both fronts: crush the Lowland skirmishers and venture into an Undead Crypt to rattle a few skeleton patrols.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Defeat Lowland enemies above ground and Crypt Skeletons inside the Undead Crypt dungeon.',
    ],
    turnInParagraphs: [
      'That should keep the bone-rattlers quiet for a spell. Take this upgraded piece for your kit and a Small Gold Sack.',
    ],
    turnInReminder: 'Defeat 40 Lowland enemies and 20 Crypt Skeletons.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'lowland_mix',
        label: 'Defeat Lowland Foes',
        target: 40,
        track: { event: 'kill', zones: ['LOWLANDS'] },
      },
      {
        id: 'crypt_skellies',
        label: 'Defeat Crypt Skeletons',
        target: 20,
        track: { event: 'kill', enemyKinds: ['crypt_skeleton'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'easy', goldSackId: 'gold_sack_small' },
  },

  easy_crypt_reckoning: {
    id: 'easy_crypt_reckoning',
    title: 'Silence the Archlich',
    difficulty: 'easy',
    repeatable: true,
    zoneLabel: 'Undead Crypt (Lv 7+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'March into the Undead Crypt, purge its risen guards, and destroy Archlich Malakor.',
    introParagraphs: [
      'Deep below the Lowlands, Archlich Malakor weaves phylactery wards that raise fallen warriors faster than our patrols can bury them.',
      'Bring a Crypt Key, shatter his bone guard, and silence the Archlich before his legion spills onto the plains.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Enter the Undead Crypt dungeon in the Lowlands, defeat 10 Crypt Skeletons, and vanquish Archlich Malakor.',
    ],
    turnInParagraphs: [
      'Malakor’s phylactery is dust! You’ve earned a proper promotion from the armory—along with a Mystery Gold Sack.',
    ],
    turnInReminder: 'Defeat 30 Crypt Skeletons and Archlich Malakor inside Undead Crypt.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'crypt_guards',
        label: 'Defeat Crypt Skeletons',
        target: 30,
        track: { event: 'kill', dungeonIds: ['DUNGEON_CRYPT'], enemyKinds: ['crypt_skeleton'] },
      },
      {
        id: 'crypt_boss',
        label: 'Defeat Archlich Malakor',
        target: 1,
        track: { event: 'kill', dungeonIds: ['DUNGEON_CRYPT'], requireBoss: true },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'easy', goldSackId: 'gold_sack_small' },
  },

  // ==================== MEDIUM BOUNTIES (5) ====================
  med_highland_titans: {
    id: 'med_highland_titans',
    title: 'Wrath of the Highlands',
    difficulty: 'medium',
    repeatable: true,
    zoneLabel: 'Highlands',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Cull Highland Ents and Minotaur Brutes in the rocky crags and recover two Realm Gold Chests.',
    introParagraphs: [
      'Beyond the green Lowlands rise the Highland ridges, where ancient Ents and Minotaur Brutes smash any scout foolish enough to wander off the trail.',
      'Push deep into the Highlands, break their front line, and liberate two stashed Realm Gold Chests along the way.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Hunt Highland Ents and Minotaur Brutes in the Highlands and open 2 wild Realm Gold Chests.',
    ],
    turnInParagraphs: [
      'Even the Minotaurs couldn’t hold that ridge against you. Here is a sharp armor-grade upgrade and a Gilded Gold Sack.',
    ],
    turnInReminder: 'Defeat 60 Highland Ents/Minotaurs and open 4 Realm Gold Chests.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'highland_mobs',
        label: 'Defeat Highland Ents & Minotaurs',
        target: 60,
        track: { event: 'kill', zones: ['HIGHLANDS'], enemyKinds: ['ent', 'minotaur'] },
      },
      {
        id: 'highland_chests',
        label: 'Open Realm Gold Chests',
        target: 4,
        track: { event: 'chest', chestKinds: ['world'], zones: ['BEACH', 'LOWLANDS', 'HIGHLANDS', 'FROSTWASTE', 'SUNKEN_MARSH', 'SHATTERED_DESERT', 'VOID_RIFT', 'GODLANDS', 'CELESTIAL_CITADEL'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'medium', goldSackId: 'gold_sack_medium' },
  },

  med_venom_brood: {
    id: 'med_venom_brood',
    title: 'Webs of the Broodmother',
    difficulty: 'medium',
    repeatable: true,
    zoneLabel: 'Venomous Lair (Lv 11+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Descend into the Venomous Lair, clear the spider nests, and slay the Broodmother.',
    introParagraphs: [
      'Silk-choked caverns have opened beneath the Highlands—the Venomous Lair. Its Broodmother floods the tunnels with venom bolts and paralyzing webs.',
      'Burn through her brood inside the dungeon and put down the Broodmother before her hatchlings overrun the ridge.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Enter Venomous Lair in the Highlands, defeat 10 Lair Spiders, and slay the Broodmother.',
    ],
    turnInParagraphs: [
      'Not many heroes return from the silk halls smelling only of victory. Take this forged upgrade and Gilded Gold Sack.',
    ],
    turnInReminder: 'Defeat 30 Lair Spiders and the Broodmother inside Venomous Lair.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'lair_spiders',
        label: 'Defeat Lair Spiders',
        target: 30,
        track: { event: 'kill', dungeonIds: ['DUNGEON_LAIR'], enemyKinds: ['lair_spider'] },
      },
      {
        id: 'lair_boss',
        label: 'Defeat the Broodmother',
        target: 1,
        track: { event: 'kill', dungeonIds: ['DUNGEON_LAIR'], requireBoss: true },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'medium', goldSackId: 'gold_sack_medium' },
  },

  med_elder_bounty: {
    id: 'med_elder_bounty',
    title: 'Hunt the Elders',
    difficulty: 'medium',
    repeatable: true,
    zoneLabel: 'Highlands / Godlands',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Track down towering Elder beasts and Fortress Guardians across the Highlands and outer Godlands.',
    introParagraphs: [
      'Every pack in the outer wilds rallies behind colossal Elder monsters—ancient, armored, and brimming with rare relics.',
      'Topple three Elder or Fortress Guardians across the Highlands or Godlands and cut down a dozen of their lesser kin.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Slay 3 Elder monsters or Fortress Guardians and 12 Highland or Godlands enemies.',
    ],
    turnInParagraphs: [
      'Even the oldest horrors in the wilds bleed when pressed hard enough. Claim your smart gear upgrade and Gilded Gold Sack.',
    ],
    turnInReminder: 'Slay 8 Elders/Fortress Guards and 50 outer wilds foes.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'elders_slain',
        label: 'Defeat Elder Beasts / Guardians',
        target: 8,
        track: { event: 'kill', zones: ['HIGHLANDS', 'FROSTWASTE', 'SUNKEN_MARSH', 'SHATTERED_DESERT', 'VOID_RIFT', 'GODLANDS', 'CELESTIAL_CITADEL'], requireElderOrGuard: true },
      },
      {
        id: 'wild_kin',
        label: 'Defeat Wild Zone Foes',
        target: 50,
        track: { event: 'kill', zones: ['HIGHLANDS', 'FROSTWASTE', 'SUNKEN_MARSH', 'SHATTERED_DESERT', 'VOID_RIFT', 'GODLANDS', 'CELESTIAL_CITADEL'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'medium', goldSackId: 'gold_sack_medium' },
  },

  med_forge_crucible: {
    id: 'med_forge_crucible',
    title: 'Embers of the Forge',
    difficulty: 'medium',
    repeatable: true,
    zoneLabel: 'Molten Forge (Lv 15+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Breach the Molten Forge, dismantle its iron sentries, and shatter the Forge Colossus.',
    introParagraphs: [
      'Along the obsidian border, magma vents feed the Molten Forge. Living iron golems march off its anvils under the command of the Forge Colossus.',
      'Cool their furnace with steel and spellfire, and claim the Colossus’s core.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Unlock a Molten Forge door, defeat 10 Forge Golems, and destroy the Forge Colossus.',
    ],
    turnInParagraphs: [
      'The anvils have gone cold at last! Take your next-tier gear upgrade and a heavy Gilded Gold Sack from the quartermaster.',
    ],
    turnInReminder: 'Defeat 30 Forge Golems and the Forge Colossus inside Molten Forge.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'forge_golems',
        label: 'Defeat Forge Golems',
        target: 30,
        track: { event: 'kill', dungeonIds: ['DUNGEON_FORGE'], enemyKinds: ['forge_golem'] },
      },
      {
        id: 'forge_boss',
        label: 'Defeat the Forge Colossus',
        target: 1,
        track: { event: 'kill', dungeonIds: ['DUNGEON_FORGE'], requireBoss: true },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'medium', goldSackId: 'gold_sack_medium' },
  },

  med_dungeon_delver: {
    id: 'med_dungeon_delver',
    title: 'Relics of the Deep',
    difficulty: 'medium',
    repeatable: true,
    zoneLabel: 'Any Realm Dungeon',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Defeat 2 Dungeon Bosses across the Realm and crack open their Boss Altar Chests.',
    introParagraphs: [
      'Whether you favor the Pirate Cove, Undead Crypt, Venomous Lair, or Molten Forge, every Dungeon Boss locks an ancient treasure chest upon their altar.',
      'Bring down any two Dungeon Bosses and pry open their Boss Chests to keep our Nexus coffers stocked.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Clear any 2 Realm Dungeons and open the Boss Chest spawned at each boss altar.',
    ],
    turnInParagraphs: [
      'Two vaults cracked open in a single run—now that is veteran work. Enjoy your tailored upgrade and Gilded Gold Sack.',
    ],
    turnInReminder: 'Defeat 2 Dungeon Bosses and open 2 Boss Chests.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'any_dungeon_boss',
        label: 'Defeat Dungeon Bosses',
        target: 2,
        track: {
          event: 'kill',
          requireBoss: true,
          dungeonIds: [
            'DUNGEON_COVE',
            'DUNGEON_CRYPT',
            'DUNGEON_LAIR',
            'DUNGEON_FORGE',
            'DUNGEON_SANCTUM',
          ],
        },
      },
      {
        id: 'boss_chests',
        label: 'Open Boss Altar Chests',
        target: 2,
        track: { event: 'chest', chestKinds: ['boss'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'medium', goldSackId: 'gold_sack_medium' },
  },

  // ==================== HARD BOUNTIES (4) ====================
  hard_godlands_purge: {
    id: 'hard_godlands_purge',
    title: 'Shatter the Pantheon',
    difficulty: 'hard',
    repeatable: true,
    zoneLabel: 'Godlands',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Enter the deadly Godlands plains, destroy 20 Gods, and strike down 3 Elder Gods or Fortress Guards.',
    introParagraphs: [
      'At the heart of the Realm lies the scorched Godlands—where Medusas, Beholders, and Ghost Gods rain lethal volleys without mercy.',
      'Only champions of the Nexus dare hold that ground. Shatter twenty Gods and cut down three Elder Gods or Fortress Guardians.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Battle inside the central Godlands to defeat 20 Gods and 3 Elder Gods or Fortress Guardians.',
    ],
    turnInParagraphs: [
      'You walked into a storm of divine bullet-hell and came back standing tall. Claim this high-tier upgrade and a Royal Treasury Sack.',
    ],
    turnInReminder: 'Slay 75 Godlands Gods and 10 Elder Gods or Fortress Guardians.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'gods_killed',
        label: 'Defeat Godlands Gods',
        target: 75,
        track: { event: 'kill', zones: ['GODLANDS'], requireGod: true },
      },
      {
        id: 'god_elders',
        label: 'Defeat Elder Gods / Fortress Guards',
        target: 10,
        track: { event: 'kill', zones: ['GODLANDS'], requireElderOrGuard: true },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'hard', goldSackId: 'gold_sack_large' },
  },

  hard_sanctum_trial: {
    id: 'hard_sanctum_trial',
    title: 'Ascension of the Archon',
    difficulty: 'hard',
    repeatable: true,
    zoneLabel: 'Astral Sanctum (Lv 18+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Storm the Astral Sanctum, banish the Sanctum Archon, and loot the Sanctum Boss Chest.',
    introParagraphs: [
      'High within the starlit vault of the Astral Sanctum, the Sanctum Archon bends astral beams and summons relentless acolytes.',
      'Purge his choir, bring down the Archon himself, and open his Boss Chest to earn our finest treasury bounty.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Enter Astral Sanctum, defeat 12 Sanctum Acolytes, slay the Sanctum Archon, and open the Boss Chest.',
    ],
    turnInParagraphs: [
      'Starlight itself bows to your resolve, champion. Take this top-tier gear upgrade and a Royal Treasury Sack.',
    ],
    turnInReminder: 'Clear Astral Sanctum, slay Sanctum Archon, and open the Boss Chest.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'sanctum_mobs',
        label: 'Defeat Sanctum Acolytes',
        target: 36,
        track: { event: 'kill', dungeonIds: ['DUNGEON_SANCTUM'], enemyKinds: ['sanctum_acolyte'] },
      },
      {
        id: 'sanctum_boss',
        label: 'Defeat the Sanctum Archon',
        target: 1,
        track: { event: 'kill', dungeonIds: ['DUNGEON_SANCTUM'], requireBoss: true },
      },
      {
        id: 'sanctum_chest',
        label: 'Open the Boss Altar Chest',
        target: 1,
        track: { event: 'chest', chestKinds: ['boss'], dungeonIds: ['DUNGEON_SANCTUM'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'hard', goldSackId: 'gold_sack_large' },
  },

  hard_citadel_siege: {
    id: 'hard_citadel_siege',
    title: 'Fall of the Crimson Citadel',
    difficulty: 'hard',
    repeatable: true,
    zoneLabel: 'Crimson Citadel Raid',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Invade the Crimson Citadel Raid, slay its Crimson Guards, and defeat the Crimson Overlord.',
    introParagraphs: [
      'The Crimson Overlord watches from his citadel throne, shielded by elite Crimson Guards who crush solo wanderers in seconds.',
      'Assemble allies—or test your finest endgame build—to breach the Raid door and overthrow the Crimson Overlord.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Enter the Crimson Citadel Raid using a Citadel Raid Keycard, slay 30 Crimson Guards, and defeat the Crimson Overlord.',
    ],
    turnInParagraphs: [
      'The Crimson banners are in ashes! A hero of your stature deserves nothing less than our highest armory upgrade and a Royal Treasury Sack.',
    ],
    turnInReminder: 'Defeat 30 Crimson Guards and the Crimson Overlord inside Crimson Citadel.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'citadel_guards',
        label: 'Defeat Crimson Guards',
        target: 30,
        track: { event: 'kill', dungeonIds: ['RAID_CITADEL'], enemyKinds: ['raid_crimson_guard'] },
      },
      {
        id: 'citadel_boss',
        label: 'Defeat the Crimson Overlord',
        target: 1,
        track: { event: 'kill', dungeonIds: ['RAID_CITADEL'], requireBoss: true },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'hard', goldSackId: 'gold_sack_large' },
  },

  hard_champion_expedition: {
    id: 'hard_champion_expedition',
    title: 'Conqueror of the Realm',
    difficulty: 'hard',
    repeatable: true,
    zoneLabel: 'Godlands & End Dungeons',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary:
      'Slay 15 Godlands Gods and defeat 2 endgame Dungeon or Raid Bosses (Molten Forge, Astral Sanctum, or Crimson Citadel).',
    introParagraphs: [
      'Every corner of the Realm whispers your name—now prove there is no stronghold left you cannot conquer.',
      'Cull fifteen Gods across the obsidian plains and topple two endgame bosses inside the Molten Forge, Astral Sanctum, or Crimson Citadel.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Defeat 15 Godlands Gods and 2 bosses inside Molten Forge, Astral Sanctum, or Crimson Citadel.',
    ],
    turnInParagraphs: [
      'Unstoppable. Take this bespoke endgame upgrade and a Royal Treasury Sack stamped with the Nexus seal.',
    ],
    turnInReminder: 'Slay 65 Godlands Gods and 3 Forge/Sanctum/Citadel bosses.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'champ_gods',
        label: 'Defeat Godlands Gods',
        target: 65,
        track: { event: 'kill', zones: ['GODLANDS'], requireGod: true },
      },
      {
        id: 'champ_bosses',
        label: 'Defeat Forge/Sanctum/Raid Bosses',
        target: 3,
        track: {
          event: 'kill',
          requireBoss: true,
          dungeonIds: ['DUNGEON_FORGE', 'DUNGEON_SANCTUM', 'RAID_CITADEL'],
        },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'hard', goldSackId: 'gold_sack_large' },
  },

  // ==================== 5 NEW ZONE EXPANSION QUESTS ====================
  med_frostwaste_cull: {
    id: 'med_frostwaste_cull',
    title: 'Break the Frostline',
    difficulty: 'medium',
    repeatable: true,
    zoneLabel: 'Frostwaste (Lv 11+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary: 'Push into the glacial Frostwaste tundra and shatter 55 Frost Stalkers and Ice Golems.',
    introParagraphs: [
      'A bitter front has crept inward past the Highlands. The Frostwaste swarms with agile Frost Stalkers and hulking Ice Golems guarding frozen relics.',
      'Carve a path through the blizzard and thin their ranks before they chill the Realm trade routes.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Travel past the Highlands into the Frostwaste tundra and defeat 55 Frost Stalkers or Ice Golems.',
    ],
    turnInParagraphs: [
      'You survived the biting gales and cracked their glacial line. Take this forged upgrade and Gilded Gold Sack.',
    ],
    turnInReminder: 'Defeat 55 Frost Stalkers or Ice Golems in the Frostwaste.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'frost_mobs',
        label: 'Defeat Frost Stalkers & Ice Golems',
        target: 55,
        track: { event: 'kill', zones: ['FROSTWASTE'], enemyKinds: ['frost_stalker', 'ice_golem'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'medium', goldSackId: 'gold_sack_medium' },
  },

  med_marsh_purge: {
    id: 'med_marsh_purge',
    title: 'Venom of the Sunken Marsh',
    difficulty: 'medium',
    repeatable: true,
    zoneLabel: 'Sunken Marsh (Lv 13+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary: 'Cull 60 Bog Hydras and Plague Shamans festering deep inside the Sunken Marsh.',
    introParagraphs: [
      'Beyond the ice shelf lies the fetid Sunken Marsh, where multi-headed Bog Hydras and Plague Shamans brew choking miasma.',
      'Wipe out sixty of their foul brood and reclaim the drowned causeways.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Venture into the Sunken Marsh past the Frostwaste and slay 60 Bog Hydras or Plague Shamans.',
    ],
    turnInParagraphs: [
      'The toxic fog is lifting thanks to your steel. Claim this tailored upgrade and Gilded Gold Sack.',
    ],
    turnInReminder: 'Defeat 60 Bog Hydras or Plague Shamans in the Sunken Marsh.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'marsh_mobs',
        label: 'Defeat Bog Hydras & Plague Shamans',
        target: 60,
        track: { event: 'kill', zones: ['SUNKEN_MARSH'], enemyKinds: ['bog_hydra', 'plague_shaman'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'medium', goldSackId: 'gold_sack_medium' },
  },

  hard_desert_scourge: {
    id: 'hard_desert_scourge',
    title: 'Sands of Scorched Bone',
    difficulty: 'hard',
    repeatable: true,
    zoneLabel: 'Shattered Desert (Lv 15+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary: 'Crush 65 Dune Scorpions and Sun Scarabs prowling the blistering Shattered Desert.',
    introParagraphs: [
      'Relentless solar heat bakes the Shattered Desert, home to chitinous Dune Scorpions and radiant Sun Scarabs.',
      'Clear sixty-five of these armored terrors and return with proof of your endurance.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'March into the Shattered Desert and slay 65 Dune Scorpions or Sun Scarabs.',
    ],
    turnInParagraphs: [
      'Not even the blazing sun could slow you down. Take this high-tier upgrade and a Royal Treasury Sack.',
    ],
    turnInReminder: 'Defeat 65 Dune Scorpions or Sun Scarabs in the Shattered Desert.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'desert_mobs',
        label: 'Defeat Dune Scorpions & Sun Scarabs',
        target: 65,
        track: { event: 'kill', zones: ['SHATTERED_DESERT'], enemyKinds: ['dune_scorpion', 'sun_scarab'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'hard', goldSackId: 'gold_sack_large' },
  },

  hard_void_rift_seal: {
    id: 'hard_void_rift_seal',
    title: 'Silence the Void Rift',
    difficulty: 'hard',
    repeatable: true,
    zoneLabel: 'Void Rift (Lv 17+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary: 'Push back the astral incursion by defeating 70 Void Weavers and Rift Horrors.',
    introParagraphs: [
      'Reality tears open inside the Void Rift! Twisted Void Weavers and nightmarish Rift Horrors spill from the fracture.',
      'Hold the perimeter and banish seventy of these extradimensional predators back into nothingness.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Enter the violet Void Rift bordering the Godlands and defeat 70 Void Weavers or Rift Horrors.',
    ],
    turnInParagraphs: [
      'The rift stabilizes—for now. Accept this elite equipment upgrade and Royal Treasury Sack.',
    ],
    turnInReminder: 'Defeat 70 Void Weavers or Rift Horrors inside the Void Rift.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'void_mobs',
        label: 'Defeat Void Weavers & Rift Horrors',
        target: 70,
        track: { event: 'kill', zones: ['VOID_RIFT'], enemyKinds: ['void_weaver', 'rift_horror'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'hard', goldSackId: 'gold_sack_large' },
  },

  hard_celestial_ascension: {
    id: 'hard_celestial_ascension',
    title: 'Fall of the Celestial Citadel',
    difficulty: 'hard',
    repeatable: true,
    zoneLabel: 'Celestial Citadel (Lv 20+)',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary: 'Storm the golden heart of the Realm and defeat 80 Seraph Knights and Solar Titans.',
    introParagraphs: [
      'At the very center of the Realm gleams the Celestial Citadel—guarded by radiant Seraph Knights and colossal Solar Titans.',
      'Only the mightiest legends dare set foot upon its starlit marble. Topple eighty guardians to prove your supremacy.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Breach the central Celestial Citadel core and slay 80 Seraph Knights or Solar Titans.',
    ],
    turnInParagraphs: [
      'The heavens themselves kneel before your blade! Claim your bespoke upgrade and a Royal Treasury Sack.',
    ],
    turnInReminder: 'Defeat 80 Seraph Knights or Solar Titans inside the Celestial Citadel.',
    claimButtonLabel: 'Claim Reward',
    objectives: [
      {
        id: 'celestial_mobs',
        label: 'Defeat Seraph Knights & Solar Titans',
        target: 80,
        track: { event: 'kill', zones: ['CELESTIAL_CITADEL'], enemyKinds: ['seraph_knight', 'solar_titan'] },
      },
    ],
    reward: { kind: 'smart_upgrade_and_sack', difficulty: 'hard', goldSackId: 'gold_sack_large' },
  },

  // ==================== WORLD BOSS QUESTS (HIDDEN MYSTERY REWARD) ====================
  wb_slay_kraken: {
    id: 'wb_slay_kraken',
    title: 'Depths of the Abyssal Kraken',
    difficulty: 'world_boss',
    repeatable: true,
    zoneLabel: 'World Boss Arena',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary: 'Slay the Abyssal Kraken, loot a Kraken Tentacle from its spoils, and turn it in to Commander Vael.',
    introParagraphs: [
      'When the World Boss horn echoes across the Nexus, an ancient terror rises beneath the waves.',
      'Vanquish the Abyssal Kraken, claim a severed Kraken Tentacle trophy, and deliver it to me for a sealed, mysterious World Boss bounty.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Defeat the Abyssal Kraken inside its arena, loot the Kraken Tentacle trophy, and return to Commander Vael.',
    ],
    turnInParagraphs: [
      'You brought back its very tentacle! Break open your mystery World Boss reward!',
    ],
    turnInReminder: 'Defeat the Abyssal Kraken and bring a Kraken Tentacle in your bag to Commander Vael.',
    claimButtonLabel: 'Turn In & Reveal Reward',
    requiredTurnInItemId: 'trophy_kraken_tentacle',
    objectives: [
      {
        id: 'wb_kraken',
        label: 'Defeat the Abyssal Kraken',
        target: 1,
        track: { event: 'kill', enemyKinds: ['world_boss_kraken'] },
      },
      {
        id: 'wb_kraken_trophy',
        label: 'Bring Kraken Tentacle (Drop)',
        target: 1,
      },
    ],
    reward: { kind: 'mystery_world_boss' },
  },

  wb_slay_golem: {
    id: 'wb_slay_golem',
    title: 'Shatter the Iron Titan',
    difficulty: 'world_boss',
    repeatable: true,
    zoneLabel: 'World Boss Arena',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary: 'Topple the Iron Titan Golem, loot its metal Iron Golem Head, and turn it in to Commander Vael.',
    introParagraphs: [
      'Seismic shockwaves signal the awakening of the Iron Titan Golem inside the colosseum.',
      'Shatter its core, loot its heavy Iron Golem Head as proof, and return to claim a sealed World Boss reward.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Defeat the Iron Titan Golem, loot the Iron Golem Head trophy, and deliver it to Commander Vael.',
    ],
    turnInParagraphs: [
      'Steel bows before you—its head rests in your hands! Open your surprise World Boss reward!',
    ],
    turnInReminder: 'Defeat the Iron Titan Golem and bring an Iron Golem Head in your bag to Commander Vael.',
    claimButtonLabel: 'Turn In & Reveal Reward',
    requiredTurnInItemId: 'trophy_golem_head',
    objectives: [
      {
        id: 'wb_golem',
        label: 'Defeat the Iron Titan Golem',
        target: 1,
        track: { event: 'kill', enemyKinds: ['world_boss_golem'] },
      },
      {
        id: 'wb_golem_trophy',
        label: 'Bring Iron Golem Head (Drop)',
        target: 1,
      },
    ],
    reward: { kind: 'mystery_world_boss' },
  },

  wb_slay_spider: {
    id: 'wb_slay_spider',
    title: 'Exterminate the Brood Queen',
    difficulty: 'world_boss',
    repeatable: true,
    zoneLabel: 'World Boss Arena',
    giverNpcId: 'quest_nexus_turnin',
    giverName: 'Commander Vael',
    giverTitle: 'NEXUS COMMANDER',
    turnInNpcId: 'quest_nexus_turnin',
    turnInName: 'Commander Vael',
    turnInTitle: 'NEXUS COMMANDER',
    summary: 'Slay Brood Queen Arachna, loot a Giant Spider Eye, and deliver it to Commander Vael.',
    introParagraphs: [
      'A web of nightmare spreads across the arena whenever the Brood Queen Spider emerges.',
      'Cut her down, bring back a Giant Spider Eye from her corpse, and earn a sealed mystery reward.',
    ],
    acceptButtonLabel: 'Accept Quest',
    inProgressParagraphs: [
      'Slay the Brood Queen Spider, loot the Giant Spider Eye trophy, and return to Commander Vael.',
    ],
    turnInParagraphs: [
      'Her eye gleams with defeat! Unseal your surprise World Boss reward!',
    ],
    turnInReminder: 'Defeat the Brood Queen Spider and bring a Giant Spider Eye in your bag to Commander Vael.',
    claimButtonLabel: 'Turn In & Reveal Reward',
    requiredTurnInItemId: 'trophy_spider_eye',
    objectives: [
      {
        id: 'wb_spider',
        label: 'Defeat the Brood Queen Spider',
        target: 1,
        track: { event: 'kill', enemyKinds: ['world_boss_spider'] },
      },
      {
        id: 'wb_spider_trophy',
        label: 'Bring Giant Spider Eye (Drop)',
        target: 1,
      },
    ],
    reward: { kind: 'mystery_world_boss' },
  },
};

export const POST_TUTORIAL_QUEST_POOL: QuestDefinition[] = Object.values(QUEST_REGISTRY).filter(
  (q) => q.id !== TUTORIAL_QUEST_ID
);

export const T1_WEAPON_IDS = ['staff_t1', 'bow_t1', 'sword_t1', 'wand_t1', 'dagger_t1'] as const;
export const T1_ARMOR_IDS = ['robe_t1', 'leather_t1', 'heavy_t1'] as const;
export const T1_ABILITY_IDS = [
  'spell_t1',
  'quiver_t1',
  'shield_t1',
  'tome_t1',
  'cloak_t1',
  'skull_t1',
] as const;

export function getT1WeaponChoices(): ItemDefinition[] {
  return T1_WEAPON_IDS.map((id) => getItem(id)).filter((i): i is ItemDefinition => Boolean(i));
}

export function getT1ArmorChoices(): ItemDefinition[] {
  return T1_ARMOR_IDS.map((id) => getItem(id)).filter((i): i is ItemDefinition => Boolean(i));
}

export function getT1AbilityChoices(): ItemDefinition[] {
  return T1_ABILITY_IDS.map((id) => getItem(id)).filter((i): i is ItemDefinition => Boolean(i));
}

export function getDefaultT1ChoicesForClass(classId: ClassId): {
  weaponId: string;
  armorId: string;
  abilityId: string;
} {
  const cls = CLASSES[classId];
  const weapon = getT1WeaponChoices().find((it) => it.weaponKind === cls.weaponKind);
  const armor = getT1ArmorChoices().find((it) => it.armorKind === cls.armorKind);
  const ability = getT1AbilityChoices().find((it) => it.abilityKind === cls.abilityKind);
  return {
    weaponId: weapon?.id ?? T1_WEAPON_IDS[0],
    armorId: armor?.id ?? T1_ARMOR_IDS[0],
    abilityId: ability?.id ?? T1_ABILITY_IDS[0],
  };
}

// ==================== LEVEL-SCALED 3-OPTION QUEST SELECTION ====================

export function getOfferedQuestsForPlayer(
  level: number,
  prestiged: boolean,
  questState: CharacterQuestState
): QuestDefinition[] {
  const effectiveLevel = prestiged ? Math.max(level, 18) : level;
  let slots: Array<'easy' | 'medium' | 'hard' | 'world_boss'>;
  if (effectiveLevel <= 6) {
    slots = ['easy', 'easy', 'easy'];
  } else if (effectiveLevel <= 10) {
    slots = ['easy', 'medium', 'medium'];
  } else if (effectiveLevel <= 14) {
    slots = ['medium', 'medium', 'hard'];
  } else {
    slots = ['medium', 'hard', 'hard'];
  }

  const activeIds = new Set(questState.active.map((q) => q.questId));
  const seed = Math.max(0, questState.repeatCount ?? 0);

  // World Boss contracts are genuinely RARE (~8% chance) and never offered immediately off Tutorial Island
  if (seed >= 1) {
    const hash = Math.abs(Math.imul(seed * 31 + 17, 2654435761) ^ Math.imul(questState.completedIds.length + effectiveLevel, 1597334677)) >>> 0;
    if ((hash % 100) < 8) {
      slots[2] = 'world_boss';
    }
  }

  const chosen: QuestDefinition[] = [];
  const chosenIds = new Set<string>();

  const pickFromDifficulty = (
    diff: 'easy' | 'medium' | 'hard' | 'world_boss',
    slotIdx: number
  ): QuestDefinition | null => {
    const pool = POST_TUTORIAL_QUEST_POOL.filter(
      (q) => q.difficulty === diff && !activeIds.has(q.id) && !chosenIds.has(q.id)
    );
    if (pool.length === 0) return null;
    const idx = (seed + slotIdx) % pool.length;
    return pool[idx];
  };

  slots.forEach((diff, slotIdx) => {
    let pick = pickFromDifficulty(diff, slotIdx);
    if (!pick) {
      // Fallback to any non-active quest if a pool happens to be filled by active slots
      const fallback = POST_TUTORIAL_QUEST_POOL.filter(
        (q) => !activeIds.has(q.id) && !chosenIds.has(q.id)
      );
      if (fallback.length > 0) {
        pick = fallback[(seed + slotIdx) % fallback.length];
      }
    }
    if (pick) {
      chosen.push(pick);
      chosenIds.add(pick.id);
    }
  });

  return chosen;
}

export function rollMysteryWorldBossReward(classId: ClassId, equipment: EquipmentLoadout): {
  items: ItemDefinition[];
  goldBonus: number;
  label: string;
} {
  const roll = Math.random();
  const items: ItemDefinition[] = [];
  const sack = getItem('gold_sack_large');
  const upgrade = computeSmartGearUpgradeReward(classId, equipment, 'hard');

  if (roll < 0.12) {
    // Jackpot: Rare Crate Key + Raid Keycard + Large Gold Sack + Smart Upgrade
    const crateKeys = ['crate_key_cove', 'crate_key_crypt', 'crate_key_lair', 'crate_key_forge', 'crate_key_sanctum'];
    const ck = getItem(crateKeys[Math.floor(Math.random() * crateKeys.length)]);
    const rk = getItem('raid_key_citadel');
    if (ck) items.push(ck);
    if (rk) items.push(rk);
    if (sack) items.push(sack);
    items.push(upgrade.rewardItem);
    return { items, goldBonus: 450, label: 'JACKPOT! Raid Keycard + Crate Key + Upgrade!' };
  }
  if (roll < 0.35) {
    // Keycard bundle + Gold Sack
    const keycards = ['key_lair', 'key_forge', 'key_sanctum', 'raid_key_citadel'];
    const k1 = getItem(keycards[Math.floor(Math.random() * keycards.length)]);
    const ck = getItem(['crate_key_lair', 'crate_key_forge', 'crate_key_sanctum'][Math.floor(Math.random() * 3)]);
    if (k1) items.push(k1);
    if (ck) items.push(ck);
    if (sack) items.push(sack);
    return { items, goldBonus: 250, label: 'Mystery Keycard & Crate Vault Cache!' };
  }
  if (roll < 0.70) {
    // Stat Potions + Smart Upgrade + Gold Sack
    const pots = ['stat_pot_att', 'stat_pot_def', 'stat_pot_spd', 'stat_pot_dex'];
    const p1 = getItem(pots[Math.floor(Math.random() * pots.length)]);
    const p2 = getItem(pots[Math.floor(Math.random() * pots.length)]);
    if (p1) items.push(p1);
    if (p2) items.push(p2);
    items.push(upgrade.rewardItem);
    if (sack) items.push(sack);
    return { items, goldBonus: 200, label: 'Champion Stat Tonic & Gear Cache!' };
  }
  // Surprise Gold Windfall + Rare Gear Upgrade
  items.push(upgrade.rewardItem);
  if (sack) items.push(sack);
  const ck = getItem(['crate_key_crypt', 'crate_key_lair', 'crate_key_forge'][Math.floor(Math.random() * 3)]);
  if (ck) items.push(ck);
  return { items, goldBonus: 650, label: 'Surprise Royal Treasury Windfall!' };
}

// ==================== SMART EQUIPMENT UPGRADE SCANNER ====================

const UPGRADE_TIERS = ['NONE', 'T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'R'] as const;
const RING_BY_RANK: Record<number, string> = {
  2: 'ring_t1_hp',
  3: 'ring_t2_def',
  4: 'ring_t3_para',
  5: 'ring_t4_exalted',
  6: 'ring_t5',
  7: 'ring_t6',
  8: 'ring_t7',
  9: 'ring_t8',
  10: 'ring_r',
};

function tierToUpgradeRank(tier?: string | null): number {
  if (!tier) return 0;
  if (tier === 'UR' || tier === 'UT') return 11;
  if (tier === 'MR') return 12;
  if (tier === 'G') return 13;
  const idx = UPGRADE_TIERS.indexOf(tier as (typeof UPGRADE_TIERS)[number]);
  return idx >= 0 ? idx : 0;
}

function rankToTierString(rank: number): string {
  const clamped = Math.max(2, Math.min(10, rank));
  return UPGRADE_TIERS[clamped] ?? 'T1';
}

function getSlotItemForRank(
  classId: ClassId,
  slot: keyof EquipmentLoadout,
  rank: number
): ItemDefinition {
  const tierStr = rankToTierString(rank);
  const suffix = tierStr.toLowerCase();
  const cls = CLASSES[classId];

  let itemId: string;
  if (slot === 'weapon') itemId = `${cls.weaponKind}_${suffix}`;
  else if (slot === 'armor') itemId = `${cls.armorKind}_${suffix}`;
  else if (slot === 'ability') itemId = `${cls.abilityKind}_${suffix}`;
  else if (slot === 'neck') itemId = `neck_${suffix}`;
  else itemId = RING_BY_RANK[Math.max(2, Math.min(10, rank))] ?? 'ring_t1_hp';

  return getItem(itemId) ?? getItem(`${cls.weaponKind}_t1`);
}

export interface SmartGearUpgradeResult {
  slot: keyof EquipmentLoadout;
  slotLabel: string;
  currentItem: ItemDefinition | null;
  currentTierLabel: string;
  rewardItem: ItemDefinition;
  rewardTierLabel: string;
  isAtDifficultyCap: boolean;
  reason: string;
}

const SLOT_LABELS: Record<keyof EquipmentLoadout, string> = {
  weapon: 'Weapon',
  armor: 'Armor',
  ability: 'Ability',
  ring: 'Ring',
  neck: 'Necklace',
};

export function computeSmartGearUpgradeReward(
  classId: ClassId,
  equipment: EquipmentLoadout,
  difficulty: 'easy' | 'medium' | 'hard'
): SmartGearUpgradeResult {
  const capRank = difficulty === 'hard' ? 10 : difficulty === 'medium' ? 8 : 5; // Easy->T4, Med->T7, Hard->R
  const scanOrder: Array<keyof EquipmentLoadout> = ['weapon', 'armor', 'ability', 'ring', 'neck'];

  let bestSlot: keyof EquipmentLoadout = 'weapon';
  let lowestRank = Infinity;

  for (const slot of scanOrder) {
    const equipped = equipment[slot];
    const rank = tierToUpgradeRank(equipped?.tier);
    if (rank < lowestRank) {
      lowestRank = rank;
      bestSlot = slot;
    }
  }

  const currentItem = equipment[bestSlot];
  const currentTierLabel = currentItem ? currentItem.tier : 'Empty';

  if (lowestRank >= capRank) {
    const rewardItem = getSlotItemForRank(classId, bestSlot, capRank);
    return {
      slot: bestSlot,
      slotLabel: SLOT_LABELS[bestSlot],
      currentItem,
      currentTierLabel,
      rewardItem,
      rewardTierLabel: rewardItem.tier,
      isAtDifficultyCap: true,
      reason: `All gear is ${rankToTierString(capRank)}+ — bonus ${rewardItem.tier} ${SLOT_LABELS[bestSlot]}`,
    };
  }

  const nextRank = lowestRank <= 1 ? 2 : Math.min(capRank, lowestRank + 1);
  const rewardItem = getSlotItemForRank(classId, bestSlot, nextRank);
  const reason = currentItem
    ? `Upgrades your lowest slot: ${SLOT_LABELS[bestSlot]} (${currentTierLabel} → ${rewardItem.tier})`
    : `Fills your empty ${SLOT_LABELS[bestSlot]} slot (${rewardItem.tier})`;

  return {
    slot: bestSlot,
    slotLabel: SLOT_LABELS[bestSlot],
    currentItem,
    currentTierLabel,
    rewardItem,
    rewardTierLabel: rewardItem.tier,
    isAtDifficultyCap: false,
    reason,
  };
}

// ==================== STATE NORMALIZATION & HELPERS ====================

export function createEmptyQuestState(): CharacterQuestState {
  return {
    active: [],
    completedIds: [],
    repeatCount: 0,
  };
}

export function normalizeQuestState(raw: unknown): CharacterQuestState {
  if (!raw || typeof raw !== 'object') {
    return createEmptyQuestState();
  }
  const obj = raw as { active?: unknown; completedIds?: unknown; repeatCount?: unknown };
  const completedIds: string[] = [];
  if (Array.isArray(obj.completedIds)) {
    for (const id of obj.completedIds) {
      if (typeof id === 'string' && id.length > 0 && id.length <= 64 && !completedIds.includes(id)) {
        completedIds.push(id);
      }
    }
  }
  const repeatCount =
    typeof obj.repeatCount === 'number' && Number.isFinite(obj.repeatCount)
      ? Math.max(0, Math.floor(obj.repeatCount))
      : 0;

  const active: QuestRecord[] = [];
  if (Array.isArray(obj.active)) {
    for (const entry of obj.active) {
      if (active.length >= MAX_ACTIVE_QUESTS) break;
      if (!entry || typeof entry !== 'object') continue;
      const rec = entry as { questId?: unknown; progress?: unknown; acceptedAtMs?: unknown };
      if (typeof rec.questId !== 'string') continue;
      const def = QUEST_REGISTRY[rec.questId];
      if (!def) continue;
      if (!def.repeatable && completedIds.includes(def.id)) continue;
      if (active.some((a) => a.questId === def.id)) continue;
      const progress: Record<string, number> = {};
      const rawProg =
        rec.progress && typeof rec.progress === 'object'
          ? (rec.progress as Record<string, unknown>)
          : {};
      for (const o of def.objectives) {
        const val = Number(rawProg[o.id] ?? 0);
        progress[o.id] = Number.isFinite(val)
          ? Math.max(0, Math.min(o.target, Math.floor(val)))
          : 0;
      }
      active.push({
        questId: def.id,
        progress,
        acceptedAtMs:
          typeof rec.acceptedAtMs === 'number' && Number.isFinite(rec.acceptedAtMs)
            ? rec.acceptedAtMs
            : Date.now(),
      });
    }
  }
  return { active, completedIds, repeatCount };
}

export function isQuestActive(state: CharacterQuestState, questId: string): boolean {
  return state.active.some((q) => q.questId === questId);
}

export function isQuestCompleted(state: CharacterQuestState, questId: string): boolean {
  return state.completedIds.includes(questId);
}

export function getQuestRecord(
  state: CharacterQuestState,
  questId: string
): QuestRecord | undefined {
  return state.active.find((q) => q.questId === questId);
}

export function hasTurnInItemInInventory(
  inventory: (ItemDefinition | null)[] | undefined,
  itemId: string | undefined
): boolean {
  if (!itemId) return true;
  if (!inventory) return false;
  return inventory.some((it) => it?.id === itemId);
}

export function isQuestReadyToTurnIn(
  state: CharacterQuestState,
  questId: string,
  inventory?: (ItemDefinition | null)[]
): boolean {
  const def = QUEST_REGISTRY[questId];
  const rec = getQuestRecord(state, questId);
  if (!def || !rec) return false;
  for (const o of def.objectives) {
    if (def.requiredTurnInItemId && o.id.endsWith('_trophy')) {
      if (!hasTurnInItemInInventory(inventory, def.requiredTurnInItemId)) return false;
      continue;
    }
    if ((rec.progress[o.id] ?? 0) < o.target) return false;
  }
  if (def.requiredTurnInItemId && inventory && !hasTurnInItemInInventory(inventory, def.requiredTurnInItemId)) {
    return false;
  }
  return true;
}

export function cloneQuestState(state: CharacterQuestState): CharacterQuestState {
  return {
    active: state.active.map((q) => ({
      questId: q.questId,
      progress: { ...q.progress },
      acceptedAtMs: q.acceptedAtMs,
    })),
    completedIds: [...state.completedIds],
    repeatCount: state.repeatCount ?? 0,
  };
}
