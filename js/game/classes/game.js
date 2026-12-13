import tileData, { tileEffectMap } from '../tile-data.js';
import { sleep, tileLengthArr, PLAYER_NAMES, TURNS_IN_JAIL, PLAYER_MOVEMENT_TRANSITION_MS, NUM_TILES, TILE_IMG_PATH, TILE_FULL_IMG_PATH } from '../util.js';
import Tile from './tile.js';
import Player from './player.js';
import UIEngine from './ui-engine.js';
import Jail from './jail.js';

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
        this.roundNum = 1;
        this.gameRootEle = document.querySelector('[data-section="game"]');
        this.gameBoardEle = document.querySelector('.js-game-board');
        this.boardPathEle = this.gameRootEle.querySelector('.js-board-line-path');
        this.moneyRaisedEle = document.querySelector('.js-total-money-raised');
        this._moneyRaised = 0;
        this.tilesDiscovered = new Set();
        this.jail = new Jail(this);
    }

    set moneyRaised(money) {
        this._moneyRaised = money;

        UIEngine.renderMoneyRaised(this.moneyRaisedEle, money);
    }

    get moneyRaised() {
        return this._moneyRaised;
    }

    /**
     * Gets absolute distance between two players on the board.
     * @param {string} player1Name Player to compare
     * @param {string} player2Name Player to compare
     * @returns {number} Distance value
     */
    getDistanceBetweenPlayers(player1Name, player2Name) {

    }

    getPlayer(playerName) {
        return this.players[playerName];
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

    async movePlayersNumTiles(playerNumTilesMap) {
        const resObj = {};

        for (const playerName of Object.keys(playerNumTilesMap)) {
            resObj[playerName] = {
                tileNum: Math.max(this.players[playerName].tileNum + playerNumTilesMap[playerName], 1),
                direction: playerNumTilesMap[playerName] > 0 ? 1 : -1
            };
        }

        await this.movePlayersToTiles(resObj);
    }

    async movePlayersToTiles(playerTilesMap) {
        let playersToMove = Object.keys(playerTilesMap).map((playerName) => this.players[playerName]).filter((player) => !player.playerState[0]?.isJail);

        let isInitialMove = true;

        while (playersToMove.length) {
            if (!isInitialMove) {
                await sleep(680);
            }
            else {
                isInitialMove = false;
            }

            let tileNumToOccupiedMap = {};
            let totalMoneyChange = 0;
            const playersToRemove = [];

            for (const player of playersToMove) {
                const playerTileObj = playerTilesMap[player.name];

                // Move both current and and new tile.
                tileNumToOccupiedMap = {
                    ...tileNumToOccupiedMap,
                    ...(
                        playerTileObj.direction === 1 ? { // New tile
                            [player.tileNum + 1]: [...(tileNumToOccupiedMap[player.tileNum + 1] ?? this.tiles[player.tileNum]._playersOccupied), player.name]
                        } : {
                            [player.tileNum - 1]: [...(tileNumToOccupiedMap[player.tileNum - 1] ?? this.tiles[player.tileNum - 2]._playersOccupied), player.name]
                        }
                    ),
                    [player.tileNum]: (tileNumToOccupiedMap[player.tileNum] ?? this.tiles[player.tileNum - 1]._playersOccupied).filter((name) => name !== player.name) // current tile
                };

                player.tileNum += (1 * playerTileObj.direction);
                totalMoneyChange += (1 * playerTileObj.direction);

                if (player.tileNum === playerTileObj.tileNum) {
                    playersToRemove.push(player.name);
                }
            }
                            
            for (const tileNum of Object.keys(tileNumToOccupiedMap)) {
                this.tiles[tileNum - 1].playersOccupied = tileNumToOccupiedMap[tileNum];
            }

            this.moneyRaised += totalMoneyChange;

            // Reduce size of playersToMove if player(s) have reached their expected tileNum.
            playersToMove = playersToMove.filter((checkPlayer) => !playersToRemove.some((playerName) => checkPlayer.name === playerName));
        }

        await sleep(350);
    }

    /**
     * Move player a specific amount of tiles (positive = forwards, negative = backwards.)
     * @param {string} playerName 
     * @param {number} numTiles 
     */

    async movePlayerNumTiles(playerName, numTiles) {
        const currentPlayerTile = this.players[playerName].tileNum;
        const newTileNum = currentPlayerTile + numTiles;

        await this.movePlayerToTile(playerName, Math.max(newTileNum, 1));
    }

    /**
     * Move player to specified tile, 1 tile at a time.
     * 1 tile at a time is necessary b/c tiles contain states that may affect the current player passing through them.
     * @param {string} playerName 
     * @param {number} tileNum 
     */
    async movePlayerToTile(playerName, tileNum) {
        const playerData = this.players[playerName];
        
        if (playerData.tileNum === tileNum || playerData.playerState[0]?.isJail) {
            return;
        }

        let isInitialMove = true;
        const direction = playerData.tileNum < tileNum ? 1 : -1; // 1 is forward, -1 is backward.

        while (playerData.tileNum !== tileNum) {
            if (!isInitialMove) {
                await sleep(680);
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
        }

        await sleep(350); // Still want to sleep a lil at the end to account for tile transition.
    }

    updateTilesDiscovered(tileName) {
        const tileDiscovered = this.tilesDiscovered.has(tileName);

        this.tilesDiscovered.add(tileName);

        return tileDiscovered;
    }

    async runNewTurn() {

    }

    async sendPlayerToJail(playerName) {
        return new Promise((resolve) => {
            const player = this.players[playerName];
            const currTile = this.tiles[player.tileNum - 1];
            const tilePlayersOccupied = [...currTile._playersOccupied];
            
            tilePlayersOccupied.splice(tilePlayersOccupied.findIndex((name) => name === playerName), 1);

            currTile.playersOccupied = tilePlayersOccupied;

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

            this.jail.playersOccupied = [...this.jail._playersOccupied, playerName];

            setTimeout(() => {
                resolve();
            }, PLAYER_MOVEMENT_TRANSITION_MS);
        })
    }

    async removePlayerFromJail(playerName) {
        return new Promise((resolve) => {
            const player = this.players[playerName];
            const currTile = this.tiles[player.tileNum - 1];

            currTile.playersOccupied = [...currTile._playersOccupied, playerName];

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

    static init() {
        const game = new this();

        // Initialize players
        const players = PLAYER_NAMES.map((name) => new Player(name));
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
        let gameTiles = [...tileData.map((tileName) => ({
            ...tileEffectMap[tileName],
            name: tileName
        }))];

        for (let tileNum = 0; tileNum < NUM_TILES - tileData.length; tileNum++) {
            const randomTileNum = Math.floor(Math.random() * tileNames.length);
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
                if (tileEffectMap[randomTile].maxOccurrences) {
                    while (tileOccurrenceMap[randomTile] === tileEffectMap[randomTile].maxOccurrences) {
                        const randomTileNum = Math.floor(Math.random() * (tileNames.length - 1));

                        randomTile = tileNames[randomTileNum];
                    }

                    tile = {
                        ...tileEffectMap[randomTile],
                        name: randomTile
                    };

                    tileOccurrenceMap[randomTile]++;
                    gameTiles.push(tile);
                }
                else {
                    tileOccurrenceMap[randomTile]++;
                    gameTiles.push(tile);
                }
            }
        }


        gameTiles = gameTiles.map(({
            name,
            description,
            effectText,
            triggeredRollEffectText,
            trigger,
            imageURL,
            fullImageURL,
            animationSpeed,
            effectImageURL,
            fullImageData
        }, idx) => new Tile(
            name, 
            idx + 1, 
            description, 
            effectText, 
            triggeredRollEffectText, 
            imageURL ?? `${TILE_IMG_PATH}${slugify(name, { lower: true, strict: true })}.png`,
            fullImageURL ?? `${TILE_FULL_IMG_PATH}${slugify(name, { lower: true, strict: true })}.webp`, 
            game, 
            trigger, 
            Game.getTileCoords(gameBoardEle, gameBoardPathEle, idx + 1), 
            gameBoardPaths[idx], 
            animationSpeed, 
            effectImageURL, 
            fullImageData
        ));
        console.log(gameTiles);

        game.players = playersObj;
        game.tiles = gameTiles;

        return game;
    }

    static rollDie(minValue=1, numValues=7) {
        const randomNum = Math.random();

        if (randomNum < 0.01) return 67;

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