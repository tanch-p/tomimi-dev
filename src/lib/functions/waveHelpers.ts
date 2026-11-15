import { getRelicImagePath } from '$lib/data/is/relicImages';
import type { Language, MapConfig, RogueTopic, Wave, WaveAction, WaveFragment } from '$lib/types';
import fragments from '$lib/data/is/sarkaz/fragments.json';
import f27 from '$lib/images/is/sarkaz/rogue_4_fragment_F_27.webp';
import f28 from '$lib/images/is/sarkaz/rogue_4_fragment_F_28.webp';
import calamity from '$lib/images/is/sarkaz/rogue_4_disaster_1_toast.webp';
import disasters from '$lib/data/is/sarkaz/disasters.json';
import { get } from 'svelte/store';
import type { Writable } from 'svelte/store';
import type { RelicSelectionStore } from './relicSelection';
import enemyDatabase from '$lib/data/enemy/enemy_database.json';

const ALWAYS_KILLED_KEYS = [
	'enemy_2073_skzrck',
	'enemy_2094_skzamb',
	'enemy_2094_skzamb_2',
	'enemy_1106_byokai_b',
	'enemy_3005_lpeopl',
	'enemy_2101_dyspll',
	'enemy_10060_cjbfod',
	'enemy_2119_dyshhj_2'
];

const KEYS_TO_IGNORE = ['enemy_2086_skzdwx'];

const ACTION_TYPES_TO_PARSE = ['SPAWN', 'ACTIVATE_PREDEFINED', 'EMPTY'];

const CHESTS = [
	'trap_051_vultres',
	'trap_068_badbox',
	'trap_110_smbbox',
	'trap_758_skzmbx',
	'trap_225_dysbox',
	'trap_323_shsbox'
];
const ENEMY_CHEST_KEYS = [
	'enemy_2035_sybox',
	'enemy_2059_smbox',
	'enemy_2069_skzbox',
	'enemy_2106_dyremy',
	'enemy_2152_shezlc'
];

type WaveMapConfig = Pick<MapConfig, 'levelId' | 'waves' | 'enemies' | 'bonus' | 'elite_runes'>;

const getFragmentName = (id, language: Language) => {
	const fragment = fragments.find((ele) => ele.id === id);
	return fragment[`name_${language}`] || fragment['name_zh'];
};

export function shuffleArray(array, random = Math.random) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[array[i], array[j]] = [array[j], array[i]]; // Swap elements
	}
	return array;
}

