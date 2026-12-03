BEGIN;
CREATE TYPE user_role AS ENUM ('user','moderator','admin');
CREATE TYPE run_status AS ENUM ('in_progress','completed','failed','abandoned');
CREATE TYPE run_visibility AS ENUM ('public','followers_only','private');
CREATE TYPE encounter_result AS ENUM ('pending','caught','fled','knocked_out','skipped');
CREATE TYPE pokemon_status AS ENUM ('party','boxed','fainted','released');
CREATE TYPE battle_type AS ENUM ('gym','rival','trainer','evil_team','elite_four','champion','wild','other');
CREATE TYPE battle_result AS ENUM ('won','lost','fled');
CREATE TYPE post_type AS ENUM ('update','encounter','battle','badge','memorial');

CREATE TABLE users (
    id serial PRIMARY KEY,
    username varchar NOT NULL UNIQUE,
    email varchar NOT NULL UNIQUE,
    password_hash varchar NOT NULL,
    role user_role NOT NULL DEFAULT 'user',
    bio text,
    profile_img varchar,
    created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE follows (
    following_user_id int REFERENCES users(id) NOT NULL,
    followed_user_id int REFERENCES users(id) NOT NULL,
    created_at timestamp NOT NULL DEFAULT now(),
    PRIMARY KEY(following_user_id,followed_user_id),
    CHECK(following_user_id<>followed_user_id)
);
CREATE INDEX ON follows(followed_user_id);

CREATE TABLE games (
    id serial PRIMARY KEY,
    title varchar NOT NULL UNIQUE,
    generation int NOT NULL,
    img varchar,
    pokeapi_version varchar UNIQUE
);

CREATE TABLE game_locations (
    id serial PRIMARY KEY,
    game_id int NOT NULL REFERENCES games(id),
    name varchar NOT NULL,
    order_index int,
    pokeapi_area varchar,
    UNIQUE(game_id,name)
);

CREATE TABLE pokemon (
    id serial PRIMARY KEY,
    pokedex_number int NOT NULL,
    name varchar NOT NULL,
    form varchar NOT NULL DEFAULT 'default',
    primary_type varchar,
    secondary_type varchar,
    img varchar,
    pokeapi_id int UNIQUE,
    UNIQUE(pokedex_number,form)
);

CREATE TABLE game_pokemon (
    game_id int REFERENCES games(id),
    pokemon_id int REFERENCES pokemon(id),
    PRIMARY KEY(game_id,pokemon_id)
);

CREATE TABLE location_pokemon (
    location_id int REFERENCES game_locations(id),
    pokemon_id int REFERENCES pokemon(id),
    encounter_method varchar NOT NULL DEFAULT 'wild',
    PRIMARY KEY(location_id,pokemon_id,encounter_method)
);

CREATE TABLE playthroughs (
    id serial PRIMARY KEY,
    user_id int NOT NULL REFERENCES users(id),
    game_id int NOT NULL REFERENCES games(id),
    name varchar NOT NULL,
    description text,
    run_status run_status NOT NULL DEFAULT 'in_progress',
    visibility run_visibility NOT NULL DEFAULT 'public',
    started_at timestamp NOT NULL DEFAULT now(),
    ended_at timestamp,
    updated_at timestamp
);
CREATE INDEX ON playthroughs(user_id);
CREATE INDEX ON playthroughs(game_id);

CREATE TABLE rulesets (
    id serial PRIMARY KEY,
    playthrough_id int NOT NULL UNIQUE REFERENCES playthroughs(id),
    dupes_clause bool NOT NULL DEFAULT true,
    shiny_clause bool NOT NULL DEFAULT true,
    level_cap bool NOT NULL DEFAULT true,
    healing_items bool NOT NULL DEFAULT false,
    set_mode bool NOT NULL DEFAULT true,
    permadeath bool NOT NULL DEFAULT true,
    one_encounter_per_location bool NOT NULL DEFAULT true,
    custom_rules jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE encounters (
    id serial PRIMARY KEY,
    playthrough_id int NOT NULL REFERENCES playthroughs(id),
    pokemon_id int REFERENCES pokemon(id),
    current_pokemon_id int REFERENCES pokemon(id),
    location_id int NOT NULL REFERENCES game_locations(id),
    nickname varchar,
    result encounter_result NOT NULL DEFAULT 'pending',
    status pokemon_status,
    encounter_level int,
    current_level int,
    party_slot int,
    is_shiny bool NOT NULL DEFAULT false,
    is_bonus_encounter bool NOT NULL DEFAULT false,
    exception_reason varchar,
    notes text,
    encountered_at timestamp,
    created_at timestamp NOT NULL DEFAULT now(),
    UNIQUE(playthrough_id,party_slot),
    CHECK(party_slot BETWEEN 1 AND 6),
    CHECK((status IS NOT DISTINCT FROM 'party'::pokemon_status) = (party_slot IS NOT NULL)),
    CHECK(status IS NULL OR result='caught'),
    CHECK(encounter_level BETWEEN 1 AND 100),
    CHECK(current_level BETWEEN 1 AND 100)
);
CREATE INDEX ON encounters(playthrough_id,location_id);
CREATE INDEX ON encounters(playthrough_id,status);

CREATE TABLE badges (
    id serial PRIMARY KEY,
    game_id int NOT NULL REFERENCES games(id),
    location_id int REFERENCES game_locations(id),
    name varchar NOT NULL,
    gym_leader varchar,
    badge_number int NOT NULL,
    level_cap int,
    img varchar,
    UNIQUE(game_id,badge_number)
);

CREATE TABLE battles (
    id serial PRIMARY KEY,
    playthrough_id int NOT NULL REFERENCES playthroughs(id),
    location_id int REFERENCES game_locations(id),
    opponent_name varchar NOT NULL,
    type battle_type NOT NULL,
    result battle_result NOT NULL,
    description text,
    battled_at timestamp NOT NULL DEFAULT now()
);
CREATE INDEX ON battles(playthrough_id,battled_at);

CREATE TABLE playthrough_badges (
    id serial PRIMARY KEY,
    playthrough_id int NOT NULL REFERENCES playthroughs(id),
    badge_id int NOT NULL REFERENCES badges(id),
    battle_id int REFERENCES battles(id),
    earned_at timestamp NOT NULL DEFAULT now(),
    UNIQUE(playthrough_id,badge_id)
);

CREATE TABLE graveyard (
    id serial PRIMARY KEY,
    encounter_id int NOT NULL UNIQUE REFERENCES encounters(id),
    battle_id int REFERENCES battles(id),
    location_id int REFERENCES game_locations(id),
    death_level int,
    cause_of_death varchar,
    memorial text,
    fainted_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE posts (
    id serial PRIMARY KEY,
    body text NOT NULL,
    user_id int NOT NULL REFERENCES users(id),
    playthrough_id int NOT NULL REFERENCES playthroughs(id),
    type post_type NOT NULL DEFAULT 'update',
    battle_id int REFERENCES battles(id),
    encounter_id int REFERENCES encounters(id),
    playthrough_badge_id int REFERENCES playthrough_badges(id),
    graveyard_id int REFERENCES graveyard(id),
    img varchar,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp
);
CREATE INDEX ON posts(user_id,created_at);
CREATE INDEX ON posts(playthrough_id,created_at);

CREATE TABLE comments (
    id serial PRIMARY KEY,
    post_id int NOT NULL REFERENCES posts(id),
    user_id int NOT NULL REFERENCES users(id),
    body text NOT NULL,
    created_at timestamp NOT NULL DEFAULT now(),
    updated_at timestamp
);
CREATE INDEX ON comments(post_id,created_at);
COMMIT;
