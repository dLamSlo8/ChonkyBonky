export const waitForDOMUpdate = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
);

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const getRandomNumber = (minValue, numValues, onlyRandomValue) => { // onlyRandomValue is equivalent to returning Math.random()
  const array = new Uint32Array(1);
  
  window.crypto.getRandomValues(array);

  const randomFloat = array[0] / 0x100000000;
  return onlyRandomValue ? randomFloat : Math.floor(randomFloat * numValues) + minValue;
}

export const getRandomArrValues = (arr, numValues) => {
  let pool = [...arr];
  const count = Math.min(numValues, pool.length);

  for (let i = 0; i < count; i++) {
    const swap = getRandomNumber(i, pool.length - i);

    [pool[i], pool[swap]] = [pool[swap], pool[i]];
  }

  return pool.slice(0, count);
};

export const randomizeArr = (arr) => {
  let pool = [...arr];

  for (let i = 0; i < pool.length - 1; i++) {
    const swap = getRandomNumber(i, pool.length - i);

    [pool[i], pool[swap]] = [pool[swap], pool[i]];
  }

  return pool;
}

export const getPlayerImgURL = (playerName) => `/img/game/${playerName.toLowerCase()}-piece.png`;

export const getResolveMS = (charCount) => charCount * 15;

// Path length at which the player on the tile would be centered. (index 0 = tile 1, index 1 = tile 2, etc.)
export const tileLengthArr = [
  42, 125, 208, 292, 375, 458, 543, 625, 708, 792, 874, 958, 
  1041, 1125, 1208, 1291, 1374, 1465, 1554, 1642, 1733, 1823, 1914, 
  2002, 2095, 2186, 2278, 2374, 2458, 2542, 2625, 2707, 2791, 2874, 2958, 
  3041, 3123, 3207, 3291, 3374, 3457, 3540, 3624, 3707, 3789, 3874, 3956, 
  4040, 4124, 4206, 4290, 4374, 4456, 4540, 4624, 4707, 4790, 4873, 4953, 
  5040, 5122, 5206, 5289, 5373, 5456, 5539, 5623];

export const PLAYER_SIZE_PX = 50;

export const PLAYER_MOVEMENT_TRANSITION_MS = 200;

export const PLAYER_NAMES = ['Andy', 'David', 'Derek'];

export const TURNS_IN_JAIL = 3;

export const LEAVE_JAIL_ROLL_RESULTS = [6, 7, 67];

export const NUM_TILES = 65; // Start and finish tiles will be added in Game.init().

export const DEFAULT_MIN_ROLL = 1;

export const DEFAULT_MAX_ROLL = 7;

export const DEFAULT_CARD_ALREADY_DISCOVERED_RESOLVE_MS = 4000;

export const DEFAULT_CARD_ALREADY_DISCOVERED_DISAPPEAR_MS = 8000;

export const TILE_IMG_PATH = '/img/game/tiles/';

export const TILE_IMG_WHITE_BG_PATH = '/img/game/tiles/white_bg/';

export const TILE_FULL_IMG_PATH = '/img/game/tiles/full/';

export const ROLL_RESULT_CALC_TRANSITION_MS = 750;

export const ROLL_CHANCE_67 = 0.005;

export async function submitScore(score) {
  try {
    const res = await fetch('/api/value', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score: Math.round(score) }),
    });
    if (!res.ok) return null;
    return (await res.json()).value;   // the new total
  } catch {
    return null;
  }
}

export const ENTER_ATTRIBUTE = 'data-enter-target';

export const SOUND_CONSTANTS = {
  walk: 0.35
};