export const getOptions = (
	mapConfig: MapConfig,
	rogueTopic: RogueTopic,
	difficulty: number,
	language: Language
) => {
	const options = [];
	const list = [];
	for (const wave of mapConfig?.waves ?? []) {
		for (const fragment of wave.fragments) {
			for (const action of fragment.actions) {
				if (action.actionType === 'ACTIVATE_PREDEFINED') {
					list.push(action.key.split('#')[0]);
				}
			}
		}
	}
	const predefines = [...new Set(list)];
	switch (rogueTopic) {
		case 'rogue_phantom':
			if (mapConfig?.elite_mods) {
				options.push({
					key: 'extra',
					src: '',
					name: '紧急作战 + 怒想症 / 猩红《赫里亚之辉》'
				});
			}
			if (
				['level_rogue1_b-6', 'level_rogue1_b-7', 'level_rogue1_b-8', 'level_rogue1_b-9'].includes(
					mapConfig?.levelId
				)
			) {
				options.push({
					key: 'reforge',
					src: '',
					name: 'N12以上结局关卡'
				});
			}
			break;
		case 'rogue_mizuki':
			for (const key of predefines) {
				if (key === 'trap_079_allydonq') {
					options.push({
						key: 'allydonq',
						src: '/images/enemy_icons/enemy_2038_sydonq.webp',
						name: { zh: '猎潮的骑士', ja: '猟潮の騎士', en: 'Tide-Hunt Knight' }[language]
					});
					continue;
				}
			}
			break;
		case 'rogue_sami':
			options.push(
				...[
					{
						key: 'totem2',
						src: '/images/chara_icons/trap_024_npcsld.webp',
						name: { zh: '盾卫', ja: '盾兵', en: 'Shieldguard' }[language]
					},
					{
						key: 'totem1',
						src: '/images/enemy_icons/enemy_1106_byokai.webp',
						name: { zh: '斗志昂扬无人机', ja: '闘志高揚ドローン', en: 'Cheering Sponsor Drone' }[
							language
						]
					},
					{
						key: 'bossrelic',
						src: getRelicImagePath('rogue_3_relic_boss_2b'),
						name: { zh: '路网', ja: '導きの網織', en: 'Routeweave Net' }[language]
					}
				]
			);
			break;
		case 'rogue_skz':
			for (const key of predefines) {
				if (key === 'trap_764_skzshp') {
					options.push({
						key: 'trap_764_skzshp',
						src: '/images/chara_icons/trap_764_skzshp.webp',
						name: { zh: '驮兽旅行家', ja: '旅する駄獣', en: 'Burdenbeast Traveler' }[language]
					});
					continue;
				}
			}
			options.push(
				...[
					{
						key: 'calamity',
						src: calamity,
						name: { zh: '天灾年代', ja: '天災の時代', en: 'Catastrophes' }[language]
					},
					{
						key: 'hidden_door',
						src: '/images/enemy_icons/enemy_2067_skzcy.webp',
						name: getFragmentName('rogue_4_fragment_F_08', language)
					},
					{
						key: 'hidden_window',
						src: '/images/enemy_icons/enemy_2091_skzgds.webp',
						name: getFragmentName('rogue_4_fragment_F_29', language)
					},
					{
						key: 'box_1',
						src: f27,
						name: getFragmentName('rogue_4_fragment_F_27', language)
					},
					{
						key: 'box_3',
						src: f28,
						name: getFragmentName('rogue_4_fragment_F_28', language)
					},
					{
						key: 'shadow',
						src: '/images/enemy_icons/enemy_2093_skzams.webp',
						name: { zh: '终曲合声', ja: '終曲のコーラス', en: 'Finale Cadence' }[language]
					}
				]
			);
			break;
		case 'rogue_yan':
			options.push(
				...[
					{
						key: 'copper_b',
						src: getRelicImagePath('rogue_5_relic_final_3'),
						name: { zh: '隐蝶墨', ja: '隠蝶墨', en: 'Ink of the Hidden Butterfly' }[language]
					},
					{
						key: 'copper_r',
						src: getRelicImagePath('rogue_5_copper_S_1'),
						name: { zh: '花-鸭爵金币', ja: '鴨爵の金幣', en: 'Duck Coin' }[language]
					}
				]
			);
			break;
		case 'rogue_black':
			options.push(
				{
					key: 'shadvr2',
					src: getRelicImagePath('rogue_6_relic_final_9'),
					name: '破碎噩兆'
				},
				{
					key: 'shadvr',
					src: getRelicImagePath('rogue_6_relic_final_7'),
					name: '谒日之祈'
				}
			);
			break;
	}
	return options;
};

type WaveOptionStores = {
	relics?: RelicSelectionStore;
	disaster?: Writable<any[]>;
	eliteMode?: Writable<boolean>;
};

export const handleOptionsUpdate = (
	hiddenGroups: string[],
	key: string,
	rogueTopic: RogueTopic,
	difficulty: number,
	otherStores: WaveOptionStores
) => {
	const fragmentKeys = ['hidden_door', 'hidden_window', 'box_1', 'box_3'];
	if (rogueTopic === 'rogue_black' && ['shadvr2', 'shadvr'].includes(key)) {
		const relicId = key === 'shadvr2' ? 'rogue_6_relic_final_9' : 'rogue_6_relic_final_7';
		const relics = otherStores.relics!;
		relics.toggle(relicId);
		const selected = get(relics).some((item) => item.id === relicId);
		hiddenGroups = hiddenGroups.filter((group) => group !== key);
		if (selected) hiddenGroups = [...hiddenGroups, key];
		return hiddenGroups;
	}
	if (rogueTopic === 'rogue_skz' && key === 'calamity') {
		const level = difficulty < 5 ? 1 : difficulty < 11 ? 2 : 3;
		const effect = disasters.find(
			(ele) => ele.iconId === 'rogue_4_disaster_1' && ele.level === level
		);
		otherStores.disaster!.update((list) => {
			if (list.find((ele) => ele.id === effect.id)) {
				list = [];
			} else {
				list = [effect];
			}
			return list;
		});
	}
	if (rogueTopic === 'rogue_yan' && key === 'copper_r') {
		otherStores.relics!.toggle('rogue_5_copper_S_1');
	}
	if (rogueTopic === 'rogue_phantom' && key === 'extra') {
		if (!hiddenGroups.includes(key)) {
			otherStores.eliteMode!.set(true);
		}
	}
	switch (rogueTopic) {
		case 'rogue_skz':
			if (hiddenGroups.includes(key)) {
				hiddenGroups = hiddenGroups.filter((ele) => ele !== key);
			} else if (fragmentKeys.includes(key)) {
				hiddenGroups = hiddenGroups.filter((ele) => !fragmentKeys.includes(ele));
				hiddenGroups.push(key);
				break;
			} else {
				hiddenGroups.push(key);
			}

			break;
		default:
			if (hiddenGroups.includes(key)) {
				hiddenGroups = hiddenGroups.filter((ele) => ele !== key);
			} else {
				hiddenGroups.push(key);
			}
			break;
	}
	return hiddenGroups;
};

