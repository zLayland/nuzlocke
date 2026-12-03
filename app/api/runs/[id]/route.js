import { q } from '@/lib/db';
import { gameBadges, badgeNameKey } from '@/lib/badges';
import { endpoint, getRun } from '@/lib/http';

export const GET = endpoint(async ({ user, params, body }) => {
    const runRecord = await getRun(user, params.id);
    const [encounters, battles, badges, graveyard, rs, posts, locations, badgeCatalog] = await Promise.all([
        q(`SELECT e.*,l.name location,l.pokeapi_area location_key,p.name pokemon,p.img,p.primary_type,p.secondary_type FROM encounters e
        JOIN game_locations l ON l.id=e.location_id
        LEFT JOIN pokemon p ON p.id=COALESCE(e.current_pokemon_id,e.pokemon_id)
        WHERE e.playthrough_id=$1
        ORDER BY e.id`, [params.id]),
        q('SELECT * FROM battles WHERE playthrough_id=$1 ORDER BY id DESC', [params.id]),
        q(`SELECT pb.*,ba.name,ba.gym_leader,ba.level_cap,ba.badge_number FROM playthrough_badges pb
        JOIN badges ba ON ba.id=pb.badge_id
        WHERE pb.playthrough_id=$1
        ORDER BY ba.badge_number`, [params.id]),
        q(`SELECT g.*,e.nickname,p.name pokemon,p.img FROM graveyard g
        JOIN encounters e ON e.id=g.encounter_id
        LEFT JOIN pokemon p ON p.id=COALESCE(e.current_pokemon_id,e.pokemon_id)
        WHERE e.playthrough_id=$1`, [params.id]),
        q('SELECT * FROM rulesets WHERE playthrough_id=$1', [params.id]),
        q(`SELECT p.*,s.username,COALESCE((SELECT json_agg(json_build_object('id',c.id,'body',c.body,'username',cu.username)
        ORDER BY c.created_at) FROM comments c
        JOIN users cu ON cu.id=c.user_id
        WHERE c.post_id=p.id),'[]') comments FROM posts p
        JOIN users s ON s.id=p.user_id
        WHERE p.playthrough_id=$1
        ORDER BY p.created_at DESC`, [params.id]),
        q('SELECT * FROM game_locations WHERE game_id=$1 ORDER BY name', [runRecord.game_id]),
        q('SELECT id, name, gym_leader, badge_number, level_cap FROM badges WHERE game_id=$1 ORDER BY badge_number', [runRecord.game_id])
    ]);
    const presets = gameBadges(runRecord.generation, runRecord.pokeapi_version);
    const presetsByName = new Map(presets.map(badge => [badgeNameKey(badge.name), badge]));
    const earned = badges.map(badge => {
        const preset = presetsByName.get(badgeNameKey(badge.name));
        return preset ? { ...badge, name: preset.name, badge_number: preset.badge_number, preset: true } : badge;
    }).sort((a, b) => a.badge_number - b.badge_number);
    const custom = badgeCatalog.filter(badge => !presetsByName.has(badgeNameKey(badge.name)));
    const reservedNumbers = new Set([...presets, ...badgeCatalog].map(badge => badge.badge_number));
    let nextBadgeNumber = 1;
    while (reservedNumbers.has(nextBadgeNumber))
        nextBadgeNumber++;
    return {
        ...runRecord, encounters, battles, badges: earned, graveyard, rules: rs[0], posts, locations,
        badge_catalog: [...presets, ...custom], next_badge_number: nextBadgeNumber
    };
});
