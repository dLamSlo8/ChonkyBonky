import { htmlCard, htmlCustomPlayerRollHeader, htmlInitialRollBase, htmlInitialRollPlayer, htmlInitialRollPlayerOrderItem, htmlModalCardDiscovered, htmlPlayerOrderItem, htmlTileClipPath, htmlTileImg, textPlayerRollHeader, htmlBasePlayerRoll, textJailRollSubheader, htmlPlayerSelector, htmlPlayerRollState, htmlModal, htmlModalContentWithHeader, htmlGameResultContent, htmlPlayerAnimator, htmlNumberSelector, htmlModalCards } from '../html-blocks.js';
import { DEFAULT_CARD_ALREADY_DISCOVERED_DISAPPEAR_MS, DEFAULT_CARD_ALREADY_DISCOVERED_RESOLVE_MS, getRandomNumber, LEAVE_JAIL_ROLL_RESULTS, ROLL_CHANCE_67, ROLL_RESULT_CALC_TRANSITION_MS, sleep, TILE_IMG_PATH, waitForDOMUpdate, getPlayerImgURL, submitScore } from '../util.js';
import Game from './game.js';
import { PLAYER_NAMES } from '../util.js';
import Minigame from './minigame.js';
import { playSound, sounds } from '../audio.js';

/**
 * UIEngine handles all the DOM manipulation required for the game.
 */
export default class UIEngine {
    constructor(game, gameRootEle, dialogRootEle) {
        this.game = game;
        this.gameRootEle = gameRootEle;
        this.gameBoardEle = gameRootEle.querySelector('.js-game-board');
        this.dialogRootEle = dialogRootEle;
        this.dialogSlotEle = dialogRootEle.querySelector('.js-dialog-slot');
        this.abortController = new AbortController();

        const dialog = new A11yDialog(dialogRootEle);

        const handleScrollLock = (e) => e.preventDefault();

        dialog.on('show', () => {
            // window.addEventListener('wheel', handleScrollLock, { passive: false });
            // window.addEventListener('touchmove', handleScrollLock, { passive: false });
            if (window.matchMedia('(orientation: landscape) and (height < 450px)').matches) {
                document.documentElement.style.overflowY = 'hidden';
                game.handleResize();
            }
        });

        dialog.on('hide', (event) => {
            if (event.detail === 'hide-manual') {
                // window.removeEventListener('wheel', handleScrollLock);
                // window.removeEventListener('touchmove', handleScrollLock);
                if (window.matchMedia('(orientation: landscape) and (height < 450px)').matches) {
                    document.documentElement.style.overflowY = '';
                    game.handleResize();
                }
 
            }
            else {
                event.preventDefault();
            }
        });

        /* 
            Close handler.
        */
        dialogRootEle.addEventListener('click', function(e) {
            if (e.target.classList.contains('js-dialog-container')) {
                dialog.hide();
            }
        });

        this.dialogAPI = dialog;
    }

    /**
     * Renders the initial roll once the game starts.
     */
    async renderInitialRoll() {
        return new Promise(async (resolve) => {
            let playerIdx = 0;

            const playerOrder = []; // { playerName: string, rollResult: number }[]

            this.dialogSlotEle.innerHTML = htmlInitialRollBase();
            await waitForDOMUpdate();

            const playerSlotEle = this.dialogSlotEle.querySelector('.js-player-slot');
            const playerOrderListEle = this.dialogSlotEle.querySelector('.js-player-order-list');
            const thisUIEngine = this;

            this.dialogAPI.show();

            async function renderIndividualRoll(playerName) {
                playerSlotEle.innerHTML = htmlInitialRollPlayer(playerName);

                await waitForDOMUpdate();

                const rollResult = Game.rollDie();
                const rollButtonEle = thisUIEngine.dialogRootEle.querySelector('.js-roll-button');

                playerOrder.push({
                    playerName,
                    rollResult,
                    playerNum: playerOrder.length
                });

                playerOrder.sort((player1, player2) => {
                    const rollResultComparison = player2.rollResult - player1.rollResult;

                    return rollResultComparison !== 0 ? rollResultComparison : (player1.playerNum - player2.playerNum);
                });

                rollButtonEle.addEventListener('click', async () => {
                    await playSound('buttonClick');
                    await thisUIEngine.renderRollDie(rollButtonEle, rollResult);
                    await sleep(1000);
                    // update player order, replace number animator with roll button again, show new player (by recursively calling the function)
                    playerOrderListEle.innerHTML = playerOrder.reduce((acc, val) => `
                        ${acc}${htmlInitialRollPlayerOrderItem(val)}
                    `, '');

                    if (playerIdx === PLAYER_NAMES.length) { // Post-roll.
                        thisUIEngine.game.playerOrder = playerOrder.map(({ playerName }) => playerName);
                        await waitForDOMUpdate();
                        await sleep(1500);
                        thisUIEngine.dialogAPI.hide('hide-manual');

                        const headerPlayerOrderEle = document.querySelector('.js-header-player-order');
                        const headerPlayerOrderListEle = document.querySelector('[data-section="header"] .js-player-order-list');

                        headerPlayerOrderEle.removeAttribute('data-hidden');
                        headerPlayerOrderListEle.innerHTML = playerOrder.reduce((acc, val) => `
                            ${acc}${htmlPlayerOrderItem(val.playerName)}
                        `, '');

                        for (const playerName of thisUIEngine.game.playerOrder) {
                            await thisUIEngine.game.movePlayerToTile(playerName, 1);
                        }

                        resolve();
                        return ;
                    }

                    const numberAnimatorEle = Array.from(rollButtonEle.parentNode.children).find((sibling) => sibling !== rollButtonEle && sibling.classList.contains('js-number-animator'));

                    rollButtonEle.removeAttribute('data-hidden');
                    numberAnimatorEle?.setAttribute('data-hidden', '');

                    await renderIndividualRoll(PLAYER_NAMES[playerIdx++]);
                }, { once: true });
            }

            await renderIndividualRoll(PLAYER_NAMES[playerIdx++]);
        })
        
    }

