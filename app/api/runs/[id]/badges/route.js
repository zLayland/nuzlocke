import { tx } from '@/lib/db';
import { badgeNameKey, gameBadges } from '@/lib/badges';
import { endpoint, fail, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    const runRecord = await getRun(user, params.id, true);
    const presets = gameBadges(runRecord.generation, runRecord.pokeapi_version);

    return tx(async query => {
        await query('SELECT id FROM games WHERE id=$1 FOR UPDATE', [runRecord.game_id]);
        const existing = await query(`SELECT b.id, b.name, b.badge_number,
            EXISTS (SELECT 1 FROM playthrough_badges pb WHERE pb.badge_id=b.id AND pb.playthrough_id=$2) AS earned
            FROM badges b WHERE b.game_id=$1 ORDER BY earned DESC, b.id`, [runRecord.game_id, params.id]);
        const storedNumbers = new Set(existing.map(badge => badge.badge_number));
        const presetNumbers = new Set(presets.map(badge => badge.badge_number));

        let badge;
        if (body.presetNumber !== undefined) {
            const preset = presets.find(entry => entry.badge_number === body.presetNumber);
            if (!preset)
                fail('Choose a badge for this game');
            badge = existing.find(entry => badgeNameKey(entry.name) === badgeNameKey(preset.name));
            if (!badge) {
                let number = preset.badge_number;
                if (storedNumbers.has(number)) {
                    // Preserve older badge records that used a different numbering scheme.
                    while (storedNumbers.has(number) || presetNumbers.has(number))
                        number++;
                }
                [badge] = await query(`INSERT INTO badges(game_id,name,gym_leader,badge_number)
                    VALUES($1,$2,$3,$4) RETURNING id`, [runRecord.game_id, preset.name, preset.gym_leader, number]);
            }
        }
        else if (body.badgeId !== undefined) {
            badge = existing.find(entry => entry.id === body.badgeId);
            if (!badge)
                fail('Choose a badge for this game');
        }
        else {
            const name = String(body.name ?? '').trim();
            const number = Number(body.number);
            if (!name || !Number.isSafeInteger(number) || number < 1)
                fail('Badge name and number are required');
            if (presets.some(entry => badgeNameKey(entry.name) === badgeNameKey(name)))
                fail('Choose the matching badge from the game catalog');
            badge = existing.find(entry => entry.badge_number === number);
            if (badge && badgeNameKey(badge.name) !== badgeNameKey(name))
                fail('That badge number is already in use');
            if (!badge) {
                if (presetNumbers.has(number))
                    fail('That number is reserved for a game badge');
                [badge] = await query(`INSERT INTO badges(game_id,name,gym_leader,badge_number,level_cap)
                    VALUES($1,$2,$3,$4,$5) RETURNING id`,
                    [runRecord.game_id, name, body.leader || null, number, body.cap || null]);
            }
        }

        if (badge.earned)
            fail('This badge is already earned', 409);
        return (await query('INSERT INTO playthrough_badges(playthrough_id,badge_id) VALUES($1,$2) RETURNING *',
            [params.id, badge.id]))[0];
    });
});
