import tileData, { tileEffectMap } from '../tile-data.js';
import { sleep, tileLengthArr, PLAYER_NAMES, TURNS_IN_JAIL, PLAYER_MOVEMENT_TRANSITION_MS, NUM_TILES, TILE_IMG_PATH, TILE_FULL_IMG_PATH, ROLL_CHANCE_67, getRandomNumber, getResolveMS, TILE_IMG_WHITE_BG_PATH, SOUND_CONSTANTS, randomizeArr } from '../util.js';
import Tile from './tile.js';
import Player from './player.js';
import UIEngine from './ui-engine.js';
import Jail from './jail.js';
import Wordle from './wordle.js';
import Minigame from './minigame.js';
import { sounds } from '../audio.js';
import { htmlPlayerProtectionTooltip } from '../html-blocks.js';

export default class Game {
    constructor(
        tiles, // Tile[]
        players, // {[playerName: string]: Player}
        playerOrder // string[]
    ) {
        this.uuid = crypto.randomUUID();
        this.tiles = tiles;
        this.players = players;
        this.playerOrder = playerOrder;
        this.turnNum = 1;
        this._roundNum = 1;
        this.gameRootEle = document.querySelector('[data-section="game"]');
        this.gameBoardEle = document.querySelector('.js-game-board');
        this.boardPathEle = this.gameRootEle.querySelector('.js-board-line-path');
        this.moneyRaisedEle = document.querySelector('.js-total-money-raised');
        this.roundsUntilMinigameEle = document.querySelector('.js-rounds-until-minigame');
        this._moneyRaised = 0;
        this.tilesDiscovered = new Set();
        this.jail = new Jail(this);
        this.fetchedRandomWord = null; // Game will async fetch random word for next minigame, so players don't have to wait on the random word API.
        this.randomWordErrorMessage = null;
        this.uiEngine = null;
        this.tickBuffer = null;
    }


    set roundNum(roundNum) {
        this._roundNum = roundNum;

        if (roundNum < Minigame.ROUND_NUM_PARAMS.start) {
            UIEngine.renderRoundsUntilMinigame(this.roundsUntilMinigameEle, Minigame.ROUND_NUM_PARAMS.start - roundNum);
        }
        else {
            UIEngine.renderRoundsUntilMinigame(this.roundsUntilMinigameEle, Minigame.ROUND_NUM_PARAMS.interval - ((roundNum - Minigame.ROUND_NUM_PARAMS.start) % Minigame.ROUND_NUM_PARAMS.interval));
        }
    }

    get roundNum() {
        return this._roundNum;
    }

    set moneyRaised(money) {
        this._moneyRaised = Math.max(money, 0);

        UIEngine.renderMoneyRaised(this.moneyRaisedEle, Math.max(money, 0));
    }

    get moneyRaised() {
        return this._moneyRaised;
    }

    /**
     * Gets absolute distance between two players on the board.
     * @param {Player} player1 Player to compare
     * @param {Player} player2 Player to compare
     * @returns {number} Distance value
     */
    getDistanceBetweenPlayers(player1, player2, noAbs) {
        return noAbs ? player2.tileNum - player1.tileNum : Math.abs(player1.tileNum - player2.tileNum);
    }

    getAllPlayersWithinRange(player, tileLimit) {
        const otherPlayers = this.getOtherPlayers(player.name);

        return otherPlayers.filter((comparePlayer) => this.getDistanceBetweenPlayers(player, comparePlayer) <= tileLimit && !comparePlayer.playerState[0]?.isJail);
    }

    getClosestPlayer(player, tileLimit) {
        const otherPlayers = this.getOtherPlayers(player.name);
        let smallestDistance = 1000;
        let retPlayer = null;

        for (const comparePlayer of otherPlayers) {
            if (comparePlayer.playerState[0]?.isJail) {
                continue;
            }
            
            const distance = this.getDistanceBetweenPlayers(player, comparePlayer);

            if (distance === smallestDistance && comparePlayer.tileNum >= retPlayer.tileNum) { // Need to tie-break with player further ahead.
                retPlayer = comparePlayer;
            }
            else if (distance < smallestDistance && (!tileLimit || distance <= tileLimit)) {
                smallestDistance = distance;
                retPlayer = comparePlayer;
            }
        }

        return retPlayer;
    }