//to handle enemies with just a packKey and no group in the fragment i.e. rogue1_1-2 hiddenGroup extra packKey extra
const packHasGroupInFragment = (actions, packKey) => {
	if (!packKey) return false;
	for (const action of actions) {
		if (action['randomSpawnGroupPackKey'] === packKey && action['randomSpawnGroupKey']) {
			return true;
		}
	}
	return false;
};

export const getBaseCount = (mapConfig, eliteMode) => {
	let totalCount = 0;
	mapConfig?.waves.forEach((wave) => {
		wave['fragments'].forEach((fragment) => {
			for (const action of fragment['actions']) {
				if (action['actionType'] !== 'SPAWN') {
					continue;
				}
				if (action['randomSpawnGroupKey']) {
					continue;
				}
				if (packHasGroupInFragment(fragment['actions'], action['randomSpawnGroupPackKey'])) {
					continue;
				}
				if (action['hiddenGroup']) {
					continue;
				}
				if (
					[
						'level_rogue4_b-4',
						'level_rogue4_b-4-b',
						'level_rogue4_b-5',
						'level_rogue4_b-5-b'
					].includes(mapConfig?.levelId) &&
					action.key === 'enemy_2090_skzjbc' &&
					!eliteMode
				) {
					continue;
				}
				if (isCountableAction(action, mapConfig)) {
					totalCount += action['count'];
				}
			}
		});
	});
	return totalCount;
};

const isCountableEnemy = (key: string, mapConfig: Pick<MapConfig, 'enemies'>) => {
	let enemyKey = key;
	const enemyRef = mapConfig?.enemies.find((ele) => ele.id === key || ele.prefabKey === key);
	if (enemyRef) {
		enemyKey = enemyRef.prefabKey;
	}
	if (!enemyDatabase[enemyKey]) {
		return true;
	}
	let isCountable = !enemyDatabase[enemyKey].notCountInTotal;
	if (enemyRef?.overwrittenData?.notCountInTotal) {
		isCountable = !enemyRef?.overwrittenData?.notCountInTotal;
	}
	return isCountable;
};

const isCountableAction = (action, mapConfig: Pick<MapConfig, 'enemies'>) => {
	const key = action.key;
	if (!ACTION_TYPES_TO_PARSE.includes(action['actionType'])) {
		return false;
	}
	if (['trap', 'char', 'token'].some((ele) => key.includes(ele))) return false;
	if (key === '') return false;
	if (ALWAYS_KILLED_KEYS.includes(key)) return false;
	if (KEYS_TO_IGNORE.includes(key)) {
		return false;
	}
	return isCountableEnemy(key, mapConfig);
};

export const getEnemyCountPermutations = (
	mapConfig,
	hiddenGroups,
	eliteMode,
	bonusKey,
	baseCount
) => {
	const key = eliteMode ? 'ELITE' : 'NORMAL';
	const permutations = mapConfig?.[key].permutations;
	const bonus = mapConfig?.bonus;
	const countToAdd = mapConfig?.waves.reduce((acc, wave, waveIdx) => {
		if (bonus?.type === 'wave' && waveIdx === bonus.wave_index) return acc;
		wave.fragments.forEach((fragment, i) => {
			if (bonus?.type === 'fragment' && waveIdx === bonus.wave_index && i === bonus.frag_index)
				return;
			fragment.actions.forEach((action) => {
				if (action.actionType !== 'SPAWN') return;
				if (
					hiddenGroups.includes(action['hiddenGroup']) &&
					!action['randomSpawnGroupKey'] &&
					!action['randomSpawnGroupPackKey'] &&
					isCountableAction(action, mapConfig)
				) {
					acc += action['count'];
				}
			});
		});
		return acc;
	}, 0);

	// [{ "w0f1": { "g1": 0 }, "w0f4": { "g1": 0 } }]
	const list = permutations.map((permutation) => {
		let permutationCount = 0;
		mapConfig?.waves.forEach((wave, waveIdx) => {
			if (bonus?.type === 'wave' && waveIdx === bonus.wave_index) return; //added in for ro5 stages
			wave['fragments'].forEach((fragment, fragIndex) => {
				const packedGroups = getRandomGroups(fragment, hiddenGroups);
				const key = `w${waveIdx}f${fragIndex}`;
				let groupActions = [];
				for (const [groupKey, list] of Object.entries(packedGroups)) {
					const choice = permutation?.[key]?.[groupKey];
					if (choice && list?.[choice]) {
						groupActions = groupActions.concat(list[choice]);
					} else {
						//group is from hidden group like extra/totem
						groupActions = groupActions.concat(list[0]);
					}
				}
				for (const action of groupActions.filter(Boolean)) {
					if (isCountableAction(action, mapConfig)) {
						permutationCount += action['count'];
					}
				}
			});
		});
		return {
			count: baseCount + countToAdd + permutationCount + (bonus && bonusKey ? 1 : 0),
			permutation
		};
	});
	return list.sort((a, b) => a.count - b.count);
};