    async renderPlayerRoll(isInitial) {
        try {
            if (!isInitial) {
                console.log('sleeping');
                await sleep(500);
            }

            const playerName = this.game.playerOrder[this.game.turnNum - 1];
            const player = this.game.players[playerName];
            const playerState = player.playerState[0];

            if (!isInitial && this.game.turnNum === 1) {
                this.game.roundNum++;

                // Check for minigame
                if (this.game.roundNum >= Minigame.ROUND_NUM_PARAMS.start && (this.game.roundNum - Minigame.ROUND_NUM_PARAMS.start) % Minigame.ROUND_NUM_PARAMS.interval === 0) { 
                    const minigame = await Minigame.init({ uiEngine: this });

                    const gameEnded = await minigame.start();

                    if (gameEnded) {
                        await this.renderGameEnded();
                        return ;
                    }
                }
            }
            
            this.game.turnNum = (this.game.turnNum % PLAYER_NAMES.length) + 1;


            // Render active player in player order, remove active from other player.
            const playerOrderActiveItem = document.querySelector(`.js-player-order-item[data-active]`);
            const playerOrderItem = document.querySelector(`.js-player-order-item[data-name="${playerName}"]`);

            playerOrderActiveItem?.removeAttribute('data-active');
            playerOrderItem?.setAttribute('data-active', '');

            // --- Start - Handle Special Tile Effects
            if (player.specialTileEffects.obsessedWith) {
                // Can't move.
                player.playerState = player.playerState.slice(1);
                await this.renderTextOnly({
                    title: textPlayerRollHeader(playerName),
                    description: 'Skip Turn',
                    durationMS: 2750
                });

                player.updatePlayerStateTooltip();

                await this.hidePlayerRoll();
                await this.renderPlayerRoll();
                return ;
            }
            // --- End - Handle Special Tile Effects
            if (playerState?.isJail) {
                // Lookahead to see if more ifJailed, otherwise, player is out of jail.
                if (!player.playerState[1]?.isJail) {
                    player.playerState = player.playerState.slice(1); // Remove all remaining jail states.

                    await this.renderTextOnly({
                        title: textPlayerRollHeader(playerName),
                        description: 'You are now out of jail!',
                        durationMS: 2750
                    });

                    player.updatePlayerStateTooltip();

                    await this.game.removePlayerFromJail(playerName);
                    await this.hidePlayerRoll();
                    await this.renderPlayerRoll();

                    return ;
                }
                else {
                    if (playerState?.isSkip) {
                        player.playerState = player.playerState.slice(1);

                        await this.renderTextOnly({
                            title: textPlayerRollHeader(playerName),
                            description: 'Skip Turn (skip get-out-of-jail roll.)',
                            durationMS: 3500
                        });

                        player.updatePlayerStateTooltip();

                        await this.hidePlayerRoll();
                        await this.renderPlayerRoll();

                        return ;
                    }

                    // Still jailed

                    const rollResult = await this.renderRoll({
                        title: textPlayerRollHeader(playerName),
                        subtitle: textJailRollSubheader(player.playerState.filter(({ isJail }) => isJail).length - 1),
                        description: 'Roll a 6, 7, or 67 to get out of jail.',
                        descriptionTextCenter: true
                    });

                    if (LEAVE_JAIL_ROLL_RESULTS.includes(rollResult)) { // Leave jail early.
                        const newPlayerState = [...player.playerState];

                        for (const playerState of newPlayerState) {
                            delete playerState.isJail;
                        }

                        player.playerState = newPlayerState;
                        player.updatePlayerStateTooltip();

                        await this.game.removePlayerFromJail(playerName);
                        await this.hidePlayerRoll();
                        await this.renderPlayerRoll();
                    }
                    else {
                        player.playerState = player.playerState.slice(1);
                        player.updatePlayerStateTooltip();

                        await this.hidePlayerRoll();
                        await this.renderPlayerRoll();
                    }

                    return ;
                }
            }

            if (playerState?.isSkip) {
                player.playerState = player.playerState.slice(1);

                await this.renderTextOnly({
                    title: textPlayerRollHeader(playerName),
                    description: 'Skip Turn',
                    durationMS: 2750
                });

                player.updatePlayerStateTooltip();

                await this.hidePlayerRoll();
                await this.renderPlayerRoll();
                return ;
            }

            const { endRoll, gameEnded: preRollGameEnded } = (await playerState?.preRoll?.fn(player, this, this.game)) ?? {};

            if (preRollGameEnded) {
                await this.renderGameEnded();
                return ;
            }
            
            if (endRoll) {
                player.playerState = player.playerState.slice(1);

                player.updatePlayerStateTooltip();

                await this.hidePlayerRoll();
                await this.renderPlayerRoll();
                return ;
            }
            else if (playerState?.preRoll) { // If not ended, and there was a preRoll, that means turn UI is still open. close it.
                await this.hidePlayerRoll();
            }

            let rollResult = await this.renderRoll({
                title: textPlayerRollHeader(playerName),
                description: htmlPlayerRollState({
                    rollBuff: player.buffText,
                    rollDebuff: player.debuffText,
                    buffTiles: playerState?.buffTiles,
                    debuffTiles: playerState?.debuffTiles
                }),
                ...(playerState?.rollRange && {
                    rollFn() {
                        if (playerState.rollRange.minValue) {
                            const randomNum = getRandomNumber(0, 1, true);

                            if (randomNum < ROLL_CHANCE_67) return 67;

                            return Math.floor(randomNum * playerState.rollRange.numValues) + playerState.rollRange.minValue;
                        }
                        else if (playerState.rollRange.exact) {
                            const randomNum = getRandomNumber(0, 1, true);
                            
                            return playerState.rollRange.exact[Math.floor(randomNum * playerState.rollRange.exact.length)];
                        }

                        return null;
                    },
                    rollValues: (() => {
                        if (playerState.rollRange.minValue) {
                            const retArr = [];

                            for (let val = playerState.rollRange.minValue; val < playerState.rollRange.minValue + playerState.rollRange.numValues; val++) {
                                retArr.push(val);
                            }

                            return [...retArr];
                        }

                        return playerState.rollRange.exact ? [...playerState.rollRange.exact] : [];
                    })()
                }),
                ...(playerState?.rollFn && {
                    rollFn: playerState?.rollFn.fn
                }),
                rollResultModifiers: {
                    ...(playerState?.rollMultiplier && {
                        multiplier: playerState.rollMultiplier
                    }),
                    ...(playerState?.rollAdd && {
                        add: playerState.rollAdd
                    }),
                }
            });

            // --- Start - postRoll, if any ---
            const { endRoll: postEndRoll, newRollResult, gameEnded: postRollGameEnded } = (await playerState?.postRoll?.fn(player, this, this.game, rollResult)) ?? {};

            if (postRollGameEnded) {
                await this.renderGameEnded();
                return ;
            }
            
            if (postEndRoll) {
                player.playerState = player.playerState.slice(1);

                player.updatePlayerStateTooltip();

                await this.hidePlayerRoll();
                await this.renderPlayerRoll();
                return ;
            }
            else if (playerState?.postRoll) { // If not ended, and there was a postRoll, that means turn UI is still open. close it.
                await this.hidePlayerRoll();
            }

            if (newRollResult) {
                rollResult = newRollResult;
            }
            // --- End - postRoll, if any ---

            const { block, updatedPlayerState, gameEnded } = await this.game.movePlayerNumTiles(playerName, rollResult, true, 500);
            await this.hidePlayerRoll();

            if (gameEnded) {
                await this.renderGameEnded();
                return ;
            }

            if (!updatedPlayerState) { // B/c of a tile trigger, no longer need to update playerState b/c it already happened.
                player.playerState = player.playerState.slice(1);
            }

            player.updatePlayerStateTooltip();

            const newTileNum = player.tileNum;
            const newTile = this.game.tiles[newTileNum - 1];

            if (rollResult && newTileNum !== 1 && newTileNum !== 67 && !block) {
                const tileAlreadyDiscovered = this.game.updateTilesDiscovered(newTile.name);

                await this.renderTileOnBoard(newTile);

                if (!tileAlreadyDiscovered) {
                    await this.renderCardDiscovered(newTile);
                }
                else {
                    await this.renderCardAlreadyDiscovered(newTile);
                }
            }

            if (rollResult && newTileNum !== 1 && newTileNum !== 67 && !block) {
                const gameEnded = await this.game.tiles[newTileNum - 1].trigger?.(player, this, this.game);
                
                if (gameEnded) {
                    await this.renderGameEnded();
                    return ;
                }
            }
            
            if (player.specialTileEffects.obsessed) {
                player.specialTileEffects.obsessed.specialTileEffects.obsessedWith.turns--;

                if (!player.specialTileEffects.obsessed.specialTileEffects.obsessedWith.turns) {
                    delete player.specialTileEffects.obsessed.specialTileEffects.obsessedWith;
                    delete player.specialTileEffects.obsessed;
                }
            }

            for (const playerName of this.game.playerOrder) {
                this.game.players[playerName].updatePlayerStateTooltip();
            }

            await this.renderPlayerRoll();
        }
        catch (error) {
            throw error;
        }
    }

