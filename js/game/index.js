import Game from './classes/game.js';
import Minigame from './classes/minigame.js';
import UIEngine from './classes/ui-engine.js';

const game = Game.init();
const uiEngine = new UIEngine(game, document.querySelector('[data-section="game"]'), document.querySelector('[data-a11y-dialog="game-modal"]'), dialog);
const startGameButton = document.querySelector('.js-start-game');

game.uiEngine = uiEngine;
game.playerOrder = ['Andy', 'David', 'Derek'];

startGameButton.addEventListener('click', async () => {
    startGameButton.setAttribute('data-hidden', '');
    const gameDetailsEle = document.querySelector('.js-game-details-container');
    const roundsUntilMinigameEle = document.querySelector('.js-rounds-until-minigame');

    roundsUntilMinigameEle.textContent = Minigame.ROUND_NUM_PARAMS.start - 1;

    gameDetailsEle.removeAttribute('data-hidden');
    // await uiEngine.renderInitialRoll();
    for (const playerName of game.playerOrder) {
        await game.movePlayerToTile(playerName, 1);
    }

    // const minigame = await Minigame.init({ uiEngine });

    // await minigame.start();
    await uiEngine.renderPlayerRoll(true);
}, { once: true });

document.querySelector('.js-reveal-tiles').addEventListener('click', async () => {
    await Promise.all(game.tiles.map((tile) => uiEngine.renderTileOnBoard(tile)));
});

// document.querySelector('.js-length-test').addEventListener('change', (e) => {
//     game.testMovePlayerToPathLength(parseInt(e.target.value));
// })

const leftArrow = document.querySelector('.js-left');
const rightArrow = document.querySelector('.js-right');

leftArrow.addEventListener('click', () => {
    document.querySelector('.js-game-details').removeAttribute('data-moved');
    leftArrow.setAttribute('data-hidden', '');
    rightArrow.removeAttribute('data-hidden', '');
});

rightArrow.addEventListener('click', () => {
    document.querySelector('.js-game-details').setAttribute('data-moved', '');
    rightArrow.setAttribute('data-hidden', '');
    leftArrow.removeAttribute('data-hidden', '');
});

