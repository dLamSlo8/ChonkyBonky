import { htmlMinigameResultContent, htmlModal, htmlModalContent, htmlNumberGuesser, htmlNumberGuesserCorrect, htmlNumberGuesserHigher, htmlNumberGuesserLower } from "../html-blocks.js";
import { getRandomArrValues, waitForDOMUpdate, sleep, getRandomNumber, ENTER_ATTRIBUTE } from "../util.js";
import Stopwatch from "./stopwatch.js";
import { playSound, sounds } from "../audio.js";

export default class NumberGuesser {
    constructor({
        player,
        uiEngine,
        getScoreTriggers,
        spoilNumber,
        spoilMoney,
        spoilBestGuess,
        withMoney,
        targetNumber
    }) {
        this.player = player;
        this.uiEngine = uiEngine;
        this.getScoreTriggers = getScoreTriggers;
        this.spoilNumber = spoilNumber;
        this.spoilMoney = spoilMoney;
        this.spoilBestGuess = spoilBestGuess;
        this.withMoney = withMoney;
        this._score = 100;
        this.bestGuess = null;
        this.currentNumberStr = '';
        this.targetNumber = targetNumber ?? getRandomNumber(1, 99);
        this.keydownController = null;
        this._triesLeft = NumberGuesser.MAX_TRIES;
        this.triesLeftEle = null;
        this.numberWrapperEle = null;
        this.numberTileEle = null;
        this.zeroEle = null;
        this.gameEnded = false;
        this.checkedNumberStrs = [];
        this.stopwatch = null;
        this.money = 0;
        this.flavorText = getRandomArrValues(NumberGuesser.FLAVOR_TEXT['negative'], 1)[0];;

        console.log(this.targetNumber);
    }

    set score(newScore) {
        this._score = newScore;
        
        let newMoney = 0;
        let newFlavorText = '';

        if (newScore === 0) {
            newMoney = 20;
            newFlavorText = getRandomArrValues(NumberGuesser.FLAVOR_TEXT['positive'], 1)[0];
        }
        else if (newScore <= 5) {
            newMoney = 15;
            newFlavorText = getRandomArrValues(NumberGuesser.FLAVOR_TEXT['positive'], 1)[0];
        }
        else if (newScore <= 10) {
            newMoney = 10;
            newFlavorText = getRandomArrValues(NumberGuesser.FLAVOR_TEXT['neutral'], 1)[0];
        }
        else if (newScore <= 20) {
            newMoney = 5;
            newFlavorText = getRandomArrValues(NumberGuesser.FLAVOR_TEXT['neutral'], 1)[0];
        }
        else {
            newFlavorText = getRandomArrValues(NumberGuesser.FLAVOR_TEXT['negative'], 1)[0];
        }

        this.money = newMoney;
        this.flavorText = newFlavorText;
    }

    get score() {
        return this._score;
    }

    set triesLeft(newTriesLeft) {
        this._triesLeft = newTriesLeft;
        this.triesLeftEle.textContent = newTriesLeft;
    }

    get triesLeft() {
        return this._triesLeft;
    }

    static MAX_TRIES = 5;
    static MAX_DIGITS = 2;

    static FLAVOR_TEXT = {
        'positive': ['Should\'ve been a math major instead, goddamn.'],
        'neutral': ['You\'re usury good at this, what happened?'],
        'negative': ['What is wrong with you?', 'Do you also think 3 + 3 = 8?']
    };
    
    validateNumber() {
        return parseInt(this.currentNumberStr) === this.targetNumber;
    }

