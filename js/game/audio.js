import { sleep } from "./util.js";

const tracks = {
  walk: 'SFX/character_steps/mario-64-beta-footsteps.mp3',
  jeopardy: 'SFX/minigame/jeopardy-60s.mp3',
  thirtyS: 'SFX/minigame/30s.mp3',
  thirty2S: 'SFX/minigame/30s-2.mp3',
  tenS: 'SFX/minigame/10s.mp3',
  ten2S: 'SFX/minigame/10s-2.mp3',
  keypress: 'SFX/keypress.mp3',
  diceRoll: 'SFX/dice_roll/single-dice-roll.mp3',
  buttonClick: 'SFX/button/click-final.mp3'
};

const trackVolumeMap = {
  buttonClick: 0.3
};

const trackSleepMap  = {
  buttonClick: 50
};

export async function playSound(soundName) {
  sounds[soundName].play();

  if (trackSleepMap[soundName]) {
    await sleep(trackSleepMap[soundName]);
  }
}

export const sounds = Object.fromEntries(
  Object.entries(tracks).map(([name, src]) => [
    name,
    new Howl({ src: [src], volume: trackVolumeMap[name] ?? 1 })
  ])
);
// sounds.kick.play();