    async renderCardDiscovered(tile) {
        return new Promise(async (resolve) => {
            this.dialogSlotEle.innerHTML = htmlModalCardDiscovered(tile);
            this.dialogAPI.show();
            tile.triggerSound?.play();

            await waitForDOMUpdate();

            const closeButton = this.dialogSlotEle.querySelector('.js-card-discovered__close');

            closeButton.addEventListener('click', async () => {
                await playSound('buttonClick');
                closeButton.removeAttribute('data-enter-target');
                this.dialogAPI.hide('hide-manual');
                tile.triggerSound?.once('fade', function() {
                    tile.triggerSound?.stop();
                    tile.triggerSound?.volume(tile.triggerVolume);
                });
                tile.triggerSound?.fade(tile.triggerSound?.volume(), 0, 300);
                
                await sleep(300);
                resolve();
            }, { once: true });
        })
    }

    async renderCards(currentTileNum, numTiles, tilesToSkip) {
        return new Promise(async (resolve, reject) => {
            try {
                let tilesToRender = [];
                let discoveredArr = [];

                for (let tile = 1; tile <= numTiles; tile++) {
                    const nextTileIdx = currentTileNum + tile - 1;

                    if (tilesToSkip?.includes(nextTileIdx + 1) || nextTileIdx <= 0 || nextTileIdx >= 66) {
                        continue ;
                    }

                    const nextTile = this.game.tiles[nextTileIdx];

                    if (nextTile && !nextTile.isRendered) {
                        tilesToRender.push(nextTile);
                        discoveredArr.push(this.game.updateTilesDiscovered(nextTile.name));
                    }
                }

                if (!tilesToRender.length) { // edge cases, edge cases...
                    return resolve();
                }

                await Promise.all(tilesToRender.map((tile) => this.renderTileOnBoard(tile)));

                this.dialogSlotEle.innerHTML = htmlModalCards(tilesToRender, discoveredArr);

                await waitForDOMUpdate();

                function mobileView(abortSignal) {
                    const prevCardEle = document.querySelector('.js-card-discovered__prev');
                    const nextCardEle = document.querySelector('.js-card-discovered__next');
                    let allCardEles = Array.from(document.querySelectorAll('.js-card-discovered'));
                    let idx = 0;

                    allCardEles.filter((ele) => ele.dataset?.idx != 0)
                        .forEach((ele) => ele.setAttribute('data-hidden', ''));
                    prevCardEle.removeAttribute('data-hidden');
                    nextCardEle.removeAttribute('data-hidden');


                    prevCardEle.addEventListener('click', () => {
                        if (idx === 0) {
                            return ;
                        }
                        else if (idx === 1) {
                            prevCardEle.setAttribute('data-disabled', '');
                            nextCardEle.removeAttribute('data-disabled');
                        }
                        else if (idx === allCardEles.length - 1) {
                            nextCardEle.removeAttribute('data-disabled');
                        }

                        let currEle = allCardEles[idx--];
                        let prevEle = allCardEles[idx];

                        currEle.setAttribute('data-hidden', '');
                        prevEle.removeAttribute('data-hidden');
                    }, { signal: abortSignal });

                    nextCardEle.addEventListener('click', () => {
                        if (idx === allCardEles.length - 1) {
                            return ;
                        }
                        else if (idx === allCardEles.length - 2) {
                            nextCardEle.setAttribute('data-disabled', '');
                        }

                        prevCardEle.removeAttribute('data-disabled');

                        let currEle = allCardEles[idx++];
                        let nextEle = allCardEles[idx];

                        currEle.setAttribute('data-hidden', '');
                        nextEle.removeAttribute('data-hidden');
                    }, { signal: abortSignal });
                }

                if (numTiles <= 3) {
                    const mediaQuery = window.matchMedia('(min-width: 1350px)');
                    const prevCardEle = document.querySelector('.js-card-discovered__prev');
                    const nextCardEle = document.querySelector('.js-card-discovered__next');
                    let cardButtonsAbortController = new AbortController();

                    function handleMediaChange(e) {
                        if (e.matches) { // Desktop view
                            let allCardEles = Array.from(document.querySelectorAll('.js-card-discovered'));

                            allCardEles.forEach((ele) => ele.removeAttribute('data-hidden'));
                            cardButtonsAbortController.abort();
                            cardButtonsAbortController = new AbortController();
                            prevCardEle.setAttribute('data-hidden', '');
                            nextCardEle.setAttribute('data-hidden', '');
                        }
                        else { // Mobile view
                            mobileView(cardButtonsAbortController.signal);
                        }
                    }

                    handleMediaChange(mediaQuery);
                    mediaQuery.addEventListener('change', handleMediaChange);
                }
                else {
                    let cardButtonsAbortController = new AbortController();

                    mobileView(cardButtonsAbortController.signal);
                }
            
                const continueBtnEle = document.querySelector('.js-card-discovered__close');

                continueBtnEle.addEventListener('click', () => {
                    continueBtnEle.removeAttribute('data-enter-target');
                    this.dialogAPI.hide('hide-manual');
                    document.querySelector('.js-cards-modal').classList.add('select-none');
                    resolve();
                }, { once: true });

                this.dialogAPI.show();
            }
            catch (error) {
                reject(error);
            }
        });
    }   

