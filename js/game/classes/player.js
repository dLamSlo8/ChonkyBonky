import { htmlPlayerDecorations, htmlPlayerProtectionTooltip, htmlPlayerStateTooltip, htmlPlayerTileConsume } from "../html-blocks.js";
import { DEFAULT_MAX_ROLL, DEFAULT_MIN_ROLL, waitForDOMUpdate, sleep } from "../util.js";

export default class Player {
    /* 
        uuid (string) - Player uuid
        name ("Andy" | "David" | "Derek") - Player name
        tileNum (number) - Player's current tile (1-indexed)
        imageURL (string) - URL of player piece's image
        _position ({ x: number, y: number }) - Player position, relative to SVG board
        htmlEle (HTMLElement) - HTML element representing the player piece
        playerState ({
            turnsToSkip: number,
            isJailed: boolean,
            protection: number
        }) - Various player game state properties
    */
    constructor(
        name,
        imageURL,
        game
    ) {
        this.uuid = crypto.randomUUID();
        this.name = name;
        this.game = game;
        this._tileNum = 0;
        this.imageURL = imageURL;
        this._position = {x: 0, y: 0};
        this.htmlEle = document.querySelector(`.js-player[data-name="${name.toLowerCase()}"]`);
        this.rollRange = { min: 1, numValues: 7 };
        this.specialTileEffects = {};
        this.numProtection = 0;
        this._playerState = []; // [{ isSkip: boolean, isJail: boolean, rollMultiplier, rollRange: { minValue, numValues, exact } }]
        this._decorations = new Set();
    }

    static DECORATION_MAP = {
        'hotdog': {
            imgURL: '/img/game/status-effects/HotdogSuit.png',
            size: '71px',
            top: '64%',
            left: '45%'
        },
        'pizzahut': {
            imgURL: '/img/game/status-effects/PizzaHutHat.png',
            top: '-10.3%',
            size: '60px'
        }
    }

    set decorations(newDecorations) {
        const decorationsWrapperEle = this.htmlEle.querySelector('.js-player-decoration-wrapper');

        decorationsWrapperEle.innerHTML = htmlPlayerDecorations([...newDecorations].map((decoration) => Player.DECORATION_MAP[decoration]));

        this._decorations = newDecorations;
    }

    get decorations() {
        return this._decorations;
    }

    set tileNum(newTileNum) {
        if (newTileNum >= 21 && newTileNum <= 24) {
            this.htmlEle.setAttribute('data-hover-bridge', '');
        }
        else {
            this.htmlEle.removeAttribute('data-hover-bridge');
        }
        
        if (newTileNum === 40) {
            this.htmlEle.setAttribute('data-perma-stacked', '');
        }

        this._tileNum = newTileNum;
    }

    get tileNum() {
        return this._tileNum;
    }

    set position(position) {
        if (position === null) {
            document.documentElement.style.removeProperty(`--player-${this.name.toLowerCase()}-position-x`);
            document.documentElement.style.removeProperty(`--player-${this.name.toLowerCase()}-position-y`);
        }
        else {
            document.documentElement.style.setProperty(`--player-${this.name.toLowerCase()}-position-x`, `${position.x}px`);
            document.documentElement.style.setProperty(`--player-${this.name.toLowerCase()}-position-y`, `${position.y}px`);
        }

        this._position = {...(position ?? { x: 0, y: 0})};
    }

    set playerState(playerState) {
        this._playerState = playerState;
    }

    get playerState() {
        return this._playerState;
    }

    get buffText() {
        return this.getBuffText(this._playerState[0]);
    }

    get debuffText() {
        return this.getDebuffText(this._playerState[0]);
    }