function addPackToGroup(action, groups) {
	for (const groupKey in groups) {
		for (const item of groups[groupKey]) {
			if (action.randomSpawnGroupPackKey === item.randomSpawnGroupPackKey) {
				groups[groupKey].push(action);
				return;
			}
		}
	}
}

function groupResolver(actions) {
	const groups = {};
	const leftovers = [];
	const notRandomGroups = [];

	// First pass: handle random spawn groups
	for (const action of actions) {
		const group = action.randomSpawnGroupKey;
		if (group !== null && group !== undefined) {
			if (!groups[group]) {
				groups[group] = [];
			}
			groups[group].push(action);
		} else {
			leftovers.push(action);
		}
	}

	// Second pass: handle pack keys
	for (const action of leftovers) {
		const packKey = action.randomSpawnGroupPackKey;
		if (packKey !== null && packKey !== undefined) {
			addPackToGroup(action, groups);
		} else {
			notRandomGroups.push(action);
		}
	}

	return groups;
}

function randomGroupResolver(randomGroups) {
	const groupCollector = {};

	for (const groupKey in randomGroups) {
		const packDict = {};

		// Group actions by pack key
		for (const action of randomGroups[groupKey]) {
			const packKey = action.randomSpawnGroupPackKey;
			if (!packDict[packKey]) {
				packDict[packKey] = [];
			}
			packDict[packKey].push(action);
		}

		// Handle cases with no pack key (single pack)
		if (Object.keys(packDict).length === 1) {
			for (const pack in packDict) {
				groupCollector[groupKey] = packDict[pack];
			}
		} else {
			// Multiple packs - collect all pack groups
			const packGroups = [];
			for (const pack in packDict) {
				packGroups.push(packDict[pack]);
			}
			groupCollector[groupKey] = packGroups;
		}
	}

	return groupCollector;
}

export const generateWaveTimeline = (
	mapConfig,
	hiddenGroups,
	permutation,
	eliteMode,
	randomSeeds,
	bonusKey
) => {
	if (!permutation) return;
	let randomSeedIndex = 0;
	const enemyReplace = eliteMode ? mapConfig?.elite_runes?.enemy_replace || {} : {};
	let totalCount = 0;
	const waveTimelines = [];
	const { waves } = mapConfig;
	waves.forEach((wave, waveIdx) => {
		let prevPhaseTime = 0;
		const spawns = {};
		const waveBlockingSpawns = {};
		wave['fragments'].forEach((fragment, fragIndex) => {
			prevPhaseTime += fragment['preDelay'];

			const packedGroups = getRandomGroups(fragment, hiddenGroups);
			const key = `w${waveIdx}f${fragIndex}`;
			let groupActions = [];
			for (const [groupKey, list] of Object.entries(packedGroups)) {
				if (list.length === 1) {
					groupActions.push(list[0]);
					continue;
				}
				let choice = permutation?.[key]?.[groupKey];
				if (choice == undefined) {
					const isBonusGroup = mapConfig?.bonus
						? key === `w${mapConfig?.bonus.wave_index}f${Math.max(0, mapConfig?.bonus.frag_index)}`
						: false;
					choice = getPredefinedChoiceIndex(list, bonusKey, isBonusGroup ? mapConfig?.bonus : null);
					if (choice == undefined) {
						choice = Math.floor(randomSeeds[randomSeedIndex] * list.length);
						randomSeedIndex += 1;
					}
				}
				if (list?.[choice]) {
					groupActions = groupActions.concat(list[choice]);
				}
			}
			for (const action of groupActions) {
				handleAction(action, spawns, waveBlockingSpawns, prevPhaseTime, enemyReplace);
				if (isCountableAction(action, mapConfig)) {
					totalCount += action['count'];
				}
			}

			for (const action of fragment['actions']) {
				if (action['randomSpawnGroupKey']) {
					continue;
				}
				if (packHasGroupInFragment(fragment['actions'], action['randomSpawnGroupPackKey'])) {
					continue;
				}
				if (action['hiddenGroup'] && !hiddenGroups.includes(action['hiddenGroup'])) {
					continue;
				}
				if (
					[
						'level_rogue4_b-4',
						'level_rogue4_b-4-b',
						'level_rogue4_b-5',
						'level_rogue4_b-5-b'
					].includes(mapConfig?.levelId) &&
					action.key === 'enemy_2090_skzjbc' &&
					!eliteMode
				) {
					continue;
				}
				if (KEYS_TO_IGNORE.includes(action.key)) {
					continue;
				}
				handleAction(action, spawns, waveBlockingSpawns, prevPhaseTime, enemyReplace);
				if (isCountableAction(action, mapConfig)) {
					totalCount += action['count'];
				}
			}
			if (Object.keys(waveBlockingSpawns).length > 0) {
				prevPhaseTime = Math.max(...Object.keys(waveBlockingSpawns).map(Number));
			}
		});
		const myKeys = Object.keys(spawns).map(Number);
		if (!(
			['level_rogue4_b-7', 'level_rogue4_b-8'].includes(mapConfig?.levelId) && myKeys.length === 0
		)) {
			myKeys.sort((a, b) => a - b);
			const spawnList = myKeys.map((key) => ({ t: key, actions: spawns[key] }));
			waveTimelines.push({
				preDelay: wave['preDelay'],
				postDelay: wave['postDelay'],
				maxTimeWaitingForNextWave: wave['maxTimeWaitingForNextWave'],
				timeline: spawnList
			});
		}
	});
	return { waves: waveTimelines, count: totalCount };
};