    async renderTileOnBoard(tile) {
        if (tile.num === 1 || tile.num === 67) { 
            /* 
                Mainly for testing rendering all tiles at once. This should never be hit in a normal game 
                b/c the tile number is checked in renderPlayerRoll.
            */ 
            return ;
        }

        tile.isRendered = true;

        const copyTileNumArr = [41, 42, 43, 44];
        const gameBoardDefs = copyTileNumArr.includes(tile.num) ? document.querySelector('.js-game-board-copy__defs') : this.gameBoardEle.querySelector('.js-game-board__defs');
        const gameBoardEle = copyTileNumArr.includes(tile.num) ? document.querySelector('.js-game-board-copy') : this.gameBoardEle;
        
        if (!gameBoardDefs.querySelector(`#tile-${tile.num}`)) {
            const currPathD = tile.pathEle.getAttribute('d');
            const {x, y, width, height} = tile.pathEle.getBBox();

            gameBoardDefs.insertAdjacentHTML('beforeend', htmlTileClipPath(tile.num, currPathD));
            gameBoardEle.insertAdjacentHTML('beforeend', htmlTileImg(tile.whiteBGImageURL, tile.num, {
                x: x,
                y: y,
                width: width,
                height: height
            }));

            await waitForDOMUpdate();
        }
    }

    async renderCardAlreadyDiscovered(tile) {
        return new Promise(async (resolve) => {
            /**
             * 1. Add card to card display element.
             * 2. Transition in card display element.
             * 3. Start timer (5-10s?)
             * 4. Set transitionend event, which will hide card.
             */
            const cardDisplayEle = this.gameRootEle.querySelector('[data-section="card-display"]');
            const cardTimerProgressEle = cardDisplayEle.querySelector('.js-card-timer-progress-inner');
            const existingCardEle = cardDisplayEle.querySelector('.js-card');
            
            if (existingCardEle) { // If card exists, delete first.
                cardDisplayEle.setAttribute('data-invisible', '');

                await sleep(300);

                existingCardEle.remove();
                cardTimerProgressEle.removeAttribute('data-active');
                cardTimerProgressEle.style.removeProperty('--card-disappear-speed');
                cardDisplayEle.removeAttribute('data-push');
                cardDisplayEle.style.removeProperty('--translate-up');

                this.abortController.abort();
                this.abortController = new AbortController();

                await sleep(500);
            }

            cardDisplayEle.insertAdjacentHTML('afterbegin', htmlCard(tile, true, true));
            cardDisplayEle.removeAttribute('data-invisible');
            cardTimerProgressEle.setAttribute('data-active', '');

            if (tile.animationSpeed?.cardAlreadyDiscovered) {
                cardTimerProgressEle.style.setProperty('--card-disappear-speed', `${tile.animationSpeed.cardAlreadyDiscovered.disappearMS ?? DEFAULT_CARD_ALREADY_DISCOVERED_DISAPPEAR_MS}ms`);
            }

            tile.triggerSound?.play();

            cardTimerProgressEle.addEventListener('transitionend', function(e) {
                cardDisplayEle.setAttribute('data-invisible', '');
                tile.triggerSound?.once('fade', function() {
                    tile.triggerSound?.stop();
                    tile.triggerSound?.volume(tile.triggerVolume);
                });
                tile.triggerSound?.fade(tile.triggerSound?.volume(), 0, 300);

                setTimeout(() => {
                    cardDisplayEle.querySelector('.js-card')?.remove();
                    cardTimerProgressEle.removeAttribute('data-active'); 
                    cardTimerProgressEle.style.removeProperty('--card-disappear-speed');
                    cardDisplayEle.removeAttribute('data-push');
                    cardDisplayEle.style.removeProperty('--translate-up');
                }, 300);
            }, { once: true, signal: this.abortController.signal });

            setTimeout(() => {
                resolve();
            }, tile.animationSpeed?.cardAlreadyDiscovered?.resolveMS ?? DEFAULT_CARD_ALREADY_DISCOVERED_RESOLVE_MS); // Default is 4000ms.
        });
    }

    async hidePlayerRoll() {
        console.log('hiding playyer roll');
        return new Promise((resolve) => {
            const playerRollEle = this.gameRootEle.querySelector('[data-section="player-roll"]');

            playerRollEle.setAttribute('data-invisible', '');

            setTimeout(async () => {
                playerRollEle.innerHTML = htmlBasePlayerRoll;
                await waitForDOMUpdate();
                resolve();
            }, 300);
        })
    }

    async renderTextOnly({
        title,
        subtitle,
        description,
        durationMS=5000,
        resolveDurationMS=durationMS,
    }) {
        return new Promise((resolve) => {
            const playerNameEle = this.gameRootEle.querySelector('.js-player-roll-slot');
            const triggerHeaderEle = this.gameRootEle.querySelector('.js-player-roll-header-subtitle-slot');
            const rollEffectTextEle = this.gameRootEle.querySelector('.js-player-roll__trigger-effect');
            const playerRollEle = this.gameRootEle.querySelector('[data-section="player-roll"]');
            const playerRollHeight = playerRollEle.offsetHeight;
            const rollButtonEle = playerRollEle.querySelector('.js-roll-button');

            // TEST - remove
            // const rollTestWrapperEle = this.gameRootEle.querySelector('.js-roll-TEST-wrapper');
        
            playerNameEle.textContent = title;
            triggerHeaderEle.textContent = subtitle ?? '';
            rollEffectTextEle.style.setProperty('text-align', 'center');
            rollEffectTextEle.style.setProperty('font-size', '1.25rem');
            rollEffectTextEle.innerHTML = description ?? '';

            playerRollEle.removeAttribute('data-invisible');
            rollButtonEle.setAttribute('data-hidden', '');

            // TEST - remove
            // rollTestWrapperEle.setAttribute('data-hidden', '');

            const cardTimerProgressWrapperEle = this.gameRootEle.querySelector('.js-card-timer-progress');
            const cardTimerProgressEle = this.gameRootEle.querySelector('.js-player-roll-timer-progress-inner');

            cardTimerProgressWrapperEle.removeAttribute('data-invisible');
            cardTimerProgressEle.style.setProperty('--card-disappear-speed', `${durationMS}ms`);
            cardTimerProgressEle.setAttribute('data-active', '');

            // Move card to the left if it exists (TODO: up for mobile)
            const cardEle = this.gameRootEle.querySelector('[data-section="card-display"] > .js-card');

            if (cardEle) {
                cardEle.parentNode.style.setProperty('--translate-up', `-${playerRollHeight + 20}px`);
                cardEle.parentNode.setAttribute('data-push', '');
            }

            setTimeout(() => {
                resolve();
            }, resolveDurationMS);
        });
    }

