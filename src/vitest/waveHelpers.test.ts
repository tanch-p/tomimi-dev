import { describe, expect, it } from 'vitest';
import { get } from 'svelte/store';
import {
	buildWaveScenario,
	compileHiddenGroups,
	getBaseCount,
	getEnemyCountPermutations,
	handleOptionsUpdate
} from '$lib/functions/waveHelpers';
import stageData from '../lib/data/stages/ro_stage_data/ro6/level_rogue6_1-1.json' with { type: 'json' };
import stage3_7 from '$lib/data/stages/ro_stage_data/ro6/level_rogue6_3-7.json';
import stage2_6 from '$lib/data/stages/ro_stage_data/ro6/level_rogue6_2-6.json';
import weatherOptions from '$lib/data/is/black/weather.json';
import type { MapConfig, WaveAction } from '$lib/types';
import relicsBlack from '$lib/data/is/black/relics.json';
import { createRelicSelectionStore } from '$lib/functions/relicSelection';
import { compileSpecialMods } from '$lib/functions/statHelpers';

describe('black weather hidden groups', () => {
	const weather = weatherOptions.find((option) => option.id === 'rogue_6_weather_1_c')!;
	const specialMods = compileSpecialMods([weather.effects]);

	it.each([stage3_7.data[0], stage2_6.data[0]])(
		'uses both fallback groups in $levelId',
		(mapConfig) => {
			expect(compileHiddenGroups([], false, mapConfig, 'rogue_black', specialMods)).toEqual([
				'shsdgo',
				'shsdgo2'
			]);
		}
	);

	it('uses shsdgo4 alone when it is present in the waves', () => {
		expect(compileHiddenGroups([], false, stageData.data[0], 'rogue_black', specialMods)).toEqual([
			'shsdgo4'
		]);
	});

	it.each([
		['rogue_6_weather_1_a', ['shsdgo']],
		['rogue_6_weather_1_b', ['shsdgo2']]
	])('preserves the groups for %s', (id, expected) => {
		const effect = weatherOptions.find((option) => option.id === id)!;
		expect(
			compileHiddenGroups(
				[],
				false,
				stage3_7.data[0],
				'rogue_black',
				compileSpecialMods([effect.effects])
			)
		).toEqual(expected);
	});

	it.each([
		{ eliteMode: false, seed: 0, baseCount: 75, weatherCount: 81 },
		{ eliteMode: false, seed: 0.99, baseCount: 80, weatherCount: 86 },
		{ eliteMode: true, seed: 0, baseCount: 85, weatherCount: 91 },
		{ eliteMode: true, seed: 0.99, baseCount: 90, weatherCount: 96 }
	])(
		'counts rogue6_3-7 as $weatherCount with weather (elite=$eliteMode, seed=$seed)',
		({ eliteMode, seed, baseCount, weatherCount }) => {
			const mapConfig = stage3_7.data[0] as unknown as MapConfig;
			const modeEffects = eliteMode ? stage3_7.data[0].elite_mods : stage3_7.data[0].n_mods;
			const randomSeeds = Array(50).fill(seed);
			const run = (withWeather: boolean) => {
				const groups = compileHiddenGroups(
					[],
					eliteMode,
					mapConfig,
					'rogue_black',
					compileSpecialMods([modeEffects], [withWeather ? weather.effects : null])
				);
				return buildWaveScenario(mapConfig, 'random', groups, eliteMode, randomSeeds, '');
			};

			expect(run(false).timeline?.count).toBe(baseCount);
			const scenario = run(true);
			expect(scenario.timeline?.count).toBe(weatherCount);
			const dogs = scenario.waveData
				.flatMap((wave) => wave.fragments.flatMap((fragment) => fragment.actions))
				.filter((action) => action.key === 'enemy_2137_shsdgo');
			expect(dogs.reduce((count, action) => count + action.count, 0)).toBe(6);
		}
	);
});