    getPlayerTile(playerName) {
        return this.tiles[this.players[playerName].tileNum - 1];
    }

    getPlayer(playerName) {
        return this.players[playerName];
    }

    getAllPlayers() {
        return this.playerOrder.map((playerName) => this.players[playerName]);
    }

    testMovePlayerToPathLength(length) {
        const boardWidth = this.gameBoardEle.clientWidth;
        const boardAttrWidth = parseInt(this.gameBoardEle.getAttribute('width')); 
        const boardScale = boardWidth / boardAttrWidth;

        const point = this.boardPathEle.getPointAtLength(length);
        const x = point.x * boardScale;
        const y = point.y * boardScale;

        this.players['Andy'].position = {
            x,
            y
        };
    }

    /**
     * 
     * @param {{
     *  [playerName: string]: number
     * }} playerNumTilesMap 
     */
    async movePlayersNumTiles(playerNumTilesMap, speedMS) { 
        const resObj = {};

        for (const playerName of Object.keys(playerNumTilesMap)) {
            if (playerNumTilesMap[playerName] < 0) { // Consume protection
                const consumed = await this.players[playerName].consumeProtection('dice-down');

                if (consumed) {
                    continue;
                }
            }

            if (this.players[playerName].specialTileEffects.obsessed) {
                resObj[this.players[playerName].specialTileEffects.obsessed.name] = {
                    tileNum: Math.min(Math.max(this.players[playerName].tileNum + playerNumTilesMap[playerName], 1), 67),
                    direction: playerNumTilesMap[playerName] > 0 ? 1 : -1
                };
            }

            if (this.players[playerName].specialTileEffects.obsessedWith) {
                continue;
            }

            resObj[playerName] = {
                tileNum: Math.min(Math.max(this.players[playerName].tileNum + playerNumTilesMap[playerName], 1), 67),
                direction: playerNumTilesMap[playerName] > 0 ? 1 : -1
            };
        }

        return await this.movePlayersToTiles(resObj, speedMS);
    }

    async movePlayersToTiles(playerTilesMap, speedMS) {
        let filteredPlayersToMove = Object.keys(playerTilesMap).map((playerName) => this.players[playerName]).filter((player) => !player.playerState[0]?.isJail);
        let isInitialMove = true;
        let playersToMove = filteredPlayersToMove.filter((player) => player.tileNum <= playerTilesMap[player.name].tileNum);
        let consumablePlayers = filteredPlayersToMove.filter((player) => player.tileNum > playerTilesMap[player.name].tileNum);

        const res = await Promise.all(consumablePlayers.map((player) => player.consumeProtection('dice-down')));
        
        res.forEach((consumed, idx) => {
            if (!consumed) {
                playersToMove.push(consumablePlayers[idx]);
            }
        });

        while (playersToMove.length) {
            if (!isInitialMove) {
                await sleep(speedMS ?? 500);
            }
            else {
                isInitialMove = false;
            }

            let tileNumToOccupiedMap = {};
            let newTileNumsPlayersMap = {}; // Need this to check for tile effects ONLY for new tiles, not previous ones.
            let totalMoneyChange = 0;
            const playersToRemove = [];

            for (const player of playersToMove) {
                const playerTileObj = playerTilesMap[player.name];
                const newTileNum =  playerTileObj.direction === 1 ? player.tileNum + 1 : player.tileNum - 1;

                if (player.tileNum === playerTileObj.tileNum) {
                    playersToRemove.push(player.name);
                    continue;
                }

                // Move both current and and new tile.
                tileNumToOccupiedMap = {
                    ...tileNumToOccupiedMap,
                    [newTileNum]: [...(tileNumToOccupiedMap[newTileNum] ?? this.tiles[newTileNum - 1]._playersOccupied), player.name],
                    [player.tileNum]: (tileNumToOccupiedMap[player.tileNum] ?? this.tiles[player.tileNum - 1]._playersOccupied).filter((name) => name !== player.name) // current tile
                };

                newTileNumsPlayersMap[newTileNum] = [...(newTileNumsPlayersMap[newTileNum] ?? []), player];

                player.tileNum += (1 * playerTileObj.direction);
                totalMoneyChange += (1 * playerTileObj.direction);

                if (player.tileNum === playerTileObj.tileNum) {
                    playersToRemove.push(player.name);
                }
            }
                            
            for (const tileNum of Object.keys(tileNumToOccupiedMap)) {
                this.tiles[tileNum - 1].playersOccupied = tileNumToOccupiedMap[tileNum];
            }

            sounds.walk.volume(SOUND_CONSTANTS.walk).play();

            this.moneyRaised += totalMoneyChange;

            // Check for end game.
            if (Object.keys(tileNumToOccupiedMap).filter((tileNum) => tileNum == 67).length) {
                await sleep(500);
                
                return {
                    gameEnded: true
                };
            }

            const newTiles = Object.keys(newTileNumsPlayersMap).map((tileNum) => this.tiles[tileNum - 1]);

            if (newTiles.some((tile) => tile.status.size)) {
                await sleep(100); // Account for tile transition

                for (const tile of newTiles) {
                    // Check for tile statuses
                    if (tile.status.size) {
                        let block = false;

                        for (const status of tile.status) {
                            const res = await Tile.TILE_TRIGGER_MAP[status](newTileNumsPlayersMap[tile.num], this.uiEngine, this);
                            
                            if (res?.block) {
                                block = true;
                            }

                            // if (res?.updatedPlayerState) {
                            //     updatedPlayerState = true;
                            // } // Unsure if we care about updatedPlayerState in this fn b/c this usually happens during a trigger, in which the current player's state is alreadyy sliced.
                        }

                        tile.status = new Set();

                        if (block) {
                            playersToRemove.push(newTileNumsPlayersMap[tile.num].map((player) => player.name));
                        }
                    }
                }
            }
            
            // Reduce size of playersToMove if player(s) have reached their expected tileNum.
            playersToMove = playersToMove.filter((checkPlayer) => !playersToRemove.some((playerName) => checkPlayer.name === playerName));
        }

        await sleep(500);

        return {};
    }