    /* 
        Generic roll function. Returns roll result. Resolves after die finishes rolling.
    */
    async renderRoll({
        title,
        subtitle,
        description,
        descriptionTextCenter,
        rollFn,
        rollValues,
        rollResultModifiers
    }) {
        return new Promise((resolve) => {
            /* 
                1. Display roll UI on the bottom right of the screen.
                2. Display current user's turn (based on this.turnNum, increment it as well)
                3. Add event listener to roll button.
            */

            // Update player name in UI.
            const playerNameEle = this.gameRootEle.querySelector('.js-player-roll-slot');
            const triggerHeaderEle = this.gameRootEle.querySelector('.js-player-roll-header-subtitle-slot');
            const rollEffectTextEle = this.gameRootEle.querySelector('.js-player-roll__trigger-effect');

            // TEST - remove
            // const rollTestButtonEle = this.gameRootEle.querySelector('.js-roll-btn-TEST');

            playerNameEle.textContent = title;
            triggerHeaderEle.textContent = subtitle ?? '';
            rollEffectTextEle.innerHTML = description ?? '';

            if (descriptionTextCenter) {
                rollEffectTextEle.style.setProperty('text-align', 'center');
            }

            // Show roll button.
            const rollButtonEle = this.gameRootEle.querySelector('.js-roll-button');
            const numberAnimatorEle = Array.from(rollButtonEle.parentNode.children).find((sibling) => sibling !== rollButtonEle && sibling.classList.contains('js-number-animator'));

            // TEST - remove
            // rollTestButtonEle.removeAttribute('data-hidden');
            
            rollButtonEle.removeAttribute('data-hidden');
            rollButtonEle.setAttribute('data-enter-target', '');
            numberAnimatorEle?.setAttribute('data-hidden', '');

            // Hide button.
            const hideButtonEle = this.gameRootEle.querySelector('.js-player-roll__minus');
            const showButtonEle = this.gameRootEle.querySelector('.js-player-roll__plus');
            const headerEle = this.gameRootEle.querySelector('.js-player-roll__header');
            const contentEle = this.gameRootEle.querySelector('.js-player-roll__content');
            const playerRollEle = this.gameRootEle.querySelector('[data-section="player-roll"]');
            const playerRollHeight = playerRollEle.offsetHeight;

            hideButtonEle.removeAttribute('data-hidden');

            hideButtonEle.addEventListener('click', () => {
                headerEle.setAttribute('data-minimized', '');
                contentEle.setAttribute('data-hidden', '');
                showButtonEle.removeAttribute('data-hidden');
                hideButtonEle.setAttribute('data-hidden', '');
                playerRollEle.setAttribute('data-minimized', '');
            });

            showButtonEle.addEventListener('click', () => {
                headerEle.removeAttribute('data-minimized');
                contentEle.removeAttribute('data-hidden');
                showButtonEle.setAttribute('data-hidden', '');
                hideButtonEle.removeAttribute('data-hidden');
                playerRollEle.removeAttribute('data-minimized');
            })

            // Render player roll card.
            this.gameRootEle.querySelector('[data-section="player-roll"]').removeAttribute('data-invisible');

            // Move card to the left if it exists (TODO: up for mobile)
            const cardEle = this.gameRootEle.querySelector('[data-section="card-display"] > .js-card');

            if (cardEle) {
                cardEle.parentNode.style.setProperty('--translate-up', `-${playerRollHeight + 20}px`);
                cardEle.parentNode.setAttribute('data-push', '');
            }

            let rollResult = rollFn ? rollFn() : Game.rollDie();
            let finalRollResult = rollResult;

            finalRollResult *= (rollResultModifiers?.multiplier ?? 1);
            finalRollResult = Math.floor(finalRollResult);
            finalRollResult += (rollResultModifiers?.add ?? 0);

            rollButtonEle.addEventListener('click', async () => {
                await playSound('buttonClick');
                hideButtonEle.setAttribute('data-hidden', '');
                rollButtonEle.removeAttribute('data-enter-target');
                // document.querySelector('.js-roll-TEST-wrapper').setAttribute('data-hidden', '');
                await this.renderRollDie(rollButtonEle, rollResult, rollValues, rollResultModifiers);
                await sleep(1000);
                resolve(finalRollResult);
            }, { once: true });

            // TEST - remove
            // rollTestButtonEle.addEventListener('click', async () => {
            //     const rollResult = parseInt(document.querySelector('.js-roll-TEST').value);

            //     resolve(rollResult);
            // }, { once: true });
        })
    }

