import { PLAYER_SIZE_PX } from '../util.js';
import { htmlTileImg } from '../html-blocks.js';
export default class Tile {
    /* 
        name* (string) - Tile name
        num (number) - Tile number relative to the board (1-indexed)
        description* (string) - Tile description.
        effectText* (string) - Tile effect.
        triggeredRollEffectText* (string) - Tile effect text for when a tile requires a roll on trigger. Defaults to effectText.
        imageURL (string) - Small tile image.
        fullImageURL* (string) - Big, card tile image.
        game (Game) - Game object.
        triggerCallback (async (playerName, uiEngine) => void) - Callback function for triggering tile.
        coords ({ x: number, y: number }) - Coordinates of the center of the tile, relative to the board SVG.
        pathEle (HTMLElement) - HTML element of the SVG <path> representing the tile.

        * - Visible in game tile cards.
    */
    constructor({
        name,
        num,
        description,
        effectText,
        triggeredRollEffectText,
        imageURL,
        fullImageURL,
        whiteBGImageURL,
        game,
        triggerCallback,
        coords,
        pathEle,
        animationSpeed,
        effectImageURL,
        fullImageData, // { aspectRatio: string, padding: CSS string }
        _playersOccupied,
        _status,
        triggerSound,
        triggerVolume,
        isRendered
    }) {
        this.name = name;
        this.num = num;
        this.description = description;
        this.effectText = effectText;
        this.triggeredRollEffectText = triggeredRollEffectText ?? effectText;
        this.imageURL = imageURL;
        this.whiteBGImageURL = whiteBGImageURL;
        this.fullImageURL = fullImageURL;
        this.effectImageURL = effectImageURL;
        this.game = game;
        this._status = _status ?? new Set(); // List of string statuses
        this.triggerCallback = triggerCallback;
        this.coords = coords;
        this.pathEle = pathEle;
        this.animationSpeed = animationSpeed;
        this._playersOccupied = _playersOccupied ?? [];
        this.fullImageData = fullImageData;
        this.triggerSound = triggerSound;
        this.triggerVolume = triggerVolume;
        this.isRendered = isRendered ?? false;
    }

    static #STATUS_IMG_MAP = {
        vomit: '/img/game/status-effects/Vomit.png',
        money: '/img/game/status-effects/Dollars.png',
        bomb: '/img/game/status-effects/Bomb.png',
        tears: '/img/game/status-effects/tears.png'
    };

    async trigger(playerName, uiEngine, game) {
        return await this.triggerCallback(playerName, uiEngine, game);
    }
    
    set playersOccupied(playerNameArr) {
        // Whenever players occupied is set, adjust all positions of players on said tile.
        for (let idx = 0; idx < playerNameArr.length; idx++) {
            const playerData = this.game.players[playerNameArr[idx]];

            switch (playerNameArr.length) {
                case 1:
                    playerData.position = {
                        x: this.coords.x,
                        y: this.coords.y
                    };
                    break;
                case 2:
                    playerData.position = {
                        x: this.coords.x + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 ? -1 : 1),
                        y: this.coords.y
                    }
                    break;
                case 3:
                    playerData.position = {
                        x: this.coords.x + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 ? -1 : (idx === 1 ? 1 : 0)),
                        y: this.coords.y + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 || idx === 1 ? -1 : 1)
                    }
                    break;
                default:
                    break;
            }
        }

        this._playersOccupied = playerNameArr;
    }

    get playersOccupied() {
        return this._playersOccupied;
    }


    set status(newStatus) {
        const {x, y, width, height} = this.pathEle.getBBox();

        const statusesRemoved = [...this._status].filter((statusStr) => !newStatus.has(statusStr));

        console.log(newStatus);
        console.log(statusesRemoved);
        for (const status of statusesRemoved) {
            const imageEle = this.game.gameBoardEle.querySelector(`image[href="${Tile.#STATUS_IMG_MAP[status]}"][clip-path="url(#tile-${this.num})"]`);

            imageEle.remove();
        }

        for (const status of newStatus) {
            this.game.gameBoardEle.insertAdjacentHTML('beforeend', htmlTileImg(Tile.#STATUS_IMG_MAP[status], this.num, {
                x,
                y,
                width,
                height
            }));
        }

        this._status = newStatus;
    } 

    get status() {
        return this._status;
    }


    static TILE_TRIGGER_MAP = { // All triggers should either return an object with block and updatedPlayerState.
        bomb: async function(playerArr, uiEngine, game, isFromPlayerRoll) {
            if (isFromPlayerRoll && playerArr.length === 1) { // splice playerstate
                playerArr[0].playerState = playerArr[0].playerState.slice(1);
            }
            
            return {
                block: true,
                updatedPlayerState: true
            }
        },
        vomit: async function() {
            return {
                block: true
            }
        },
        money: async function(playerArr, uiEngine, game) {
            game.moneyRaised += 10;

            return {
                block: false,
                updatedPlayerState: false
            }
        },
        tears: async function(playerArr, uiEngine, game, isFromPlayerRoll) {
            if (isFromPlayerRoll && playerArr.length === 1) { // splice playerstate
                playerArr[0].playerState = playerArr[0].playerState.slice(1);
            }
            
            await playerArr[0].addPlayerState([
                {
                    isSkip: true
                }
            ]);
            await game.movePlayerNumTiles(playerArr[0].name, -1);


            return {
                block: true,
                updatedPlayerState: true
            }
        },
    }
}