    async addProtection(numProtection) {
        return new Promise(async (resolve) => {
            const tileConsumeEle = this.htmlEle.querySelector('.js-player__tile-consume');
            const playerImgEffectMaskEle = this.htmlEle.querySelector('.js-player-img__effect-mask');

            this.htmlEle.style.setProperty('z-index', '5');
            tileConsumeEle.innerHTML = htmlPlayerTileConsume('/img/game/status-effects/Protection.png');
            
            await waitForDOMUpdate();
            await sleep(100);

            const tileToConsumeEle = this.htmlEle.querySelector('.js-player__tile-to-consume');

            tileToConsumeEle.addEventListener('animationend', () => {
                this.htmlEle.style.removeProperty('z-index');
                tileConsumeEle.innerHTML = '';
                this.numProtection += numProtection;
            }, { once: true });

            await sleep(1000);
            
            playerImgEffectMaskEle.addEventListener('animationend', () => {
                playerImgEffectMaskEle.removeAttribute('data-color');
                resolve();
            }, { once: true });

            playerImgEffectMaskEle.setAttribute('data-color', 'green');
        })

    }

    getBuffText(playerStateObj) {
        const withoutRollRangeKeys = Object.keys(playerStateObj ?? {}).filter((key) => ['rollAdd', 'rollMultiplier'].includes(key));
        const withoutRollRange = withoutRollRangeKeys.reduce((acc, val, idx) => {
            let valAppend = '';

            switch (val) {
                case 'rollAdd':
                    const rollAdd = playerStateObj.rollAdd;

                    if (rollAdd > 0) {
                        valAppend = `+${rollAdd}`;
                    }
                    
                    break;
                case 'rollMultiplier':
                    const rollMultiplier = playerStateObj.rollMultiplier;

                    if (rollMultiplier > 1) {
                        valAppend = `x${rollMultiplier}`
                    }

                    break;
                default:
                    break;
            }
            
            return `${acc}${idx !== 0 && valAppend && acc ? ', ' : ''}${valAppend}`;
        }, '');

        let rollRangeText = '';

        if (playerStateObj?.rollRange) {
            const rollRange = playerStateObj.rollRange;
            // If max roll value is greater than default max (7, defined in util), or if exact[] range includes anything greater than default max, then it's positive, otherwise negative.
            // If max roll value is equal to default max, check to see if min value is greater than default min.
            const maxRollValue = rollRange.minValue && rollRange.numValues ? (rollRange.minValue + rollRange.numValues - 1) : Math.max(...rollRange.exact);
            const minRollValue = rollRange.minValue ?? Math.min(...rollRange.exact);

            if (maxRollValue > DEFAULT_MAX_ROLL || (maxRollValue === DEFAULT_MAX_ROLL && minRollValue > DEFAULT_MIN_ROLL)) {
                rollRangeText = rollRange.exact ? `Range: ${rollRange.exact.reduce((acc, val, idx) => `${acc}${idx !== 0 ? ', ' : ''}${val}`, '')}` : `Range: ${minRollValue} to ${maxRollValue}`;
            }
        }

        return `${withoutRollRange}${withoutRollRange && rollRangeText ? ', ' : ''}${rollRangeText}`;
    }

    getDebuffText(playerStateObj) {
        const withoutRollRangeKeys = Object.keys(playerStateObj ?? {}).filter((key) => ['rollAdd', 'rollMultiplier'].includes(key));
        const withoutRollRange = withoutRollRangeKeys.reduce((acc, val, idx) => {
            let valAppend = '';

            switch (val) {
                case 'rollAdd':
                    const rollAdd = playerStateObj.rollAdd;

                    if (rollAdd < 0) {
                        valAppend = `${rollAdd}`;
                    }
                    
                    break;
                case 'rollMultiplier':
                    const rollMultiplier = playerStateObj.rollMultiplier;

                    if (rollMultiplier < 1) {
                        valAppend = `x${rollMultiplier}`;
                    }

                    break;
                default:
                    break;
            }
            
            return `${acc}${idx !== 0 && valAppend && acc ? ', ' : ''}${valAppend}`;
        }, '');

        let rollRangeText = '';

        if (playerStateObj?.rollRange) {
            const rollRange = playerStateObj.rollRange;
            const maxRollValue = rollRange.minValue && rollRange.numValues ? (rollRange.minValue + rollRange.numValues - 1) : Math.max(...rollRange.exact);
            const minRollValue = rollRange.minValue ?? Math.min(...rollRange.exact);
            const rollRangeAddText = playerStateObj.rollRangeAdd

            if (maxRollValue < DEFAULT_MAX_ROLL || (maxRollValue === DEFAULT_MAX_ROLL && minRollValue < DEFAULT_MIN_ROLL)) {
                rollRangeText = rollRange.exact ? `Range: ${rollRange.exact.reduce((acc, val, idx) => `${acc}${idx !== 0 ? ', ' : ''}${val}`, '')}` : `Range: ${minRollValue} to ${maxRollValue}`;
            }
        }

        return `${withoutRollRange}${withoutRollRange && rollRangeText ? ', ' : ''}${rollRangeText}`;
    }

