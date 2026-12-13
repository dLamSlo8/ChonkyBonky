import { JAIL_CENTER_POSITION, PLAYER_SIZE_PX } from "../util.js";

export default class Jail {
    constructor(game) {
        this._playersOccupied = [];
        this.game = game;
    }

    set playersOccupied(playerNameArr) {
        // Whenever players occupied is set, adjust all positions of players on said tile.
        for (let idx = 0; idx < playerNameArr.length; idx++) {
            const playerData = this.game.players[playerNameArr[idx]];

            switch (playerNameArr.length) {
                case 1:
                    playerData.position = {
                        x: JAIL_CENTER_POSITION.x,
                        y: JAIL_CENTER_POSITION.y
                    };
                    break;
                case 2:
                    playerData.position = {
                        x: JAIL_CENTER_POSITION.x + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 ? -1 : 1),
                        y: JAIL_CENTER_POSITION.y
                    }
                    break;
                case 3:
                    playerData.position = {
                        x: JAIL_CENTER_POSITION.x + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 ? -1 : (idx === 1 ? 1 : 0)),
                        y: JAIL_CENTER_POSITION.y + (PLAYER_SIZE_PX / 2 + 3) * (idx === 0 || idx === 1 ? -1 : 1)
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