    /**
     * Move player a specific amount of tiles (positive = forwards, negative = backwards.)
     * @param {string} playerName 
     * @param {number} numTiles 
     */

    async movePlayerNumTiles(playerName, numTiles, isFromPlayerRoll, speedMS, dontConsumeProtection, ignoreBlock) { // If isFromPlayerRoll, and player state is updated, it should splice one before
        const currentPlayerTile = this.players[playerName].tileNum;
        const newTileNum = currentPlayerTile + numTiles;

        if (this.players[playerName].specialTileEffects.obsessed) {
            const playerTileMap = {
                [playerName]: numTiles,
                [this.players[playerName].specialTileEffects.obsessed.name]: numTiles
            };

            return await this.movePlayersNumTiles(playerTileMap);
        }

        if (this.players[playerName].specialTileEffects.obsessedWith) { // If obsessed, cannot move on their own.
            return ;
        }

        if (numTiles < 0 && !dontConsumeProtection) { // Consume protection
            const consumed = await this.players[playerName].consumeProtection('dice-down');

            if (consumed) {
                return ;
            }
        }

        return await this.movePlayerToTile(playerName, Math.min(Math.max(newTileNum, 1), 67), isFromPlayerRoll, speedMS, dontConsumeProtection, ignoreBlock);
    }

