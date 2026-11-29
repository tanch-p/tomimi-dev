import { describe, expect, it, vi } from 'vitest';
import { get } from 'svelte/store';
import type { EnemyDBEntry, StatMods } from '$lib/types';
import { loadStageVariants } from '$lib/server/stageLoad';
import { applyMods } from '$lib/functions/statHelpers';
import { applyTrapMods } from '$lib/functions/trapHelpers';
import * as black from '../routes/[lang=lang]/stages/(is)/[name=black_maps]/stores.js';

vi.mock('$app/environment', () => ({ browser: false }));
vi.mock('../routes/stores', () => ({ cookiesEnabled: false }));

describe('Black difficulty trap stats', () => {
	it('keeps the rare box at 6250 HP on 灌水贤者 at difficulty 16, floor 1', async () => {
		const { stages } = await loadStageVariants('ISW-NO_灌水贤者', 'zh', 'ro6');
		const { mapConfig, enemies, traps } = stages[0];
		black.selectedRelics.clear();
		black.difficulty.set(16);
		black.selectedFloor.set(1);
		black.eliteMode.set(false);
		black.runes.set(mapConfig.n_mods);
		black.allMods.set(mapConfig.all_mods);
		const modifiers = get(black.statMods) as unknown as StatMods;

		const boxes = applyTrapMods(traps, modifiers, {}).filter(
			(trap) => trap.key === 'trap_322_shrbox'
		);
		expect(mapConfig.levelId).toBe('level_rogue6_1-4');
		expect(boxes).toHaveLength(2);
		for (const box of boxes) {
			expect(box.stats.hp).toBe(6250);
			expect(box.modsList[0].some((group) => group.key === 'difficulty')).toBe(false);
		}

		// Enemies still receive both the +30% HP effect and the floor multiplier.
		const mortar = enemies.find((enemy) => enemy.key === 'enemy_1024_mortar')!;
		expect(mortar).toBeDefined();
		const [display] = applyMods([mortar as unknown as EnemyDBEntry], modifiers, {});
		expect(display.forms[0].stats.hp).toBe(Math.round(mortar.stats.hp * 1.3 * 1.25));
	});
});
