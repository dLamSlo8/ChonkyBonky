import { PLAYER_SIZE_PX } from '../util.js';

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
    constructor(
        name,
        num,
        description,
        effectText,
        triggeredRollEffectText,
        imageURL,
        fullImageURL,
        game,
        triggerCallback,
        coords,
        pathEle,
        animationSpeed,
        effectImageURL,
        fullImageData // { aspectRatio: string, padding: CSS string }
    ) {
        this.name = name;
        this.num = num;
        this.description = description;
        this.effectText = effectText;
        this.triggeredRollEffectText = triggeredRollEffectText ?? effectText;
        this.imageURL = imageURL;
        this.fullImageURL = fullImageURL;
        this.effectImageURL = effectImageURL;
        this.game = game;
        this.status = []; // List of string statuses
        this.triggerCallback = triggerCallback;
        this.coords = coords;
        this.pathEle = pathEle;
        this.animationSpeed = animationSpeed;
        this._playersOccupied = [];
        this.fullImageData = fullImageData;
    }


    async trigger(playerName, uiEngine, game) {
        await this.triggerCallback(playerName, uiEngine, game);
    }
    
    set playersOccupied(playerNameArr) {
        // Whenever players occupied is set, adjust all positions of players on said tile.
        const occupants = playerNameArr.filter((name) => !this.game.players[name].playerState.isJailed);

        for (let idx = 0; idx < occupants.length; idx++) {
            const playerData = this.game.players[occupants[idx]];

            switch (occupants.length) {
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
}