    /**
     * Move player to specified tile, 1 tile at a time.
     * 1 tile at a time is necessary b/c tiles contain states that may affect the current player passing through them.
     * @param {string} playerName 
     * @param {number} tileNum 
     * @returns {boolean} Whether or not the player's state was updated during this move.
     */
    async movePlayerToTile(playerName, tileNum, isFromPlayerRoll, speedMS, dontConsumeProtection, ignoreBlock) { // If isFromPlayerRoll, and player state is updated, it should splice one before updating.
        const playerData = this.players[playerName];

        if (playerData.specialTileEffects.obsessed) {
            const playerTileMap = {
                [playerName]: tileNum - playerData.tileNum,
                [playerData.specialTileEffects.obsessed.name]: tileNum - playerData.tileNum
            };
            
            return await this.movePlayersNumTiles(playerTileMap);
        }


        if (playerData.specialTileEffects.obsessedWith) { // If obsessed, cannot move on their own.
            return {};
        }

        if (playerData.tileNum > tileNum && !dontConsumeProtection) { // Consume protection
            const consumed = await playerData.consumeProtection('dice-down');

            if (consumed) {
                return ;
            }
        }
        
        if (playerData.tileNum === tileNum || playerData.playerState[0]?.isJail) {
            return {};
        }

        let isInitialMove = true;
        let updatedPlayerState = false; // Used for tile effect checking later.
        const direction = playerData.tileNum < tileNum ? 1 : -1; // 1 is forward, -1 is backward.

        while (playerData.tileNum !== tileNum) {
            if (!isInitialMove) {
                await sleep(speedMS ?? 500);
            }
            else {
                isInitialMove = false;
            }

            playerData.tileNum = playerData.tileNum + (1 * direction);
            this.moneyRaised += (1 * direction);

            const prevTileData = (direction === 1 ? playerData.tileNum > 1 : playerData.tileNum > 0) ? this.tiles[playerData.tileNum - 1 - (1 * direction)] : null;
            
            if (prevTileData) {
                const prevPlayersOccupied = [...prevTileData._playersOccupied];

                prevPlayersOccupied.splice(prevPlayersOccupied.findIndex((name) => name === playerName), 1);

                prevTileData.playersOccupied = prevPlayersOccupied;
            }

            const tileData = this.tiles[playerData.tileNum - 1];
            const newPlayersOccupied = [...tileData._playersOccupied, playerName];
            
            tileData.playersOccupied = newPlayersOccupied;
            sounds.walk.volume(SOUND_CONSTANTS.walk).play();

            // Check for tile statuses
            if (tileData.status.size) {
                await sleep(100); // Account for tile transition
                let block = false;

                for (const status of tileData.status) {
                    const res = await Tile.TILE_TRIGGER_MAP[status]([playerData], this.uiEngine, this, isFromPlayerRoll);
                    
                    if (res?.block) {
                        block = true;
                    }

                    if (res?.updatedPlayerState) {
                        updatedPlayerState = true;
                    }
                }

                tileData.status = new Set();

                if (block && !ignoreBlock) {
                    return {
                        block,
                        updatedPlayerState,
                        gameEnded: tileNum === 67
                    };
                }
            }
        }

        await sleep(500); // Still want to sleep a lil at the end to account for tile transition.
        return {
            updatedPlayerState,
            gameEnded: tileNum === 67
        };
    }

    updateTilesDiscovered(tileName) {
        const tileDiscovered = this.tilesDiscovered.has(tileName);

        this.tilesDiscovered.add(tileName);

        return tileDiscovered;
    }

    async runNewTurn() {

    }

    async sendPlayerToJail(playerName) {
        return new Promise(async (resolve) => {
            const player = this.players[playerName];
            const currTile = this.tiles[player.tileNum - 1];
            const tilePlayersOccupied = [...currTile._playersOccupied];
            
            if (player.numProtection > 0) { // If protected, ignore.
                await (() => {
                    return new Promise(async (resolve) => {
                        const playerProtectionEle = player.htmlEle.querySelector('.js-player__protection');

                        playerProtectionEle.innerHTML = htmlPlayerProtectionTooltip('/img/game/status-effects/Jail.png');
                        playerProtectionEle.removeAttribute('data-invisible');

                        await sleep(1500);
                        
                        playerProtectionEle.setAttribute('data-invisible', '');
                        playerProtectionEle.addEventListener('transitionend', () => {
                            playerProtectionEle.innerHTML = '';
                            resolve();
                        }, { once: true });
                    });
                })();

                player.numProtection--;
                return resolve();
            }

            if (player.specialTileEffects.obsessed) {
                delete player.specialTileEffects.obsessed.specialTileEffects.obsessedWith;
                delete player.specialTileEffects.obsessed;
            }

            if (!this.jail.playersOccupied.includes(playerName)) {
                tilePlayersOccupied.splice(tilePlayersOccupied.findIndex((name) => name === playerName), 1);

                currTile.playersOccupied = tilePlayersOccupied;
            }

            const newPlayerState = [...player.playerState];

            for (let idx = 0; idx < TURNS_IN_JAIL; idx++) {
                if (!newPlayerState[idx]) { 
                    newPlayerState.push({
                        isJail: true
                    });
                }
                else {
                    newPlayerState[idx] = {
                        ...newPlayerState[idx], 
                        isJail: true
                    };
                }
            }

            player.playerState = newPlayerState;

            if (!this.jail.playersOccupied.includes(playerName)) {
                this.jail.playersOccupied = [...this.jail._playersOccupied, playerName];
            }

            setTimeout(() => {
                resolve();
            }, PLAYER_MOVEMENT_TRANSITION_MS);
        })
    }