    async renderPlayerSelect({
        playerName,
        title,
        subtitle,
        description,
    }) {
        return new Promise(async (resolve) => {
            /* 
                1. Display roll UI on the bottom right of the screen.
                2. Display current user's turn (based on this.turnNum, increment it as well)
                3. Add event listener to roll button.
            */

            // Update player name in UI.
            const playerNameEle = this.gameRootEle.querySelector('.js-player-roll-slot');
            const triggerHeaderEle = this.gameRootEle.querySelector('.js-player-roll-header-subtitle-slot');
            const rollEffectTextEle = this.gameRootEle.querySelector('.js-player-roll__trigger-effect');
            const rollButtonEle = this.gameRootEle.querySelector('.js-roll-button');

            // TEST - remove
            // const rollTestWrapperEle = this.gameRootEle.querySelector('.js-roll-TEST-wrapper');

            playerNameEle.textContent = title;
            triggerHeaderEle.textContent = subtitle ?? '';
            rollEffectTextEle.textContent = description ?? '';

            rollButtonEle.setAttribute('data-hidden', '');
            rollEffectTextEle.style.setProperty('text-align', 'center');
            
            // TEST - remove
            // rollTestWrapperEle.setAttribute('data-hidden', '');

            // Insert player selectors.
            const playerSelectorEle = this.gameRootEle.querySelector('.js-player-selector-slot');

            playerSelectorEle.innerHTML = htmlPlayerSelector(playerName);
            playerSelectorEle.removeAttribute('data-hidden');

            // Hide button.
            const hideButtonEle = this.gameRootEle.querySelector('.js-player-roll__minus');
            const showButtonEle = this.gameRootEle.querySelector('.js-player-roll__plus');
            const headerEle = this.gameRootEle.querySelector('.js-player-roll__header');
            const contentEle = this.gameRootEle.querySelector('.js-player-roll__content');
            const playerRollEle = this.gameRootEle.querySelector('[data-section="player-roll"]');
            const playerRollHeight = playerRollEle.offsetHeight;

            hideButtonEle.removeAttribute('data-hidden');

            hideButtonEle.addEventListener('click', async () => {
                await playSound('buttonClick');

                headerEle.setAttribute('data-minimized', '');
                contentEle.setAttribute('data-hidden', '');
                showButtonEle.removeAttribute('data-hidden');
                hideButtonEle.setAttribute('data-hidden', '');
                playerRollEle.setAttribute('data-minimized', '');
            });

            showButtonEle.addEventListener('click', async () => {
                await playSound('buttonClick');

                headerEle.removeAttribute('data-minimized');
                contentEle.removeAttribute('data-hidden');
                showButtonEle.setAttribute('data-hidden', '');
                hideButtonEle.removeAttribute('data-hidden');
                playerRollEle.removeAttribute('data-minimized');
            });

            // Render player roll card.
            this.gameRootEle.querySelector('[data-section="player-roll"]').removeAttribute('data-invisible');

            const cardEle = this.gameRootEle.querySelector('[data-section="card-display"] > .js-card');

            if (cardEle) {
                cardEle.parentNode.style.setProperty('--translate-up', `-${playerRollHeight + 20}px`);
                cardEle.parentNode.setAttribute('data-push', '');
            }

            // const rollResult = rollFn ? rollFn() : Game.rollDie();
            await waitForDOMUpdate();
            const playerEles = playerSelectorEle.querySelectorAll('.js-player-selector');
            const thisUIEngine = this;

            playerEles.forEach((ele) => ele.addEventListener('click', async function() {
                await playSound('buttonClick');
                await thisUIEngine.hidePlayerRoll();
                resolve(thisUIEngine.game.players[ele.getAttribute('data-name')]);
            }, { once: true }));
        })
    }

     async renderNumberSelect({
        numberArr,
        title,
        subtitle,
        description,
    }) {
        return new Promise(async (resolve) => {
            const submitAbortController = new AbortController();

            const playerNameEle = this.gameRootEle.querySelector('.js-player-roll-slot');
            const triggerHeaderEle = this.gameRootEle.querySelector('.js-player-roll-header-subtitle-slot');
            const rollEffectTextEle = this.gameRootEle.querySelector('.js-player-roll__trigger-effect');
            const rollButtonEle = this.gameRootEle.querySelector('.js-roll-button');

            // TEST - remove
            // const rollTestWrapperEle = this.gameRootEle.querySelector('.js-roll-TEST-wrapper');

            playerNameEle.textContent = title;
            triggerHeaderEle.textContent = subtitle ?? '';
            rollEffectTextEle.textContent = description ?? '';

            rollButtonEle.setAttribute('data-hidden', '');
            rollEffectTextEle.style.setProperty('text-align', 'center');
            
            // TEST - remove
            // rollTestWrapperEle.setAttribute('data-hidden', '');

            // Insert player selectors.
            const numberSelectorEle = this.gameRootEle.querySelector('.js-number-selector-slot');
            const numberSubmitEle = this.gameRootEle.querySelector('.js-number-selector-button');

            numberSelectorEle.innerHTML = htmlNumberSelector(numberArr);
            numberSelectorEle.removeAttribute('data-hidden');
            numberSubmitEle.removeAttribute('data-hidden');
            numberSubmitEle.setAttribute('data-enter-target', '');

            const hideButtonEle = this.gameRootEle.querySelector('.js-player-roll__minus');
            const showButtonEle = this.gameRootEle.querySelector('.js-player-roll__plus');
            const headerEle = this.gameRootEle.querySelector('.js-player-roll__header');
            const contentEle = this.gameRootEle.querySelector('.js-player-roll__content');
            const playerRollEle = this.gameRootEle.querySelector('[data-section="player-roll"]');
            const playerRollHeight = playerRollEle.offsetHeight;

            hideButtonEle.removeAttribute('data-hidden');

            hideButtonEle.addEventListener('click', async () => {
                await playSound('buttonClick');
                headerEle.setAttribute('data-minimized', '');
                contentEle.setAttribute('data-hidden', '');
                showButtonEle.removeAttribute('data-hidden');
                hideButtonEle.setAttribute('data-hidden', '');
                playerRollEle.setAttribute('data-minimized', '');
            });

            showButtonEle.addEventListener('click', async () => {
                await playSound('buttonClick');
                headerEle.removeAttribute('data-minimized');
                contentEle.removeAttribute('data-hidden');
                showButtonEle.setAttribute('data-hidden', '');
                hideButtonEle.removeAttribute('data-hidden');
                playerRollEle.removeAttribute('data-minimized');
            });

            await waitForDOMUpdate();
            // Render player roll card.
            this.gameRootEle.querySelector('[data-section="player-roll"]').removeAttribute('data-invisible');

            const cardEle = this.gameRootEle.querySelector('[data-section="card-display"] > .js-card');

            if (cardEle) {
                // cardEle.parentNode.style.setProperty('--translate-up', `-${playerRollHeight + 20}px`);
                cardEle.parentNode.setAttribute('data-push', '');
            }

            // const rollResult = rollFn ? rollFn() : Game.rollDie();
            await waitForDOMUpdate();
            const numberEles = numberSelectorEle.querySelectorAll('.js-number-selector__number');
            let selectedNumber = null;
            const thisUIEngine = this;

            numberEles.forEach((ele) => ele.addEventListener('click', pressNumberHandler));

            numberSubmitEle.addEventListener('click', async () => {
                await playSound('buttonClick');
                if (selectedNumber !== null) {
                    numberSubmitEle.removeAttribute('data-enter-target');
                    submitAbortController.abort();
                    numberEles.forEach((ele) => ele.removeEventListener('click', pressNumberHandler));
                    await thisUIEngine.hidePlayerRoll(); 

                    resolve(parseInt(selectedNumber));
                }
            }, { signal: submitAbortController.signal });

            async function pressNumberHandler(e) {
                await playSound('buttonClick');

                if (e.target.dataset.number === selectedNumber) {
                    return ;
                }

                document.querySelector('.js-number-selector__number[data-selected]')?.removeAttribute('data-selected');
                e.target.setAttribute('data-selected', '');

                selectedNumber = e.target.dataset.number;

                numberSubmitEle.removeAttribute('data-disabled');
            }
        })
    }

