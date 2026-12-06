import { htmlPlayerStateTooltip, htmlPlayerTileConsume } from "../html-blocks.js";
import { DEFAULT_MAX_ROLL, waitForDOMUpdate, sleep } from "../util.js";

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
    ) {
        this.uuid = crypto.randomUUID();
        this.name = name;
        this.tileNum = 0;
        this.imageURL = imageURL;
        this._position = {x: 0, y: 0};
        this.htmlEle = document.querySelector(`.js-player[data-name="${name.toLowerCase()}"]`);
        this.rollRange = { min: 1, numValues: 7 };
        this.turnState = []; // [{ tilesToAdd, tileMultiplier }]
        this._playerState = []; // [{ isSkip: boolean, isJail: boolean, rollMultiplier, rollRange }]
    }

    set position(position) {
        document.documentElement.style.setProperty(`--player-${this.name.toLowerCase()}-position-x`, `${position.x}px`);
        document.documentElement.style.setProperty(`--player-${this.name.toLowerCase()}-position-y`, `${position.y}px`);

        this._position = {...position};
    }

    set playerState(playerState) {
        // Update player state tooltips.
        const stateWrapperEle = this.htmlEle.querySelector('.js-player__state-wrapper');
        const numSkip = playerState.filter(({ isSkip }) => isSkip).length;
        const numJail = playerState.filter(({ isJail }) => isJail).length;
        const buffText = Object.keys(playerState[0] ?? {}).reduce((acc, val, idx) => {
            let valAppend = '';

            switch (val) {
                case 'rollAdd':
                    const rollAdd = playerState[0].rollAdd;

                    if (rollAdd > 0) {
                        valAppend = `+${rollAdd}`;
                    }
                    
                    break;
                case 'rollMultiplier':
                    const rollMultiplier = playerState[0].rollMultiplier;

                    if (rollMultiplier > 1) {
                        valAppend = `x${rollMultiplier};`
                    }

                    break;
                case 'rollRange': 
                    const rollRange = playerState[0].rollRange;
                    // If max roll value is greater than default max (7, defined in util), or if exact[] range includes anything greater than default max, then it's positive, otherwise negative.
                    // If max roll value is equal to default max, check to see if min value is greater than default min.
                    const maxRollValue = rollRange.minValue && rollRange.numValues ? (rollRange.minValue + rollRange.numValues - 1) : Math.max(...rollRange.exact);
                    const minRollValue = rollRange.minValue ?? Math.min(...rollRange.exact);

                    if (maxRollValue > DEFAULT_MAX_ROLL || (maxRollValue === DEFAULT_MAX_ROLL && minRollValue > DEFAULT_MIN_ROLL)) {
                        valAppend = rollRange.exact ? `Range: ${rollRange.exact.reduce((acc, val, idx) => `${acc}${idx !== 0 ? ', ' : ''}${val}`, '')}` : `Range: ${minRollValue} to ${maxRollValue}`;
                    }

                    break;
                default:
                    break;
            }
            
            return `${acc}${idx !== 0 && valAppend && acc ? ', ' : ''}${valAppend}`;
        }, '');

        const debuffText = Object.keys(playerState[0] ?? {}).reduce((acc, val, idx) => {
            let valAppend = '';

            switch (val) {
                case 'rollAdd':
                    const rollAdd = playerState[0].rollAdd;

                    if (rollAdd < 0) {
                        valAppend = `-${rollAdd}`;
                    }
                    
                    break;
                case 'rollMultiplier':
                    const rollMultiplier = playerState[0].rollMultiplier;

                    if (rollMultiplier < 1) {
                        valAppend = `x${rollMultiplier}`;
                    }

                    break;
                case 'rollRange': 
                    const rollRange = playerState[0].rollRange;
                    const maxRollValue = rollRange.minValue && rollRange.numValues ? (rollRange.minValue + rollRange.numValues - 1) : Math.max(...rollRange.exact);
                    const minRollValue = rollRange.minValue ?? Math.min(...rollRange.exact);

                    if (maxRollValue < DEFAULT_MAX_ROLL || (maxRollValue === DEFAULT_MAX_ROLL && minRollValue < DEFAULT_MIN_ROLL)) {
                        valAppend = rollRange.exact ? `Range: ${rollRange.exact.reduce((acc, val, idx) => `${acc}${idx !== 0 ? ', ' : ''}${val}`, '')}` : `Range: ${minRollValue} to ${maxRollValue}`;
                    }

                    break;
                default:
                    break;
            }

            return `${acc}${idx !== 0 && valAppend && acc ? ', ' : ''}${valAppend}`;
        }, '');

        let tileCountMap = {};

        for (const state of playerState) {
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

        stateWrapperEle.innerHTML = htmlPlayerStateTooltip({
            numSkip,
            numJail,
            tileCountMap,
            rollBuff: buffText,
            rollDebuff: debuffText
        });

        this._playerState = playerState;
    }

    get playerState() {
        return this._playerState;
    }

    get buffText() {
        return Object.keys(this.playerState[0] ?? {}).reduce((acc, val, idx) => {
            let valAppend = '';

            switch (val) {
                case 'rollAdd':
                    const rollAdd = this.playerState[0].rollAdd;

                    if (rollAdd > 0) {
                        valAppend = `+${rollAdd}`;
                    }
                    
                    break;
                case 'rollMultiplier':
                    const rollMultiplier = this.playerState[0].rollMultiplier;

                    if (rollMultiplier > 1) {
                        valAppend = `x${rollMultiplier};`
                    }

                    break;
                case 'rollRange': 
                    const rollRange = this.playerState[0].rollRange;
                    // If max roll value is greater than default max (7, defined in util), or if exact[] range includes anything greater than default max, then it's positive, otherwise negative.
                    // If max roll value is equal to default max, check to see if min value is greater than default min.
                    const maxRollValue = rollRange.minValue && rollRange.numValues ? (rollRange.minValue + rollRange.numValues - 1) : Math.max(...rollRange.exact);
                    const minRollValue = rollRange.minValue ?? Math.min(...rollRange.exact);

                    if (maxRollValue > DEFAULT_MAX_ROLL || (maxRollValue === DEFAULT_MAX_ROLL && minRollValue > DEFAULT_MIN_ROLL)) {
                        valAppend = rollRange.exact ? `Range: ${rollRange.exact.reduce((acc, val, idx) => `${acc}${idx !== 0 ? ', ' : ''}${val}`, '')}` : `Range: ${minRollValue} to ${maxRollValue}`;
                    }

                    break;
                default:
                    break;
            }
            
            return `${acc}${idx !== 0 && valAppend && acc ? ', ' : ''}${valAppend}`;
        }, '');
    }

    get debuffText() {
        return Object.keys(this.playerState[0] ?? {}).reduce((acc, val, idx) => {
            let valAppend = '';

            switch (val) {
                case 'rollAdd':
                    const rollAdd = this.playerState[0].rollAdd;

                    if (rollAdd < 0) {
                        valAppend = `-${rollAdd}`;
                    }
                    
                    break;
                case 'rollMultiplier':
                    const rollMultiplier = this.playerState[0].rollMultiplier;

                    if (rollMultiplier < 1) {
                        valAppend = `x${rollMultiplier}`;
                    }

                    break;
                case 'rollRange': 
                    const rollRange = this.playerState[0].rollRange;
                    const maxRollValue = rollRange.minValue && rollRange.numValues ? (rollRange.minValue + rollRange.numValues - 1) : Math.max(...rollRange.exact);
                    const minRollValue = rollRange.minValue ?? Math.min(...rollRange.exact);

                    if (maxRollValue < DEFAULT_MAX_ROLL || (maxRollValue === DEFAULT_MAX_ROLL && minRollValue < DEFAULT_MIN_ROLL)) {
                        valAppend = rollRange.exact ? `Range: ${rollRange.exact.reduce((acc, val, idx) => `${acc}${idx !== 0 ? ', ' : ''}${val}`, '')}` : `Range: ${minRollValue} to ${maxRollValue}`;
                    }

                    break;
                default:
                    break;
            }
            
            return `${acc}${idx !== 0 && valAppend && acc ? ', ' : ''}${valAppend}`;
        }, '');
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
     *  exact: number[]
     * }
     * tile?: Tile,
     * tileEffect?: "positive" | "negative" }[]} editsArr 
     */
    async addPlayerState(editsArr) {
        return new Promise(async (resolve) => {
            const newPlayerState = [...this.playerState];
            let hasBuff = false;
            let hasDebuff = false;
            let hasSkip = false;

            console.log(this.name);
            console.log(newPlayerState);

            for (let idx = 0; idx < editsArr.length; idx++) {
                const edit = editsArr[idx];
                const currPlayerState = newPlayerState[idx];

                console.log(currPlayerState);
                if (edit.isSkip) {
                    hasSkip = true;
                }

                const isBuff = Player.checkStatIsBuff('rollAdd', edit.rollAdd) === true 
                    || Player.checkStatIsBuff('rollMultiplier', edit.rollMultiplier) === true 
                    || Player.checkStatIsBuff('rollRange', edit.rollRange) === true
                    || (edit.tileEffect && edit.tileEffect === 'positive');

                const isDebuff = Player.checkStatIsBuff('rollAdd', edit.rollAdd) === false 
                    || Player.checkStatIsBuff('rollMultiplier', edit.rollMultiplier) === false 
                    || Player.checkStatIsBuff('rollRange', edit.rollRange) === false
                    || (edit.tileEffect && edit.tileEffect === 'negative');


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
                    ...(edit.rollRange && {
                        rollRange: edit.rollRange
                    }),
                    ...(isBuff && !currPlayerState?.buffTiles?.some((tile) => tile.name === edit.tile.name) && {
                        buffTiles: [...(currPlayerState?.buffTiles ?? []), edit.tile]
                    }),
                    ...(isDebuff && !currPlayerState?.debuffTiles?.some((tile) => tile.name === edit.tile.name) && {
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


            const tile = editsArr[0]?.tile;
            const tileConsumeEle = this.htmlEle.querySelector('.js-player__tile-consume');

            if (tile) {
                this.htmlEle.style.setProperty('z-index', '4');
                tileConsumeEle.innerHTML = htmlPlayerTileConsume(tile);
                await waitForDOMUpdate();

                const tileToConsumeEle = this.htmlEle.querySelector('.js-player__tile-to-consume');
                tileToConsumeEle.addEventListener('animationend', () => {
                    this.htmlEle.style.removeProperty('z-index');
                    tileConsumeEle.innerHTML = '';
                }, { once: true });
            }

            if (tile) {
                await sleep(1000);
            }

            const playerImgEffectMaskEle = this.htmlEle.querySelector('.js-player-img__effect-mask');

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
            else if (hasSkip) {
                playerImgEffectMaskEle.addEventListener('animationend', () => {
                    playerImgEffectMaskEle.removeAttribute('data-color');
                    resolve();
                }, { once: true });

                playerImgEffectMaskEle.setAttribute('data-color', 'red');
            }

            this.playerState = newPlayerState;
        })
        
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