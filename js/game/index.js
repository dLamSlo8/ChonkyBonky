import { playSound, sounds } from './audio.js';
import Game from './classes/game.js';
import Minigame from './classes/minigame.js';
import UIEngine from './classes/ui-engine.js';
import { htmlErrorWithHeader, htmlModal, htmlModalContent, htmlRules } from './html-blocks.js';
import { waitForDOMUpdate } from './util.js';

window.addEventListener('error', async (e) => {
    const topLevelErrorEle = document.querySelector('.js-top-level-error');

    topLevelErrorEle.innerHTML = htmlErrorWithHeader('A fatal error caused this site to go KABOOM. Please reload the page and restart the game.', typeof e === 'object' ? `${e.stack ?? e.message ?? e.name}` : e);
    document.querySelector('.js-minigame-perma-bg').setAttribute('data-invisible', '');
    document.querySelector('[data-a11y-dialog="game-modal"]').style.removeProperty('background');
    await waitForDOMUpdate();
    topLevelErrorEle.removeAttribute('data-hidden');
});

window.addEventListener('unhandledrejection', async (e) => {
    const topLevelErrorEle = document.querySelector('.js-top-level-error');

    topLevelErrorEle.innerHTML = htmlErrorWithHeader('A fatal error caused this site to go KABOOM. Please reload the page and restart the game.', typeof e.reason === 'object' ? `${e.reason.stack ?? e.reason.message ?? e.reason.name}` : e);
    document.querySelector('.js-minigame-perma-bg').setAttribute('data-invisible', '');
    document.querySelector('[data-a11y-dialog="game-modal"]').style.removeProperty('background');
    await waitForDOMUpdate();
    topLevelErrorEle.removeAttribute('data-hidden');
});

(async () => {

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

    while (true) {
        await (() => {
            return new Promise((resolve) => {

                const game = Game.init();
                const uiEngine = new UIEngine(game, document.querySelector('[data-section="game"]'), document.querySelector('[data-a11y-dialog="game-modal"]'));
                const startGameButton = document.querySelector('.js-start-game');

                game.uiEngine = uiEngine;
                game.playerOrder = ['Andy', 'David', 'Derek'];

                startGameButton.addEventListener('click', async () => {
                    try {
                        await playSound('buttonClick');
                        startGameButton.setAttribute('data-hidden', '');
                        const gameDetailsEle = document.querySelector('.js-game-details-container');
                        const roundsUntilMinigameEle = document.querySelector('.js-rounds-until-minigame');

                        roundsUntilMinigameEle.textContent = Minigame.ROUND_NUM_PARAMS.start - 1;

                        gameDetailsEle.removeAttribute('data-invisible');
                        // await uiEngine.renderInitialRoll();
                        for (const playerName of game.playerOrder) {
                            await game.movePlayerToTile(playerName, 1);
                        }

                        // const minigame = await Minigame.init({ uiEngine });

                        // await minigame.start();
                        await uiEngine.renderPlayerRoll(true);
                        startGameButton.removeAttribute('data-hidden');
                        resolve();
                    }
                    catch (error) {
                        const topLevelErrorEle = document.querySelector('.js-top-level-error');

                        topLevelErrorEle.innerHTML = htmlErrorWithHeader('A fatal error caused this site to go KABOOM. Please reload the page and restart the game.', typeof error === 'object' ? `${error.stack ?? error.message ?? error.name}` : error);
                        await waitForDOMUpdate();
                        topLevelErrorEle.removeAttribute('data-hidden');
                    }
                }, { once: true });

                // document.querySelector('.js-reveal-tiles').addEventListener('click', async () => {
                //     await Promise.all(game.tiles.map((tile) => uiEngine.renderTileOnBoard(tile)));
                // }, { once: true });

                document.querySelector('.js-rules').addEventListener('click', async () => {
                    uiEngine.dialogSlotEle.innerHTML = htmlModal({
                        title: 'Andyland Rules',
                        htmlContent: htmlModalContent(htmlRules())
                    });

                    await waitForDOMUpdate();
                    await playSound('buttonClick');

                    uiEngine.dialogAPI.show();

                    const closeBtnEle = uiEngine.dialogSlotEle.querySelector('.js-rules-close');
                    const contentWrapperEle = uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

                    closeBtnEle.addEventListener('click', async () => {
                        await playSound('buttonClick');
                        closeBtnEle.removeAttribute('data-enter-target');

                        contentWrapperEle.classList.add('select-none');
                        uiEngine.dialogAPI.hide('hide-manual');
                    }, { once: true });
                });

                // document.querySelector('.js-length-test').addEventListener('change', (e) => {
                //     game.testMovePlayerToPathLength(parseInt(e.target.value));
                // })
            })
        })();
    }

})();