    /**
     * 
     * @param {{ 
     * isSkip?: boolean, 
     * isJail?: boolean, 
     * rollAdd?: number, 
     * rollMultiplier?: number, 
     * rollRange?: { 
     *  minValue?: number,
     *  numValues?: number,
     *  exact?: number[]
     *  add?: number[] // Add numbers to the base range
     * },
     * preRoll: {
     *  fn: () => void,
     *  tile: Tile
     * },
     * postRoll: {
     *  fn: () => void,
     *  tile: Tile
     * },
     * rollFn?: () => void,
     * tile?: Tile,
     * icon?: "DiceUp" | "DiceDown" | "Armor",
     * tileEffect?: "positive" | "negative" }[]} editsArr 
     */
    async addPlayerState(editsArr) {
        return new Promise(async (resolve) => {
            const newPlayerState = [...this.playerState];
            let hasBuff = false;
            let hasDebuff = false;
            let hasSkip = false;

            console.log(this.name);
            console.log("Old player state: ", newPlayerState);

            for (let idx = 0; idx < editsArr.length; idx++) {
                const edit = editsArr[idx];
                let currPlayerState = newPlayerState[idx];

                // When replacing rollRange, need to find previous tile affecting rollRange and delete it from either buffTiles or debuffTiles.
                if (edit.rollRange) {
                    const existingRollRangeTile = currPlayerState?.rollRange?.tile;

                    if (existingRollRangeTile) { // Search buffTiles then debuffTiles
                        let foundTileIdx = null;

                        foundTileIdx = currPlayerState?.buffTiles?.findIndex((compareTile) => existingRollRangeTile.name === compareTile.name);

                        if (foundTileIdx === undefined || foundTileIdx === -1) {
                            foundTileIdx = currPlayerState.debuffTiles.findIndex((compareTile) => existingRollRangeTile.name === compareTile.name);
                            
                            currPlayerState.debuffTiles.splice(foundTileIdx, 1);
                        }
                        else {
                            currPlayerState.buffTiles.splice(foundTileIdx, 1);
                        }
                    }
                }
                // Do the same for preRoll and postRoll
                if (edit.preRoll) {
                    const existingPreRollTile = currPlayerState?.preRoll?.tile;

                    if (existingPreRollTile) { // Search buffTiles then debuffTiles
                        let foundTileIdx = null;

                        foundTileIdx = currPlayerState?.buffTiles?.findIndex((compareTile) => existingPreRollTile.name === compareTile.name);

                        if (foundTileIdx === undefined || foundTileIdx === -1) {
                            foundTileIdx = currPlayerState.debuffTiles.findIndex((compareTile) => existingPreRollTile.name === compareTile.name);
                            
                            currPlayerState.debuffTiles.splice(foundTileIdx, 1);
                        }
                        else {
                            currPlayerState.buffTiles.splice(foundTileIdx, 1);
                        }
                    }
                }

                if (edit.postRoll) {
                    const existingPostRollTile = currPlayerState?.postRoll?.tile;

                    if (existingPostRollTile) { // Search buffTiles then debuffTiles
                        let foundTileIdx = null;

                        foundTileIdx = currPlayerState?.buffTiles?.findIndex((compareTile) => existingPostRollTile.name === compareTile.name);

                        if (foundTileIdx === undefined || foundTileIdx === -1) {
                            foundTileIdx = currPlayerState.debuffTiles.findIndex((compareTile) => existingPostRollTile.name === compareTile.name);
                            
                            currPlayerState.debuffTiles.splice(foundTileIdx, 1);
                        }
                        else {
                            currPlayerState.buffTiles.splice(foundTileIdx, 1);
                        }
                    }
                }

                if (edit.rollFn) {
                    const existingPostRollTile = currPlayerState?.rollFn?.tile;

                    if (existingPostRollTile) { // Search buffTiles then debuffTiles
                        let foundTileIdx = null;

                        foundTileIdx = currPlayerState?.buffTiles?.findIndex((compareTile) => existingPostRollTile.name === compareTile.name);

                        if (foundTileIdx === undefined || foundTileIdx === -1) {
                            foundTileIdx = currPlayerState.debuffTiles.findIndex((compareTile) => existingPostRollTile.name === compareTile.name);
                            
                            currPlayerState.debuffTiles.splice(foundTileIdx, 1);
                        }
                        else {
                            currPlayerState.buffTiles.splice(foundTileIdx, 1);
                        }
                    }
                }

                if (edit.isSkip) {
                    hasSkip = true;
                }

                const isBuff = (edit.tileEffect && edit.tileEffect === 'negative') ? false : (Player.checkStatIsBuff('rollAdd', edit.rollAdd) === true 
                    || Player.checkStatIsBuff('rollMultiplier', edit.rollMultiplier) === true 
                    || Player.checkStatIsBuff('rollRange', edit.rollRange) === true
                    || (edit.tileEffect && edit.tileEffect === 'positive')
                    || (edit.icon && (edit.icon === "DiceUp" || edit.icon === "Armor")));

                const isDebuff = (edit.tileEffect && edit.tileEffect === 'positive') ? false : (Player.checkStatIsBuff('rollAdd', edit.rollAdd) === false 
                    || Player.checkStatIsBuff('rollMultiplier', edit.rollMultiplier) === false 
                    || Player.checkStatIsBuff('rollRange', edit.rollRange) === false
                    || (edit.tileEffect && edit.tileEffect === 'negative')
                    || (edit.icon && edit.icon === "DiceDown"));


                if (isBuff) {
                    hasBuff = true;
                }

                if (isDebuff) {
                    hasDebuff = true;
                }

                let newState = {
                    ...(currPlayerState && {
                        ...currPlayerState
                    }),
                    ...(edit.isSkip && {
                        isSkip: true
                    }),
                    ...(edit.isJail && {
                        isJail: true
                    }),
                    ...(edit.rollAdd && {
                        rollAdd: (currPlayerState?.rollAdd ?? 0) + edit.rollAdd
                    }),
                    ...(edit.rollMultiplier && {
                        rollMultiplier: (currPlayerState?.rollMultiplier ?? 1) * edit.rollMultiplier
                    }),
                    ...(edit.rollFn && {
                        rollFn: {
                            ...edit.rollFn,
                            ...(edit.tile && {
                                tile: edit.tile
                            })
                        }
                    }),
                    ...(edit.rollRange && {
                        rollRange: {
                            ...edit.rollRange,
                            ...(edit.tile && {
                                tile: edit.tile
                            })
                        },
                        ...(edit.rollRange.add && {
                            rollRangeAdd: edit.rollRange.add
                        })
                    }),
                    ...(edit.preRoll && {
                        preRoll: edit.preRoll
                    }),
                    ...(edit.postRoll && {
                        postRoll: edit.postRoll
                    }),
                    ...(isBuff && edit.tile && !currPlayerState?.buffTiles?.some((tile) => tile.name === edit.tile.name) && {
                        buffTiles: [...(currPlayerState?.buffTiles ?? []), edit.tile]
                    }),
                    ...(isDebuff && edit.tile && !currPlayerState?.debuffTiles?.some((tile) => tile.name === edit.tile.name) && {
                        debuffTiles: [...(currPlayerState?.debuffTiles ?? []), edit.tile]
                    })
                };
                
                if (currPlayerState) {
                    newPlayerState[idx] = newState;
                }
                else {
                    newPlayerState.push(newState);
                }
            }

            if (this.numProtection > 0) {
                // If hasDebuff, protect from this tile, even if there is a buff.
                if (hasDebuff || hasSkip) {
                    await (() => {
                        return new Promise(async (resolve) => {
                            const tile = editsArr[0]?.tile;
                            const icon = editsArr[0]?.icon;
                            const playerProtectionEle = this.htmlEle.querySelector('.js-player__protection');
                            let imgURL;

                            if (tile) {
                                imgURL = tile.effectImageURL ?? tile.imageURL;
                            }
                            else if (icon) {
                                imgURL = `/img/game/status-effects/${icon}.png`;
                            }
                            else if (hasSkip) {
                                imgURL = '/img/game/status-effects/Skip.png';
                            }

                            playerProtectionEle.innerHTML = htmlPlayerProtectionTooltip(imgURL);
                            playerProtectionEle.removeAttribute('data-invisible');

                            await sleep(1500);
                            
                            playerProtectionEle.setAttribute('data-invisible', '');
                            playerProtectionEle.addEventListener('transitionend', () => {
                                playerProtectionEle.innerHTML = '';
                                resolve();
                            }, { once: true });
                        })
                    })();

                    this.numProtection--;
                    return resolve();
                }
            }

            const tileConsumeEle = this.htmlEle.querySelector('.js-player__tile-consume');
            const playerImgEffectMaskEle = this.htmlEle.querySelector('.js-player-img__effect-mask');

            await (() => {
                return new Promise(async (resolve) => {
                    const tile = editsArr[0]?.tile;
                    const icon = editsArr[0]?.icon;

                    if (tile || icon) {
                        this.htmlEle.style.setProperty('z-index', '5');
                        tileConsumeEle.innerHTML = htmlPlayerTileConsume(icon ? `/img/game/status-effects/${icon}.png` : (tile.effectImageURL ?? tile.imageURL));
                        
                        await waitForDOMUpdate();
                        await sleep(100);

                        const tileToConsumeEle = this.htmlEle.querySelector('.js-player__tile-to-consume');

                        tileToConsumeEle.addEventListener('animationend', () => {
                            this.htmlEle.style.removeProperty('z-index');
                            tileConsumeEle.innerHTML = '';
                        }, { once: true });

                        await sleep(1000);
                    }


                    if (hasBuff) {
                        playerImgEffectMaskEle.addEventListener('animationend', async () => {
                            if (hasDebuff) {
                                playerImgEffectMaskEle.addEventListener('animationend', () => {
                                    playerImgEffectMaskEle.removeAttribute('data-color');
                                    resolve();
                                }, { once: true });

                                playerImgEffectMaskEle.removeAttribute('data-color');
                                playerImgEffectMaskEle.setAttribute('data-color', 'red');
                            }
                            else {
                                playerImgEffectMaskEle.removeAttribute('data-color');
                                resolve();
                            }
                        }, { once: true });

                        playerImgEffectMaskEle.setAttribute('data-color', 'green');
                    }
                    else if (hasDebuff) {
                        playerImgEffectMaskEle.addEventListener('animationend', () => {
                            playerImgEffectMaskEle.removeAttribute('data-color');

                            resolve();
                        }, { once: true });

                        playerImgEffectMaskEle.setAttribute('data-color', 'red');
                    }
                    else {
                        resolve();
                    }
                })
            })();
            
            if (hasSkip) {
                const tileConsumeEle = this.htmlEle.querySelector('.js-player__tile-consume');
                const playerImgEffectMaskEle = this.htmlEle.querySelector('.js-player-img__effect-mask');

                this.htmlEle.style.setProperty('z-index', '5');
                tileConsumeEle.innerHTML = htmlPlayerTileConsume('/img/game/status-effects/Skip.png');
                
                await waitForDOMUpdate();
                await sleep(100);

                const tileToConsumeEle = this.htmlEle.querySelector('.js-player__tile-to-consume');

                tileToConsumeEle.addEventListener('animationend', () => {
                    this.htmlEle.style.removeProperty('z-index');
                    tileConsumeEle.innerHTML = '';
                }, { once: true });

                await sleep(1000);
                
                playerImgEffectMaskEle.addEventListener('animationend', () => {
                    playerImgEffectMaskEle.removeAttribute('data-color');
                    resolve();
                }, { once: true });

                playerImgEffectMaskEle.setAttribute('data-color', 'red');
            }
            else {
                resolve();
            }

            console.log("New player state: ", newPlayerState);
            this.playerState = newPlayerState;
        })
    }