    async removePlayerFromJail(playerName) {
        return new Promise((resolve) => {
            const player = this.players[playerName];
            const currTile = this.tiles[player.tileNum - 1];

            if (!currTile.playersOccupied.includes(playerName)) {
                currTile.playersOccupied = [...currTile.playersOccupied, playerName];
            }

            const prevPlayersOccupied = [...this.jail._playersOccupied];
            const playerIndex = prevPlayersOccupied.findIndex((name) => name === playerName);

            if (playerIndex !== -1) {
                prevPlayersOccupied.splice(playerIndex, 1);

                this.jail.playersOccupied = prevPlayersOccupied;
            }

            setTimeout(() => {
                resolve();
            }, PLAYER_MOVEMENT_TRANSITION_MS);
        })

    }

    getOtherPlayers(playerName) {
        return PLAYER_NAMES.filter((name) => name !== playerName).map((name) => this.players[name]);
    }

    handlePlayerSpecialTiles(player) {
        if (player.specialTileEffects){

        }
    }
    
    handleResize() {
        const gameBoardEle = document.querySelector('.js-game-board');
        const gameBoardPathEle = gameBoardEle.querySelector('.js-board-line-path');

        this.tiles = this.tiles.map((tile, idx) => (new Tile({
            ...tile,
            coords: Game.getTileCoords(gameBoardEle, gameBoardPathEle, idx + 1)
        })));

        for (const playerName of this.playerOrder) {
            const player = this.players[playerName];
            const tile = this.tiles[player.tileNum - 1];

            if (tile?.playersOccupied) {
                tile.playersOccupied = [...tile.playersOccupied]; // Need new object reference to call setter.
            }
        }

        this.jail.playersOccupied = [...this.jail.playersOccupied];
    }