export const generateBranchTimeline = (mapConfig, branchKey, branchIndex = -1, interval = 0) => {
	if (!branchKey) return;
	if (!mapConfig?.branches?.[branchKey]) return;
	const waveTimelines = [];
	let fragments = mapConfig?.branches?.[branchKey]?.phases;
	if (branchIndex !== -1) {
		fragments = [mapConfig?.branches?.[branchKey]?.phases[branchIndex]];
	}
	const waves = [{ fragments: fragments }];
	waves.forEach((wave) => {
		let prevPhaseTime = 0;
		const spawns = {};
		wave['fragments'].forEach((fragment) => {
			prevPhaseTime += fragment['preDelay'] + interval;
			for (const action of fragment['actions']) {
				handleAction(action, spawns, {}, prevPhaseTime);
			}
		});
		const myKeys = Object.keys(spawns).map(Number);
		if (!(myKeys.length === 0)) {
			myKeys.sort((a, b) => a - b);
			const spawnList = myKeys.map((key) => ({ t: key, actions: spawns[key] }));
			waveTimelines.push({
				preDelay: 0,
				postDelay: 0,
				maxTimeWaitingForNextWave: -1,
				timeline: spawnList
			});
		}
	});
	return waveTimelines;
};

const handleAction = (action, spawns, waveBlockingSpawns, prevPhaseTime, enemyReplace = {}) => {
	let enemyKey = action.key;
	if (enemyReplace[action.key]) {
		enemyKey = enemyReplace[action.key];
	}
	if (['trap', 'char', 'token'].some((ele) => enemyKey.includes(ele))) {
		enemyKey = enemyKey.split('#')?.[0];
	}
	if (action['count'] > 1) {
		// interval
		for (let i = 0; i < action['count']; i++) {
			const spawnTime = prevPhaseTime + action['preDelay'] + i * action['interval'];
			if (!spawns?.[spawnTime]) {
				spawns[spawnTime] = [];
			}
			spawns[spawnTime].push({
				key: enemyKey,
				actionType: action['actionType']
			});

			if (!waveBlockingSpawns[spawnTime]) {
				waveBlockingSpawns[spawnTime] = [];
				waveBlockingSpawns[spawnTime].push({ key: action['key'] });
			}
		}
	} else {
		const spawnTime = prevPhaseTime + action['preDelay'];
		if (!spawns?.[spawnTime]) {
			spawns[spawnTime] = [];
		}
		spawns[spawnTime].push({
			key: enemyKey,
			actionType: action['actionType']
		});

		if (!waveBlockingSpawns[spawnTime]) {
			waveBlockingSpawns[spawnTime] = [];
			waveBlockingSpawns[spawnTime].push({ key: action['key'] });
		}
	}
};