    /* 
        Call when the effect isn't necessarily a buff or debuff tile that is automatically checked. Ex: Domino's move-back.
    */
    async consumeProtection(type) {
        const typeImgMap = {
            'dice-down': '/img/game/status-effects/DiceDown.png',
            'dominos': '/img/game/tiles/dominos.png'
        };

        return new Promise(async (resolve) => {
            if (this.numProtection > 0) {
                await (() => {
                    return new Promise(async (resolve) => {
                        const playerProtectionEle = this.htmlEle.querySelector('.js-player__protection');

                        playerProtectionEle.innerHTML = htmlPlayerProtectionTooltip(typeImgMap[type]);
                        playerProtectionEle.removeAttribute('data-invisible');

                        await sleep(1500);
                        
                        playerProtectionEle.setAttribute('data-invisible', '');
                        playerProtectionEle.addEventListener('transitionend', () => {
                            playerProtectionEle.innerHTML = '';
                            resolve();
                        }, { once: true });
                    })
                })();

                this.numProtection--;
                return resolve(true);
            }
            else {
                return resolve(false);
            }
        })
    }

    updatePlayerStateTooltip() {
        const stateWrapperEle = this.htmlEle.querySelector('.js-player__state-wrapper');
        const numProtection = this.numProtection;
        const numSkip = this.playerState.filter(({ isSkip }) => isSkip).length;
        const numJail = this.playerState.filter(({ isJail }) => isJail).length;
        const buffText = this.getBuffText(this.playerState[0]);
        const debuffText = this.getDebuffText(this.playerState[0]);

        let tileCountMap = {};

        for (const state of this.playerState) {
            let foundTiles = [];

            for (const tile of (state.buffTiles ?? [])) {
                tileCountMap = {
                    ...tileCountMap,
                    [tile.name]: {
                        tile,
                        count: tileCountMap[tile.name]?.count ? tileCountMap[tile.name].count + 1 : 1
                    }
                }

                foundTiles.push(tile.name);
            }

            for (const tile of (state.debuffTiles ?? [])) {
                if (!foundTiles.includes(tile.name)) {
                    tileCountMap = {
                        ...tileCountMap,
                        [tile.name]: {
                            tile,
                            count: tileCountMap[tile.name]?.count ? tileCountMap[tile.name].count + 1 : 1
                        }
                    }
                }
            }
        }

        // --- Start - Special Tiles ---
        if (this.specialTileEffects.obsessedWith) {
            tileCountMap = {
                ...tileCountMap,
                "Obsession": {
                    tile: this.game.tiles.find((tile) => tile.name === "Obsession"),
                    count: this.specialTileEffects.obsessedWith.turns
                }
            }
        }
        // --- End - Special Tiles ---

        stateWrapperEle.innerHTML = htmlPlayerStateTooltip({
            numProtection,
            numSkip,
            numJail,
            tileCountMap,
            rollBuff: buffText,
            rollDebuff: debuffText
        });
    }

    static checkStatIsBuff(stat, value) {
        if (value === undefined) {
            return null;
        }

        switch (stat) {
            case 'rollAdd':
                return value > 0;
            case 'rollMultiplier':
                return value > 1;
            case 'rollRange':
                // If max roll value is greater than default max (7, defined in util), or if exact[] range includes anything greater than default max, then it's positive, otherwise negative.
                // If max roll value is equal to default max, check to see if min value is greater than default min.
                const maxRollValue = value.minValue && value.numValues ? (value.minValue + value.numValues - 1) : Math.max(...value.exact);
                const minRollValue = value.minValue ?? Math.min(...value.exact);
                if (maxRollValue > DEFAULT_MAX_ROLL || (maxRollValue === DEFAULT_MAX_ROLL && minRollValue > DEFAULT_MIN_ROLL)) {
                    return true;
                }
                else if (maxRollValue < DEFAULT_MAX_ROLL || (maxRollValue === DEFAULT_MAX_ROLL && minRollValue < DEFAULT_MIN_ROLL)) {
                    return false;
                }
                break;
            default:
                return null;
        }
    }
}