    static init() {
        const game = new this();

        // Initialize players
        const players = PLAYER_NAMES.map((name) => new Player(name, `/img/game/${name.toLowerCase()}-piece.png`, game));
        const playersObj = {};

        players.forEach((player) => {
            player.playerState = [];
            playersObj[player.name] = player;
        });

        const gameBoardEle = document.querySelector('.js-game-board');
        const gameBoardPathEle = gameBoardEle.querySelector('.js-board-line-path');
        const gameBoardPaths = gameBoardEle.querySelectorAll('path');
        
        // Initialize tiles
        const tileNames = Object.keys(tileEffectMap);
        const tileOccurrenceMap = {};
        let minOccurrenceArr = [];

        for (const tileName of tileNames) {
            const tile = tileEffectMap[tileName];

            if (tile.minOccurrences) {
                for (let i = 0; i < tile.minOccurrences; i++) {
                    minOccurrenceArr.push({
                        ...tileEffectMap[tileName],
                        name: tileName
                    });

                    tileOccurrenceMap[tileName] = tileOccurrenceMap[tileName] ? tileOccurrenceMap[tileName] + 1 : 1;
                }
            }
        }

        // let gameTiles = [...tileData.map((tileName) => ({
        //     ...tileEffectMap[tileName],
        //     name: tileName
        // }))];
        let gameTiles = [...minOccurrenceArr];
        let oldGameTiles = [...gameTiles];

        for (let tileNum = 0; tileNum < NUM_TILES - oldGameTiles.length; tileNum++) {
            const randomTileNum = getRandomNumber(0, tileNames.length);
            let randomTile = tileNames[randomTileNum];
            let tile = {
                ...tileEffectMap[randomTile],
                name: randomTile
            };

            if (!tileOccurrenceMap[randomTile]) {
                tileOccurrenceMap[randomTile] = 1;
                gameTiles.push(tile);
            }
            else {
                while (tileOccurrenceMap[randomTile] >= (tileEffectMap[randomTile].maxOccurrences ?? 1)) {
                    const randomTileNum = getRandomNumber(0, tileNames.length);

                    randomTile = tileNames[randomTileNum];

                    if (!tileOccurrenceMap[randomTile]) {
                        break;
                    }
                }

                tile = {
                    ...tileEffectMap[randomTile],
                    name: randomTile
                };

                if (!tileOccurrenceMap[randomTile]) {
                    tileOccurrenceMap[randomTile] = 1;
                }
                else {
                    tileOccurrenceMap[randomTile]++;
                }
                gameTiles.push(tile);
            }
        }

        console.log(gameTiles);
        gameTiles = randomizeArr(gameTiles);


        gameTiles = gameTiles.map(({
            name,
            description,
            effectText,
            triggeredRollEffectText,
            trigger,
            imageURL,
            fullImageURL,
            whiteBGImageURL,
            animationSpeed,
            effectImageURL,
            fullImageData,
            triggerSoundURL,
            triggerVolume
        }, idx) => new Tile({
            name, 
            num: idx + 2, 
            description, 
            effectText, 
            triggeredRollEffectText, 
            imageURL: imageURL ?? `${TILE_IMG_PATH}${slugify(name, { lower: true, strict: true })}.png`,
            fullImageURL: fullImageURL ?? `${TILE_FULL_IMG_PATH}${slugify(name, { lower: true, strict: true })}.webp`, 
            whiteBGImageURL: whiteBGImageURL ?? `${TILE_IMG_WHITE_BG_PATH}${slugify(name, { lower: true, strict: true })}.png`,
            game, 
            triggerCallback: trigger, 
            coords: Game.getTileCoords(gameBoardEle, gameBoardPathEle, idx + 2), 
            pathEle: gameBoardPaths[idx + 1], 
            animationSpeed: {
                cardAlreadyDiscovered: {
                    resolveMS: getResolveMS(description.length + effectText.length)
                },
                ...(animationSpeed ?? {})
            }, 
            effectImageURL, 
            fullImageData,
            triggerSound: new Howl({
                src: [triggerSoundURL],
                volume: triggerVolume ?? 1
            }),
            triggerVolume
        }));

        // --- Start - Add start and finish tiles ---

        gameTiles.unshift(new Tile({
            num: 1,
            game,
            coords: Game.getTileCoords(gameBoardEle, gameBoardPathEle, 1),
            pathEle: gameBoardPaths[0]
        }));

        gameTiles.push(new Tile({
            num: 67,
            game,
            coords: Game.getTileCoords(gameBoardEle, gameBoardPathEle, 67),
            pathEle: gameBoardPaths[66]
        }));

        // --- End - Add start and finish tiles ---
        console.log(gameTiles);

        game.players = playersObj;
        game.tiles = gameTiles;

        const wordListURL = 'https://raw.githubusercontent.com/dwyl/english-words/master/words_dictionary.json';

        fetch(wordListURL)
        .then((response) => response.json())
        .then((data) => {
            const wordList = Object.keys(data).filter((word) => word.length === 5);

            Wordle.validWordList = [...wordList, 'soare']; // soare was not a word in this json file lol
        })
        .catch((error) => console.error(error));

        const wordBankURL = 'https://raw.githubusercontent.com/stuartpb/wordles/main/wordles.json';

        fetch(wordBankURL)
        .then((response) => response.json())
        .then((data) => {
            Wordle.wordBank = [...data, 'soare'];
            
            Wordle.getRandomWord()
            .then((data) => {
                console.log(data);
                game.fetchedRandomWord = data;
                game.randomWordErrorMessage = null;
            })
            .catch((error) => {
                game.randomWordErrorMessage = typeof error === 'object' ? error.message : error;
            });
        })
        .catch((error) => console.error(error));

        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;

            const enterTargetBtn = document.querySelector('[data-enter-target]');

            if (enterTargetBtn) {
                e.preventDefault();
                enterTargetBtn.click();
            }
            
        });

        window.addEventListener('resize', () => {
            game.handleResize();
        });

        return game;
    }

    static rollDie(minValue=1, numValues=7) {
        const randomNum = getRandomNumber(0, 1, true);

        console.log(randomNum);

        if (randomNum < ROLL_CHANCE_67) return 67;

        return Math.floor(randomNum * numValues) + minValue;
    }

    static getTileCoords(gameBoardEle, gameBoardPathEle, tileNum) {
        const boardWidth = gameBoardEle.clientWidth;
        const boardAttrWidth = parseInt(gameBoardEle.getAttribute('width')); 
        const boardScale = boardWidth / boardAttrWidth;

        const boardPathPoint = gameBoardPathEle.getPointAtLength(tileLengthArr[tileNum - 1]);

        const x = boardPathPoint.x * boardScale;
        const y = boardPathPoint.y * boardScale;

        return {x, y};
    }
}