export const parseWaves = (
	mapConfig: WaveMapConfig,
	permutation: ResolvedWavePermutation | undefined,
	hiddenGroups: string[],
	eliteMode: boolean,
	randomSeeds: number[],
	bonusKey: string
): Wave[] => {
	let randomSeedIndex = 0;
	const waves = structuredClone(mapConfig.waves);
	waves.forEach((wave, waveIdx) => {
		const fragments: WaveFragment[] = [];
		wave['fragments'].forEach((fragment, fragIndex) => {
			const copy = structuredClone(fragment);
			const key = `w${waveIdx}f${fragIndex}`;
			const actions: WaveAction[] = [];

			let groupActions: WaveAction[] = [];
			const packedGroups = getRandomGroups(fragment, hiddenGroups) as Record<
				string,
				Array<WaveAction | WaveAction[]>
			>;
			for (const [groupKey, list] of Object.entries(packedGroups)) {
				if (list.length === 1) {
					const onlyChoice = list[0];
					groupActions.push(...(Array.isArray(onlyChoice) ? onlyChoice : [onlyChoice]));
					continue;
				}
				let choice = permutation?.[key]?.[groupKey];
				if (choice == undefined) {
					const isBonusGroup = mapConfig?.bonus
						? key === `w${mapConfig?.bonus.wave_index}f${Math.max(0, mapConfig?.bonus.frag_index)}`
						: false;
					choice = getPredefinedChoiceIndex(list, bonusKey, isBonusGroup ? mapConfig?.bonus : null);
					if (choice == undefined) {
						choice = Math.floor(randomSeeds[randomSeedIndex] * list.length);
						randomSeedIndex += 1;
					}
				}
				if (list?.[choice]) {
					groupActions = groupActions.concat(list[choice]);
				}
			}
			for (const action of groupActions) {
				actions.push(action);
			}
			for (const action of fragment['actions']) {
				if (
					[
						'level_rogue4_b-4',
						'level_rogue4_b-4-b',
						'level_rogue4_b-5',
						'level_rogue4_b-5-b'
					].includes(mapConfig?.levelId) &&
					action.key === 'enemy_2090_skzjbc' &&
					!eliteMode
				) {
					continue;
				}
				if (action['randomSpawnGroupKey']) {
					continue;
				}
				if (packHasGroupInFragment(fragment['actions'], action['randomSpawnGroupPackKey'])) {
					continue;
				}
				if (action['hiddenGroup'] && !hiddenGroups.includes(action['hiddenGroup'])) {
					continue;
				}
				actions.push(action);
			}
			copy.actions = actions;
			fragments.push(copy);
		});
		wave.fragments = fragments;
	});

	return waves;
};

export type ResolvedWavePermutation = Record<string, Record<string, number>>;

export type WaveScenario = {
	waveData: Wave[];
	timeline: ReturnType<typeof generateWaveTimeline>;
	permutation: ResolvedWavePermutation | undefined;
	revision: string;
};

export const resolveWavePermutation = (
	mapConfig: WaveMapConfig,
	hiddenGroups: string[],
	permutation: unknown,
	randomSeeds: number[],
	bonusKey: string
): ResolvedWavePermutation | undefined => {
	if (!permutation) return undefined;
	const resolved: ResolvedWavePermutation =
		typeof permutation === 'object'
			? Object.fromEntries(
					Object.entries(permutation as ResolvedWavePermutation).map(([fragmentKey, groups]) => [
						fragmentKey,
						{ ...groups }
					])
				)
			: {};
	let randomSeedIndex = 0;

	mapConfig?.waves?.forEach((wave, waveIndex) => {
		wave.fragments.forEach((fragment, fragmentIndex) => {
			const fragmentKey = `w${waveIndex}f${fragmentIndex}`;
			const packedGroups = getRandomGroups(fragment, hiddenGroups);
			for (const [groupKey, list] of Object.entries(packedGroups)) {
				if (list.length <= 1 || resolved[fragmentKey]?.[groupKey] !== undefined) continue;
				const isBonusGroup = mapConfig?.bonus
					? fragmentKey ===
						`w${mapConfig.bonus.wave_index}f${Math.max(0, mapConfig.bonus.frag_index)}`
					: false;
				let choice = getPredefinedChoiceIndex(
					list,
					bonusKey,
					isBonusGroup ? mapConfig.bonus : null
				);
				if (choice === undefined) {
					choice = Math.floor((randomSeeds[randomSeedIndex] ?? 0) * list.length);
					randomSeedIndex++;
				}
				resolved[fragmentKey] ??= {};
				resolved[fragmentKey][groupKey] = choice;
			}
		});
	});

	return resolved;
};

const scenarioRevision = (value: unknown) => {
	const serialized = JSON.stringify(value);
	let hash = 2166136261;
	for (let index = 0; index < serialized.length; index++) {
		hash ^= serialized.charCodeAt(index);
		hash = Math.imul(hash, 16777619);
	}
	return (hash >>> 0).toString(36);
};

/**
 * Resolves random choices once, then builds both simulator representations
 * from that immutable choice snapshot.
 */