    async renderGameEnded() {
        return new Promise(async (resolve) => {
            // First thing to do is send data to Upstash Redis.
            try {
                console.log(await submitScore(this.game.moneyRaised));
            }
            catch (err) {
                console.log(err);
            }

            const allPlayers = Object.values(this.game.players);
            let playersRanked = [];

            allPlayers.sort((player1, player2) => player2.tileNum - player1.tileNum);

            for (let idx = 0; idx < allPlayers.length; idx++) {
                const player = allPlayers[idx];
                const prevPlayer = allPlayers[idx - 1];
                const rank = prevPlayer ? (
                        player.tileNum === prevPlayer.tileNum ? playersRanked[idx - 1].rank : playersRanked[idx - 1].rank + 1) : 1;

                const newResult = {
                    player,
                    rank,
                };
                
                playersRanked.push(newResult);
            }

            let tiedResults = [];
            let foundTie = false;
            
            for (let idx = 0; idx < playersRanked.length; idx++) {
                const result = playersRanked[idx];
                const prevResult = playersRanked[idx - 1];

                if (prevResult) {
                    if (prevResult.rank === result.rank) {
                        foundTie = true;
                        tiedResults.push(result);
                    }
                    else {
                        if (foundTie) {
                            break;
                        }

                        tiedResults.pop();
                        tiedResults.push(result);
                    }
                }
                else {
                    tiedResults.push(result);
                }
            }

            this.dialogSlotEle.innerHTML = htmlModal({
                title: 'Game Complete',
                htmlContent: htmlModalContentWithHeader(`Congratulations, you've raised $${this.game.moneyRaised} for Andy's $23867913840913890461029340923 get-out-of-jail fund. 
                    Please play again to <s class="text-black">give us more money</s> bail our CEO out!`, htmlGameResultContent(playersRanked, foundTie ? 'Break Ties' : 'Play Again'))
            })

            await waitForDOMUpdate();

            this.dialogAPI.show();

            let minigameResultBtnEle = this.dialogSlotEle.querySelector('.js-btn__game-result');
            let minigameContentContainerEle = this.dialogSlotEle.querySelector('.js-modal__content-wrapper');
                
            if (foundTie) {
                await (() => {
                    return new Promise((resolve) => {
                        minigameResultBtnEle.addEventListener('click', async () => {
                            const finalResults = await this.handleTies(tiedResults, playersRanked);
                            
                            minigameContentContainerEle.innerHTML = htmlModalContentWithHeader(`Congratulations, you've raised $${this.game.moneyRaised} for Andy's $23867913840913890461029340923 get-out-of-jail fund. 
                            Please play again to <s class="text-black">give us more money</s> bail our CEO out!`, htmlGameResultContent(finalResults, 'Play Again'));

                            await waitForDOMUpdate();

                            minigameContentContainerEle.removeAttribute('data-invisible');
                            resolve();
                        }, { once: true });
                    })
                })();
            }

            minigameResultBtnEle = this.dialogSlotEle.querySelector('.js-btn__game-result');
            minigameContentContainerEle = this.dialogSlotEle.querySelector('.js-modal__content-wrapper');

            /* 
                1. Clear board defs.
                2. Delete all <images>.
                3. Clear all player state wrappers.
                4. Exit.
                5. Create new game with new tiles.
            */
            minigameResultBtnEle.addEventListener('click', () => {
                const boardDefs = this.gameRootEle.querySelector('.js-game-board__defs');
                const boardCopyDefs = this.gameRootEle.querySelector('.js-game-board-copy__defs');
                const boardImages = this.gameRootEle.querySelectorAll('image');
                const playerStateWrappers = this.gameRootEle.querySelectorAll('.js-player__state-wrapper');
                const gameDetailsContainer = this.gameRootEle.querySelector('.js-game-details-container');
                const headerPlayerOrder = document.querySelector('.js-header-player-order');

                this.dialogAPI.hide('hide-manual');
                minigameContentContainerEle.classList.add('select-none');

                boardImages.forEach((ele) => ele.remove());
                boardDefs.innerHTML = '';
                boardCopyDefs.innerHTML = '';


                this.game.playerOrder.forEach((playerName) => {
                    this.game.players[playerName].position = null;
                });

                playerStateWrappers.forEach((ele) => ele.innerHTML = '');
                headerPlayerOrder.setAttribute('data-hidden', '');

                gameDetailsContainer.setAttribute('data-invisible', '');
                this.game.moneyRaised = 0;
                this.game.roundNum = 1;
                resolve();
            }, { once: true });
        })
    }

