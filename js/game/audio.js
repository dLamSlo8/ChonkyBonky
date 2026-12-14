Howler.autoSuspend = false;

const tracks = {
  walk: 'SFX/character_steps/mario-64-beta-footsteps.mp3',
  diceRoll: 'SFX/dice_roll/single-dice-roll.mp3'
};

export const sounds = Object.fromEntries(
  Object.entries(tracks).map(([name, src]) => [
    name,
    new Howl({ src: [src] })
  ])
);
// sounds.kick.play();