export const buildWaveScenario = (
	mapConfig: WaveMapConfig,
	permutation: unknown,
	hiddenGroups: string[],
	eliteMode: boolean,
	randomSeeds: number[],
	bonusKey: string,
	revisionSalt = 0
): WaveScenario => {
	const resolvedPermutation = resolveWavePermutation(
		mapConfig,
		hiddenGroups,
		permutation,
		randomSeeds,
		bonusKey
	);
	const waveData = parseWaves(
		mapConfig,
		resolvedPermutation,
		hiddenGroups,
		eliteMode,
		[],
		bonusKey
	);
	const timeline = generateWaveTimeline(
		mapConfig,
		hiddenGroups,
		resolvedPermutation,
		eliteMode,
		[],
		bonusKey
	);
	return {
		waveData,
		timeline,
		permutation: resolvedPermutation,
		revision: `${mapConfig?.levelId ?? 'unknown'}:${scenarioRevision([
			waveData,
			eliteMode,
			hiddenGroups,
			bonusKey,
			randomSeeds,
			revisionSalt,
			resolvedPermutation
		])}`
	};
};

export const getPredefinedChoiceIndex = (list, bonusKey, bonus) => {
	if (!Array.isArray(list?.[0])) {
		const badBoxIdx = list.findIndex((action) => CHESTS.includes(action.key.split('#')[0]));
		if (badBoxIdx !== -1) {
			return badBoxIdx;
		}
		if (bonus) {
			const bonusIdx = bonusKey ? list.findIndex((action) => action.key === bonusKey) : -1;
			return bonusIdx;
		}
	}
};

export const getRandomGroups = (fragment, hiddenGroups) => {
	const groups = [];
	for (const action of fragment['actions']) {
		const { actionType, randomSpawnGroupKey, randomSpawnGroupPackKey } = action;
		if (!ACTION_TYPES_TO_PARSE.includes(actionType)) {
			continue;
		}
		if (['trap_036_storm'].includes(action.key.split('#')[0])) {
			// temp fix
			continue;
		}
		if (randomSpawnGroupKey) {
			groups.push(action);
			continue;
		}
		if (packHasGroupInFragment(fragment['actions'], randomSpawnGroupPackKey)) {
			groups.push(action);
		}
	}
	const random_groups = groupResolver(groups);
	const packedGroups = randomGroupResolver(random_groups);
	for (const groupKey of Object.keys(packedGroups)) {
		let isPack = false;
		for (let i = 0; i < packedGroups[groupKey].length; i++) {
			if (Array.isArray(packedGroups[groupKey][i])) {
				isPack = true;
				packedGroups[groupKey][i] = packedGroups[groupKey][i].filter(
					(action) => !action['hiddenGroup'] || hiddenGroups.includes(action['hiddenGroup'])
				);
			}
		}
		if (!isPack) {
			packedGroups[groupKey] = packedGroups[groupKey].filter(
				(action) => !action['hiddenGroup'] || hiddenGroups.includes(action['hiddenGroup'])
			);
		}
	}
	const filteredPackedGroups = Object.keys(packedGroups).reduce((acc, key) => {
		if (
			packedGroups[key].some((item) => {
				if (Array.isArray(item)) {
					return item.length > 0;
				}
				return Boolean(item);
			})
		) {
			acc[key] = packedGroups[key];
		}
		return acc;
	}, {});
	return filteredPackedGroups;
};

const resolveHiddenGroupEnable = (
	group: string,
	mapConfig: Pick<MapConfig, 'waves'> | null | undefined,
	rogueTopic: RogueTopic
): string[] => {
	if (rogueTopic === 'rogue_black' && group === 'shsdgo4') {
		const hasGroup = mapConfig?.waves?.some((wave) =>
			wave.fragments.some((fragment) =>
				fragment.actions.some((action) => action.hiddenGroup === group)
			)
		);
		// Some Black stages split the level 3 weather spawns across the two lower-level groups.
		if (!hasGroup) return ['shsdgo', 'shsdgo2'];
	}
	return [group];
};