    async endGame(foundNumber, noDelay, timeRanOut) {
        this.gameEnded = true;

        return new Promise(async (resolve) => {
            this.stopwatch?.stop();
            this.keydownController.abort();

            const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');
            const modalContentWrapperEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');
            const scoreTrigger = this.getScoreTriggers?.(this);

            if (!noDelay) {
                await sleep(700);
            }

            modalContentWrapperEle.setAttribute('data-invisible', '');

            await sleep(500);

            modalContentWrapperEle.innerHTML = htmlModalContent(htmlMinigameResultContent({
                player: this.player,
                heading: `You ${foundNumber ? 'found' : 'did not find'} the target number${this.spoilNumber ? ` <strong class="text-black">${this.targetNumber}</strong>` : ''}${foundNumber && this.spoilMoney ? ` and consequently earned $${this.money}` : ''}. ${!foundNumber ? (this.checkedNumberStrs.length ? `Your best guess${this.spoilBestGuess ? `, ${this.bestGuess},` : ''} was ${this.score} away, ${this.spoilMoney ? `earning you $${this.money}. ` : ''}` : 'You literally did not try') : ''}${this.checkedNumberStrs.length ? `You did this in ${this.checkedNumberStrs.length} tr${this.checkedNumberStrs.length === 1 ? 'y' : 'ies'}` : ''}${this.stopwatch && !timeRanOut && this.checkedNumberStrs.length ? `, with ${Stopwatch.format(this.stopwatch.elapsedMS, true)} remaining` : ''}. ${this.flavorText}`,
                effectText: scoreTrigger?.effectText
            }));
            
            await waitForDOMUpdate();

            modalEle.scrollTop = 0;
            modalContentWrapperEle.removeAttribute('data-invisible');

            const continueBtnEle = this.uiEngine.dialogSlotEle.querySelector('.js-game-continue');

            continueBtnEle.setAttribute(ENTER_ATTRIBUTE, '');
            continueBtnEle.addEventListener('click', async () => {
                await playSound('buttonClick');
                // End game, apply effects.
                continueBtnEle.removeAttribute(ENTER_ATTRIBUTE);
                this.uiEngine.dialogAPI.hide('hide-manual');
                modalContentWrapperEle.classList.add('select-none');

                if (this.withMoney) {
                    this.uiEngine.game.moneyRaised += this.money;

                    await waitForDOMUpdate();
                    await sleep(300);
                }

                await sleep(200);

                await scoreTrigger?.trigger(this.player, this.uiEngine, this.uiEngine.game);

                resolve({
                    player: this.player,
                    score: this.score,
                    turns: this.checkedNumberStrs.length,
                    money: this.money,
                    targetNumber: this.targetNumber,
                    timeMS: this.stopwatch ? this.stopwatch.elapsedMS : null
                });
            }, { once: true });
        });
    }

    handleKeypress(key) {
        if (this.gameEnded) {
            return ;
        }

        if (/^[0-9]$/.test(key) && this.currentNumberStr.length < NumberGuesser.MAX_DIGITS && (key !== '0' || this.currentNumberStr.length)) {
            this.currentNumberStr += key;
            this.numberTileEle.textContent = this.currentNumberStr;
            this.zeroEle.removeAttribute('data-disabled');
        }

        if (key === 'Backspace' && this.currentNumberStr.length > 0) {
            if (this.currentNumberStr.length === 1) {
                this.zeroEle.setAttribute('data-disabled', '');
            }

            this.currentNumberStr = this.currentNumberStr.slice(0, -1);
            this.numberTileEle.textContent = this.currentNumberStr;
        }
    }

