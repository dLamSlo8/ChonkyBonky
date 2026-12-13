import { JAIL_CENTER_POSITION, PLAYER_SIZE_PX } from "../util.js";

export default class Jail {
    constructor(game) {
        this._playersOccupied = [];
        this.game = game;
    }

    set playersOccupied(playerNameArr) {
        const jailRect = document.querySelector('.js-jail').getBoundingClientRect();
        const gameSectionRect = document.querySelector('[data-section="game"]').getBoundingClientRect();

        const relativeRect = {
            top: jailRect.top - gameSectionRect.top,
            left: jailRect.left - gameSectionRect.left
        };

        const jailCenterPosition = {
            x: relativeRect.left + (jailRect.width / 2) - 24, // Magic number 24 - Need to account for section padding
            y: relativeRect.top + (jailRect.height / 2) + 15 // Magic number 5 - visually centered on Jail img.
        };

        // Whenever players occupied is set, adjust all positions of players on said tile.
        for (let idx = 0; idx < playerNameArr.length; idx++) {
            const playerData = this.game.players[playerNameArr[idx]];

            switch (playerNameArr.length) {
                case 1:
                    playerData.position = {
                        x: jailCenterPosition.x,
                        y: jailCenterPosition.y
                    };
                    break;
                case 2:
                    playerData.position = {
                        x: jailCenterPosition.x + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 ? -1 : 1),
                        y: jailCenterPosition.y
                    }
                    break;
                case 3:
                    playerData.position = {
                        x: jailCenterPosition.x + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 ? -1 : (idx === 1 ? 1 : 0)),
                        y: jailCenterPosition.y + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 || idx === 1 ? -1 : 1)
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
}