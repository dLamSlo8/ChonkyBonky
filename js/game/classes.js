import tileData from './tiles.json' with { type: 'json' };

const PLAYER_NAMES = ['Andy', 'David', 'Derek'];

export class Game {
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
    }

    /**
     * Gets absolute distance between two players on the board.
     * @param {string} player1Name Player to compare
     * @param {string} player2Name Player to compare
     * @returns {number} Distance value
     */
    getDistanceBetweenPlayers(player1Name, player2Name) {

    }

    static init() {
        const game = new this();

        // Initialize players
        const players = PLAYER_NAMES.map((name) => new Player(name));
        const playersObj = {};

        players.forEach((player) => playersObj[player.name] = player);

        // Initialize tiles
        const tiles = tileData.map(({
            name,
            description,
            effectText
        }, idx) => new Tile(name, idx + 1, description, effectText, null, game, null));

        console.log(tiles);

        game.players = playersObj;
        game.tiles = tiles;

        return game;
    }
}

export class Tile {
    constructor(
        name,
        num,
        description,
        effectText,
        imageURL,
        game,
        trigger
    ) {
        this.name = name;
        this.num = num;
        this.description = description;
        this.effectText = effectText;
        this.imageURL = imageURL;
        this.game = game;
        this.status = null;
        this.trigger = trigger;
    }
}

export class Player {
    constructor(
        name,
        imageURL,
    ) {
        this.uuid = crypto.randomUUID();
        this.name = name;
        this.tileNum = 1;
        this.turnsToSkip = 0;
        this.imageURL = imageURL;
    }
}