    handleEnter() {
        return new Promise(async (resolve) => {
            if (this.currentNumberStr.length >= 1) {
                if (!this.gameEnded) {
                    if (this.validateNumber()) {
                        this.triesLeft--;
                        this.checkedNumberStrs.push(this.currentNumberStr);
                        this.score = 0;

                        this.numberWrapperEle.insertAdjacentHTML('beforeend', htmlNumberGuesserCorrect(this.triesLeft));

                        await waitForDOMUpdate();

                        const correctEle = this.numberWrapperEle.querySelector(`.js-number-guesser__correct[data-tries="${this.triesLeft}"]`);

                        correctEle.addEventListener('animationend', () => {
                            correctEle.remove();
                        }, { once: true });

                        resolve(await this.endGame(true));
                    }
                    else {
                        this.numberTileEle.addEventListener('animationend', () => {
                            this.numberTileEle.removeAttribute('data-incorrect');
                        }, { once: true });

                        this.numberTileEle.setAttribute('data-incorrect', '');

                        if (!this.checkedNumberStrs.includes(this.currentNumberStr)) {
                            const numberDiff = parseInt(this.currentNumberStr) - this.targetNumber;
                            
                            this.triesLeft--;
                            this.checkedNumberStrs.push(this.currentNumberStr);

                            if (numberDiff < 0) {
                                this.numberWrapperEle.insertAdjacentHTML('beforeend', htmlNumberGuesserHigher(this.triesLeft));

                                await waitForDOMUpdate();

                                const higherEle = this.numberWrapperEle.querySelector(`.js-number-guesser__higher[data-tries="${this.triesLeft}"]`);

                                higherEle.addEventListener('animationend', () => {
                                    higherEle.remove();
                                }, { once: true });
                            }
                            else {
                                this.numberWrapperEle.insertAdjacentHTML('beforeend', htmlNumberGuesserLower(this.triesLeft));

                                await waitForDOMUpdate();

                                const lowerEle = this.numberWrapperEle.querySelector(`.js-number-guesser__lower[data-tries="${this.triesLeft}"]`);

                                lowerEle.addEventListener('animationend', () => {
                                    lowerEle.remove();
                                }, { once: true });
                            }
                            
                            if (this.score > Math.abs(numberDiff)) {
                                this.score = Math.abs(numberDiff);
                                this.bestGuess = this.currentNumberStr;
                            }

                            if (this.triesLeft === 0) {
                                resolve(await this.endGame());
                            }

                            const forfeitBtn = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__end-early');

                            forfeitBtn?.removeAttribute('data-disabled');
                        }
                    }
                }
            }
            else {
                this.numberTileEle.addEventListener('animationend', () => {
                    this.numberTileEle.removeAttribute('data-incorrect');
                }, { once: true });

                this.numberTileEle.setAttribute('data-incorrect', '');
            }
        })
    }

    async run(withStopwatch, withEndEarly, stopwatchCountdownParams) {
        this.keydownController = new AbortController();

        return new Promise(async (resolve) => {
            // --- Start - Show UI ---
            this.uiEngine.dialogSlotEle.innerHTML = htmlModal({
                title: 'Number Guesser',
                htmlContent: htmlModalContent(htmlNumberGuesser(this.player, this.triesLeft, withEndEarly))
            });
            
            await waitForDOMUpdate();

            const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');
            const stopwatchEle = this.uiEngine.dialogSlotEle.querySelector('.js-stopwatch');

            if (withStopwatch) {
                this.stopwatch = new Stopwatch({ 
                    timerTextEle: stopwatchEle,
                    ...stopwatchCountdownParams,
                    ...(stopwatchCountdownParams?.onComplete && {
                        onCompletePromiseToResolve: resolve
                    })
                    });
                stopwatchEle.removeAttribute('data-invisible');
                this.stopwatch.start();
            }
            modalEle.scrollTop = 0;
            await this.uiEngine.dialogAPI.show();
            
            this.numberWrapperEle = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__number-wrapper');
            this.numberTileEle = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__number-tile');
            this.triesLeftEle = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__tries-left');
            this.zeroEle = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__keyboard-number[data-number="0"]');
            // --- End - Show UI ---

            this.uiEngine.dialogSlotEle.querySelectorAll('.js-number-guesser__keyboard-number').forEach((ele) => {
                ele.addEventListener('click', async () => {
                    await playSound('buttonClick');

                    this.handleKeypress(ele.getAttribute('data-number'));
                })
            })

            const backBtn = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__keyboard-back');
            const enterBtn = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__keyboard-enter');
            const forfeitBtn = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__end-early');

            backBtn.addEventListener('click', async () => {
                await playSound('buttonClick');

                this.handleKeypress('Backspace');
            })

            enterBtn.addEventListener('click', async () => {
                await playSound('buttonClick');

                const gameResults = await this.handleEnter();

                if (gameResults) {
                    resolve(gameResults);
                }
            })

            forfeitBtn?.addEventListener('click', async () => {
                if (this.checkedNumberStrs.length > 0 && !this.gameEnded) {
                    await playSound('buttonClick');

                    resolve(await this.endGame(false, true));
                }
            })

            // --- Start - Setup keydown handlers ---
            document.addEventListener('keydown', async (e) => {
                if (e.repeat) return;
                sounds.keypress.volume(0.8).play();

                const { key } = e;

                if (key === 'Enter') {
                    const gameResults = await this.handleEnter();

                    if (gameResults) {
                        resolve(gameResults);
                    }
                }
                else {
                    this.handleKeypress(key);
                }
            }, { signal: this.keydownController.signal });
        });
    }

}