describe('black relic options', () => {
	it.each([
		['shadvr2', 'rogue_6_relic_final_9'],
		['shadvr', 'rogue_6_relic_final_7']
	])('keeps %s and its relic selected together', (key, relicId) => {
		const unrelatedRelic = relicsBlack.find((relic) => relic.id !== relicId)!;
		const relics = createRelicSelectionStore(relicsBlack);
		relics.ensureSelected(unrelatedRelic.id);
		const groups = handleOptionsUpdate([], key, 'rogue_black', 0, { relics });
		expect(groups).toContain(key);
		expect(get(relics).map((entry) => entry.id)).toEqual([unrelatedRelic.id, relicId]);

		expect(handleOptionsUpdate(groups, key, 'rogue_black', 0, { relics })).not.toContain(key);
		expect(get(relics)).toEqual([{ id: unrelatedRelic.id, stageIndex: 0 }]);
	});

	it.each([
		['shadvr2', 'rogue_6_relic_final_9'],
		['shadvr', 'rogue_6_relic_final_7']
	])('selects %s from relic effects and lets the option deselect it', (key, relicId) => {
		const relic = relicsBlack.find((item) => item.id === relicId)!;
		const relics = createRelicSelectionStore(relicsBlack);
		relics.ensureSelected(relic.id);
		const specialMods = {
			system: get(relics.resolved).flatMap((entry) =>
				entry.effects.flatMap((effect) => effect.mods ?? [])
			)
		};
		expect(compileHiddenGroups([], false, {}, 'rogue_black', specialMods)).toContain(key);
		expect(handleOptionsUpdate([], key, 'rogue_black', 0, { relics })).not.toContain(key);
		expect(get(relics)).toEqual([]);
	});

	it('clears stale option selections after relic removal without clearing other groups', () => {
		expect(
			compileHiddenGroups(['shadvr2', 'shadvr', 'other'], false, {}, 'rogue_black', {})
		).toEqual(['other']);
	});
});

describe('enemy wave counts', () => {
	it('counts the normal version of rogue6_1-1 as 15 enemies', () => {
		const mapConfig = stageData.data[0] as unknown as MapConfig;
		const baseCount = getBaseCount(mapConfig, false);
		const permutations = getEnemyCountPermutations(mapConfig, ['normal'], false, '', baseCount);

		expect(baseCount).toBe(11);
		expect(permutations).toEqual([{ count: 15, permutation: {} }]);
	});

	it('builds deterministic runtime waves and timeline from the same selection snapshot', () => {
		const mapConfig = stageData.data[0] as unknown as MapConfig;
		const hiddenGroups = ['normal'];
		const baseCount = getBaseCount(mapConfig, false);
		const [{ permutation }] = getEnemyCountPermutations(
			mapConfig,
			hiddenGroups,
			false,
			'',
			baseCount
		);
		const randomSeeds = Array.from({ length: 50 }, (_, index) => (index + 1) / 51);

		const first = buildWaveScenario(mapConfig, permutation, hiddenGroups, false, randomSeeds, '');
		const second = buildWaveScenario(mapConfig, permutation, hiddenGroups, false, randomSeeds, '');

		expect(first).toEqual(second);
		if (!first.timeline) throw new Error('Expected a timeline for the selected permutation.');
		expect(first.timeline.count).toBe(15);
		expect(first.waveData).toHaveLength(first.timeline.waves.length);
	});

	it('resolves a random group once for both runtime waves and the displayed timeline', () => {
		const action = (key: string): WaveAction => ({
			actionType: 'SPAWN',
			managedByScheduler: true,
			key,
			count: 1,
			preDelay: 0,
			interval: 1,
			routeIndex: 0,
			blockFragment: false,
			autoPreviewRoute: false,
			autoDisplayEnemyInfo: false,
			isUnharmfulAndAlwaysCountAsKilled: false,
			hiddenGroup: null,
			randomSpawnGroupKey: 'group',
			randomSpawnGroupPackKey: null,
			randomType: 'ALWAYS',
			refreshType: 'ALWAYS',
			weight: 1,
			dontBlockWave: false,
			forceBlockWaveInBranch: false
		});
		const mapConfig = {
			levelId: 'level_test',
			enemies: [],
			waves: [
				{
					preDelay: 0,
					postDelay: 0,
					maxTimeWaitingForNextWave: 0,
					fragments: [
						{
							preDelay: 0,
							actions: [action('enemy_first'), action('enemy_second')]
						}
					],
					advancedWaveTag: null
				}
			]
		};

		// Svelte's deeply reactive state is proxy-backed and cannot be passed to structuredClone().
		const reactiveSelection = new Proxy({}, {});
		const scenario = buildWaveScenario(mapConfig, reactiveSelection, [], false, [0.75], '');
		const restartedScenario = buildWaveScenario(mapConfig, reactiveSelection, [], false, [0.8], '');

		expect(scenario.permutation).toStrictEqual({ w0f0: { group: 1 } });
		expect(restartedScenario.permutation).toStrictEqual(scenario.permutation);
		expect(restartedScenario.revision).not.toBe(scenario.revision);
		expect(
			scenario.waveData[0].fragments[0].actions.map(({ key }: { key: string }) => key)
		).toStrictEqual(['enemy_second']);
		expect(scenario.timeline?.waves[0].timeline[0].actions).toStrictEqual([
			{ actionType: 'SPAWN', key: 'enemy_second' }
		]);
	});
});
