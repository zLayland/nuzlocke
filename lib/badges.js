const kanto = [
    ['Boulder', 'Brock'],
    ['Cascade', 'Misty'],
    ['Thunder', 'Lt. Surge'],
    ['Rainbow', 'Erika'],
    ['Soul', 'Koga'],
    ['Marsh', 'Sabrina'],
    ['Volcano', 'Blaine'],
    ['Earth', 'Giovanni']
];

const johto = [
    ['Zephyr', 'Falkner'],
    ['Hive', 'Bugsy'],
    ['Plain', 'Whitney'],
    ['Fog', 'Morty'],
    ['Storm', 'Chuck'],
    ['Mineral', 'Jasmine'],
    ['Glacier', 'Pryce'],
    ['Rising', 'Clair'],
    ...kanto.map(([badge, leader]) => [
        badge, badge === 'Soul' ? 'Janine' : badge === 'Earth' ? 'Blue' : leader, 'Kanto postgame'
    ])
];

const hoenn = [
    ['Stone', 'Roxanne'],
    ['Knuckle', 'Brawly'],
    ['Dynamo', 'Wattson'],
    ['Heat', 'Flannery'],
    ['Balance', 'Norman'],
    ['Feather', 'Winona'],
    ['Mind', 'Tate & Liza'],
    ['Rain', 'Wallace']
];

const sinnoh = [
    ['Coal', 'Roark'],
    ['Forest', 'Gardenia'],
    ['Cobble', 'Maylene'],
    ['Fen', 'Crasher Wake'],
    ['Relic', 'Fantina'],
    ['Mine', 'Byron'],
    ['Icicle', 'Candice'],
    ['Beacon', 'Volkner']
];

const unova = [
    ['Trio', 'Cilan / Chili / Cress'],
    ['Basic', 'Lenora'],
    ['Insect', 'Burgh'],
    ['Bolt', 'Elesa'],
    ['Quake', 'Clay'],
    ['Jet', 'Skyla'],
    ['Freeze', 'Brycen'],
    ['Legend', 'Drayden']
];

const unovaSequels = [
    ['Basic', 'Cheren'],
    ['Toxic', 'Roxie'],
    ...unova.slice(2, 6),
    ['Legend', 'Drayden'],
    ['Wave', 'Marlon']
];

const kalos = [
    ['Bug', 'Viola'],
    ['Cliff', 'Grant'],
    ['Rumble', 'Korrina'],
    ['Plant', 'Ramos'],
    ['Voltage', 'Clemont'],
    ['Fairy', 'Valerie'],
    ['Psychic', 'Olympia'],
    ['Iceberg', 'Wulfric']
];

const galar = shield => [
    ['Grass', 'Milo'],
    ['Water', 'Nessa'],
    ['Fire', 'Kabu'],
    shield ? ['Ghost', 'Allister'] : ['Fighting', 'Bea'],
    ['Fairy', 'Opal'],
    shield ? ['Ice', 'Melony'] : ['Rock', 'Gordie'],
    ['Dark', 'Piers'],
    ['Dragon', 'Raihan']
];

const paldea = violet => [
    ['Bug', 'Katy', 'Victory Road'],
    ['Grass', 'Brassius', 'Victory Road'],
    ['Electric', 'Iono', 'Victory Road'],
    ['Water', 'Kofu', 'Victory Road'],
    ['Normal', 'Larry', 'Victory Road'],
    ['Ghost', 'Ryme', 'Victory Road'],
    ['Psychic', 'Tulip', 'Victory Road'],
    ['Ice', 'Grusha', 'Victory Road'],
    ['Stony Cliff Titan', 'Klawf', 'Path of Legends'],
    ['Open Sky Titan', 'Bombirdier', 'Path of Legends'],
    ['Lurking Steel Titan', 'Orthworm', 'Path of Legends'],
    ['Quaking Earth Titan', violet ? 'Iron Treads' : 'Great Tusk', 'Path of Legends'],
    ['False Dragon Titan', 'Dondozo & Tatsugiri', 'Path of Legends'],
    ['Dark Star', 'Giacomo', 'Starfall Street'],
    ['Fire Star', 'Mela', 'Starfall Street'],
    ['Poison Star', 'Atticus', 'Starfall Street'],
    ['Fairy Star', 'Ortega', 'Starfall Street'],
    ['Fighting Star', 'Eri', 'Starfall Street']
];

const byGeneration = {
    1: [['red blue yellow red-japan green-japan blue-japan', kanto]],
    2: [['gold silver crystal', johto]],
    3: [
        ['ruby sapphire', hoenn],
        ['emerald', [...hoenn.slice(0, 7), ['Rain', 'Juan']]],
        ['firered leafgreen', kanto]
    ],
    4: [
        ['diamond pearl', sinnoh],
        ['platinum', [...sinnoh.slice(0, 2), sinnoh[4], ...sinnoh.slice(2, 4), ...sinnoh.slice(5)]],
        ['heartgold soulsilver', johto]
    ],
    5: [
        ['black', unova],
        ['white', [...unova.slice(0, 7), ['Legend', 'Iris']]],
        ['black-2 white-2', unovaSequels]
    ],
    6: [['x y', kalos], ['omega-ruby alpha-sapphire', hoenn]],
    7: [['lets-go-pikachu lets-go-eevee', kanto]],
    8: [
        ['sword the-isle-of-armor-sword the-crown-tundra-sword', galar(false)],
        ['shield the-isle-of-armor-shield the-crown-tundra-shield', galar(true)],
        ['brilliant-diamond shining-pearl', sinnoh]
    ],
    9: [
        ['scarlet the-teal-mask-scarlet the-indigo-disk-scarlet', paldea(false)],
        ['violet the-teal-mask-violet the-indigo-disk-violet', paldea(true)]
    ]
};

export function gameBadges(generation, version) {
    const game = byGeneration[generation]?.find(([versions]) => versions.split(' ').includes(version));
    return (game?.[1] ?? []).map(([name, gym_leader, group], index) => ({
        id: 'preset-' + (index + 1),
        preset: true,
        name: name + ' Badge',
        gym_leader,
        group,
        badge_number: index + 1
    }));
}

export const badgeNameKey = name => name.trim().toLowerCase().replace(/ badge$/, '');