export const compileHiddenGroups = (
	hiddenGroups,
	eliteMode,
	mapConfig,
	rogueTopic: RogueTopic,
	specialMods
) => {
	const enabledGroups = [];
	if (rogueTopic === 'rogue_yan') {
		enabledGroups.push('copper_d');
	}
	const disabledGroups = [];
	if (specialMods.system) {
		for (const mod of specialMods.system) {
			switch (mod.key) {
				case 'level_hidden_group_enable':
					enabledGroups.push(...resolveHiddenGroupEnable(mod.valueStr, mapConfig, rogueTopic));
					break;
				case 'level_hidden_group_disable':
					disabledGroups.push(mod.valueStr);
					break;
			}
		}
	}
	let groups = [...hiddenGroups];
	if (rogueTopic === 'rogue_black') {
		// These options follow relic effects, including when relics are removed outside the wave panel.
		groups = groups.filter((group) => !['shadvr2', 'shadvr'].includes(group));
	}
	if (rogueTopic === 'rogue_yan') {
		groups = groups.filter((group) => group !== 'copper_r');
	}
	const finalGroups = enabledGroups.filter((group) => !disabledGroups.includes(group));
	if (rogueTopic !== 'rogue_black') {
		const modeKey = eliteMode ? mapConfig?.['ELITE'].groupKey : mapConfig?.['NORMAL'].groupKey;
		if (modeKey) {
			groups = [...groups, modeKey];
		}
	}
	groups = [...groups, ...finalGroups];
	return groups;
};

export const initialisePermGroupsChoices = (mapConfig, eliteMode: boolean, hidden_groups) => {
	const modeKey = eliteMode ? mapConfig?.['ELITE'].groupKey : mapConfig?.['NORMAL'].groupKey;
	const hiddenGroups = [...hidden_groups];
	if (modeKey) {
		hiddenGroups.push(modeKey);
	}
	const permutation = {};
	mapConfig?.waves.forEach((wave, waveIdx) => {
		wave.fragments.forEach((fragment, fragIdx) => {
			const key = `w${waveIdx}f${fragIdx}`;
			const groups = {};
			for (const action of fragment.actions) {
				const { hiddenGroup, randomSpawnGroupKey } = action;
				if (hiddenGroup && !hiddenGroups.includes(hiddenGroup)) {
					continue;
				}
				if (randomSpawnGroupKey && !groups[randomSpawnGroupKey]) {
					groups[randomSpawnGroupKey] = 0;
				}
			}
			if (Object.keys(groups).length > 0) {
				permutation[key] = {};
				for (const [groupKey, val] of Object.entries(groups)) {
					permutation[key][groupKey] = val;
				}
			}
		});
	});
	return structuredClone(permutation);
};

export const getRandomChance = (weight, choice) => {
	if (Array.isArray(weight)) {
		const actions = weight;
		const w = actions.find((action) => action.randomSpawnGroupKey)?.weight;
		const totalWeight = choice.reduce((acc, pack) => {
			const curr = pack.find((action) => action.randomSpawnGroupKey)?.weight;
			acc += curr;
			return acc;
		}, 0);
		return Math.round((w / totalWeight) * 100);
	}
	const totalWeight = choice.reduce((acc, curr) => {
		acc += curr.weight;
		return acc;
	}, 0);
	return Math.round((weight / totalWeight) * 1000) / 10;
};

export const compileSpawnTimeActions = (actions) => {
	const holder = [];
	for (const action of actions) {
		if (!ACTION_TYPES_TO_PARSE.includes(action.actionType)) {
			continue;
		}
		const item = holder.find((ele) => ele.key === action.key);
		if (item) {
			item.count += action.count || 1;
		} else {
			holder.push({ key: action.key, count: action.count || 1 });
		}
	}
	return holder;
};

export const getBonusEnemies = (rogueTopic: RogueTopic) => {
	switch (rogueTopic) {
		case 'rogue_phantom':
			return ['', 'enemy_2001_duckmi', 'enemy_2002_bearmi'];
		case 'rogue_sami':
			return ['', 'enemy_2001_duckmi', 'enemy_2002_bearmi', 'enemy_2034_sythef'];
		default:
			return [
				'',
				'enemy_2001_duckmi',
				'enemy_2002_bearmi',
				'enemy_2034_sythef',
				'enemy_2085_skzjxd'
			];
	}
};

export const getImageForWaves = (key, mapConfig) => {
	if (key.includes('skzamj') || key.includes('skzamf')) {
		const enemy = mapConfig?.enemies.find((enemy) => enemy.id === key);
		const transformKey = enemy.overwrittenData.talentBlackboard
			.find((ele) => ele.key === 'transform')
			?.value?.replace('skzams_1', 'skzams')
			.replace('upeopl_1', 'upeopl');
		return transformKey;
	}

	return mapConfig?.enemies.find((enemy) => enemy.id === key)?.prefabKey;
};

export function isChestBranch(branches, key: string) {
	const phases = branches?.[key]?.phases;
	if (!phases || phases.length > 1) return;
	for (const phase of phases) {
		if (phase.actions.length > 1) return;
		for (const action of phase.actions) {
			if (ENEMY_CHEST_KEYS.some((key) => action.key.includes(key))) {
				return true;
			}
		}
	}
}