    async handleTies(tiedResults, playerRanks) {
        const minigameContentContainerEle = this.dialogSlotEle.querySelector('.js-modal__content-wrapper');

        return new Promise(async (resolve) => {
            let finalResults = playerRanks.filter(({ rank }) => rank < tiedResults[0].rank);

            while (tiedResults.length > 1) {
                minigameContentContainerEle.setAttribute('data-invisible', '');

                await sleep(500);

                // --- Start - Rolling for tie ---
                minigameContentContainerEle.innerHTML = htmlModalContentWithHeader(`Rolling for rank ${tiedResults[0].rank}`, htmlPlayerAnimator());
                
                await waitForDOMUpdate();

                const playerAnimatorImgEle = this.dialogSlotEle.querySelector('.js-player-animator__img');
                const winningPlayerIdx = getRandomNumber(0, tiedResults.length);

                minigameContentContainerEle.removeAttribute('data-invisible');

                await UIEngine.spin({
                    values: tiedResults.map(({ player }) => player.name),
                    value: tiedResults[winningPlayerIdx].player.name,
                    tickFn: (value) => {
                        playerAnimatorImgEle.setAttribute('src', getPlayerImgURL(value));
                    },
                    game: this.game
                });

                await sleep(500);

                finalResults.push(tiedResults[winningPlayerIdx]);
                tiedResults.splice(winningPlayerIdx, 1);
                tiedResults = tiedResults.map((result) => ({
                    ...result,
                    rank: result.rank + 1
                }));
            }

            finalResults.push(tiedResults[0]);

            if (finalResults.length === PLAYER_NAMES.length - 1) { // If first two are tie, add last one.
                finalResults.push({
                    ...playerRanks[playerRanks.length - 1],
                    rank: playerRanks[playerRanks.length - 1].rank + 1
                });
            }

            await sleep(500);

            minigameContentContainerEle.setAttribute('data-invisible', '');

            await sleep(500);

            resolve(finalResults);
        });
    }
    /**
     * 
     * @param {*} rollButtonEle
     * @param {*} rollResult 
     */
    async renderRollDie(rollButtonEle, rollResult, rollValues=[1,2,3,4,5,6,7,67], rollResultModifiers) {
        // Get number animator sibling.
        const numberAnimatorEle = Array.from(rollButtonEle.parentNode.children).find((sibling) => sibling !== rollButtonEle && sibling.classList.contains('js-number-animator'));
        const numberEle = numberAnimatorEle.querySelector('.js-number-animator__number');

        rollButtonEle.setAttribute('data-hidden', '');
        numberAnimatorEle?.removeAttribute('data-hidden');

        await UIEngine.spin({
            values: rollValues,
            value: rollResult,
            tickFn(rollValue) {
                numberEle.textContent = rollValue;
            },
            game: this.game
        });

        if (rollResultModifiers && Object.keys(rollResultModifiers).length) {
            let newRollResult = Math.floor(rollResult * (rollResultModifiers.multiplier ?? 1));
            await sleep(700);
            // Multiply first, then add.
            numberEle.setAttribute('data-invisible', '');
            await sleep(ROLL_RESULT_CALC_TRANSITION_MS - 100);
            if (rollResultModifiers.multiplier) {
                numberEle.textContent = `x${rollResultModifiers.multiplier}`;
                numberEle.style.setProperty('--font-size', '32px');
                numberEle.removeAttribute('data-invisible');
                await sleep(ROLL_RESULT_CALC_TRANSITION_MS);
                numberEle.setAttribute('data-invisible', '');
                await sleep(ROLL_RESULT_CALC_TRANSITION_MS);
                numberEle.textContent = newRollResult;
                numberEle.style.removeProperty('--font-size');
                numberEle.removeAttribute('data-invisible');

                if (rollResultModifiers.add) {
                    await sleep(ROLL_RESULT_CALC_TRANSITION_MS);
                    numberEle.setAttribute('data-invisible', '');
                    await sleep(ROLL_RESULT_CALC_TRANSITION_MS);
                }
            }

            newRollResult += (rollResultModifiers.add ?? 0);

            if (rollResultModifiers.add) {
                numberEle.textContent = `${rollResultModifiers.add > 0 ? '+' : ''}${rollResultModifiers.add}`;
                numberEle.style.setProperty('--font-size', '32px');
                numberEle.removeAttribute('data-invisible');
                await sleep(ROLL_RESULT_CALC_TRANSITION_MS);
                numberEle.setAttribute('data-invisible', '');
                await sleep(ROLL_RESULT_CALC_TRANSITION_MS);
                numberEle.textContent = newRollResult;
                numberEle.style.removeProperty('--font-size');
                numberEle.removeAttribute('data-invisible');
            }
        }
    }

    static async renderMoneyRaised(moneyRaisedEle, money) {
        moneyRaisedEle.textContent = money;
    }

    static async renderRoundsUntilMinigame(roundsUntilMinigameEle, numRounds) {
        roundsUntilMinigameEle.textContent = numRounds;
    }

    static audioLatencyMs(ctx) {
        return ((ctx.outputLatency || 0) + (ctx.baseLatency || 0)) * 1000;
    }
    static playTick(when = 0, tickBuffer) {
        const ctx = Howler.ctx;
        const src = ctx.createBufferSource();
        src.buffer = tickBuffer;
        // Route through Howler's master gain so Howler.volume() / Howler.mute() still apply
        src.connect(Howler.masterGain || ctx.destination);
        src.start(when); // 0 or a past time means "now"
    }

    static buildSchedule(options, target, comparatorFn) {
        const steps = [];
        let i = 0, delay = 40, t = 0;
        while (true) {
            const value = options[i];
            steps.push({ value, idx: i, time: t }); // ms from start
            if (delay > 300 && (comparatorFn ? comparatorFn(target, value) : value === target)) break;
            i = (i + 1) % options.length;
            delay *= 1.1;
            t += delay;
        }
        return steps;
    }
    // static spin({
    //         values,
    //         value,
    //         tickFn,
    //         comparatorFn,
    //         game
    //     }) {
    //         const VISUAL_OFFSET_MS = 250;
    //         const ctx = Howler.ctx;
    //         const steps = UIEngine.buildSchedule(values, value, comparatorFn);
    //         console.log(ctx);
    //         console.log(steps);
    //         const start = ctx.currentTime; // small lead time

    //         steps.forEach((s) => UIEngine.playTick(start + s.time / 1000, game.tickBuffer));

    //         return new Promise(async (resolve) => {
    //             // let i = 0;
    //             // let delay = 50;
    //             let next = 0;

    //             async function tick() {
    //                 const elapsed = (ctx.currentTime - start) * 1000 - UIEngine.audioLatencyMs(ctx);

    //                 while (next < steps.length && steps[next].time <= elapsed) {
    //                     const { value, idx } = steps[next];

    //                     tickFn(value, idx, values);
    //                     next++;
    //                 }

    //                 if (next < steps.length) requestAnimationFrame(tick);
    //                 else resolve();
    //                 // if (delay > 300 && (comparatorFn ? comparatorFn(value, values[i]) : values[i] === value)) {
    //                 //     return resolve();
    //                 // }
    //                 // else {
    //                 //     sounds.diceRoll.play();
    //                 // }

    //                 // i = (i + 1) % values.length;
    //                 // delay *= 1.1; // each step is 10% slower
    //                 // setTimeout(tick, delay);
    //             }
    //             requestAnimationFrame(tick);
    //             // await tick();
    //         });
    //     }

        static spin({
            values,
            value,
            tickFn,
            comparatorFn,
        }) {
            return new Promise(async (resolve) => {
                let i = 0;
                let delay = 50;

                async function tick() {
                    while (delay <= 300 || (comparatorFn ? !comparatorFn(value, values[i]) : values[i] !== value)) {
                        tickFn(values[i], i, values);
                        await waitForDOMUpdate();
                        if (delay > 300) {
                            setTimeout(() => {
                                if (!sounds.diceRoll.playing()) {
                                    sounds.diceRoll.play();
                                }
                            }, 30);
                        } {
                            sounds.diceRoll.play();
                        }
                        await sleep(delay);
                        i = (i + 1) % values.length;
                        delay *= 1.1;
                    }
                    tickFn(values[i], i, values);
                    if (window.matchMedia('@media (orientation: landscape) and (height < 450px)').matches) {
                        sounds.diceRoll.play();
                        setTimeout(() => {
                            sounds.diceRoll.play();
                        }, 100);
                    }
                    
                    return;
                }

                await tick();
                resolve();
            });
        }
}