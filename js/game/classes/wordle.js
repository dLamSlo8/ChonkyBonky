import { getRandomArrValues, waitForDOMUpdate, sleep } from "../util.js";
import { htmlGameResultContent, htmlModal, htmlModalContent, htmlWordle } from '../html-blocks.js';
import Stopwatch from "./stopwatch.js";

export default class Wordle {
    constructor({
        player,
        targetWord,
        getScoreTriggers,
        uiEngine,
        spoilWord,
    }) {
        this.player = player;
        this.currentWord = '';
        this.targetWord = targetWord;
        this._storedWords = [];
        this._score = 0;
        this.getScoreTriggers = getScoreTriggers;
        this.uiEngine = uiEngine;
        this.rowEle = null;
        this.wordsChecked = {};
        this._errorMessage = '';
        this.rootEle = null;
        this.scoreEle = null;
        this.scoreTrigger = null;
        this.stopwatch = null;
        this.flavorText = null;
        this.gameEnded = false;
        this.spoilWord = spoilWord ?? false;
        this.keydownController = null;

        const charCount = {};

        for (const char of targetWord) {
            charCount[char] = charCount[char] ? charCount[char] + 1 : 1;
        }

        this.charCount = charCount;
    }

    set score(score) {
        this._score = score;

        this.scoreEle.textContent = score;
        this.scoreTrigger = this.getScoreTriggers?.(score);
        
        // Get flavor text
        let flavor = '';

        for (let idx = 0; idx < Wordle.FLAVOR_TEXT_THRESHOLD.length; idx++) {
            const scoreThreshold = Wordle.FLAVOR_TEXT_THRESHOLD[idx];

            if (score < scoreThreshold) {
                switch (idx) {
                    case 1:
                        flavor = 'negative';
                        break;
                    case 2:
                        flavor = 'neutral';
                        break;
                    default:
                        flavor = 'positive';
                        break;
                }

                break;
            }
        }

        if (!flavor) {
            flavor = 'positive';
        }

        this.flavorText = getRandomArrValues(Wordle.FLAVOR_TEXT[flavor], 1)[0];
    }

    get score() {
        return this._score;
    }

    async setErrorMessage(errorMessage) {
        this._errorMessage = errorMessage;

        if (errorMessage) {
            this.rootEle.insertAdjacentHTML('beforeend', `
                <div class="c-error-block js-error-block" data-animated>
                    <p class="text-black font-bold">Error</p>
                    <p class="text-black text-sm">${errorMessage}</p>
                </div>    
            `);
        }

        await waitForDOMUpdate();

        const errorBlockEle = this.uiEngine.dialogSlotEle.querySelector('.js-error-block');

        errorBlockEle.addEventListener('animationend', (e) => {
            errorBlockEle.remove();
            this._errorMessage = '';
        });
    }

    get errorMessage() {
        return this._errorMessage;
    }
    
    set storedWords(newStoredWords) {
        this._storedWords = newStoredWords;

        if (newStoredWords.length < Wordle.MAX_STORED_WORDS) {
            this.rowEle = this.uiEngine.dialogSlotEle.querySelector(`.js-wordle-game-board__row[data-idx="${newStoredWords.length}"]`);
        }

        if (newStoredWords.length) {
            const forfeitBtn = this.uiEngine.dialogSlotEle.querySelector('.js-wordle__end-early');

            forfeitBtn?.removeAttribute('data-disabled');
        }
    }

    get storedWords() {
        return this._storedWords;
    }

    static validWordList = null;

    static wordBank = null;

    static FLAVOR_TEXT_THRESHOLD = [0, 4, 10, 10];

    static FLAVOR_TEXT = {
        'positive': ['Nice job English major.'],
        'neutral': ['You\'re usury good at this, what happened?'],
        'negative': ['What is wrong with you?', 'Do you have a learning deficiency?']
    }

    static async getRandomWord() {
        if (Wordle.wordBank) { // Priority is word bank. If fetch failed, use random word API instead.
            return Wordle.wordBank[Math.floor(Math.random() * Wordle.wordBank.length)];
        }

        let retries = 2;
        let returnData = null;

        while (retries > 0) {
            try {
                const response = await fetch('https://random-word-api.herokuapp.com/word?number=5&length=5');

                if (!response.ok) {
                    throw new Error(`Error fetching random word from API. Status: ${response.status}`);
                }

                const data = await response.json();
                const filterPlurals = data.filter((word) => !(/^[a-z]*[qdwtpfghjklzxcvbnm]s$/.test(word)));

                if (filterPlurals.length) {
                    returnData = filterPlurals;
                    break;
                }
                else {
                    retries--;
                }
            } catch (error) {
                retries--;

                if (retries > 0) { // Linear backoff 1s, 2s
                    const delay = (3 - retries) * 1000;
                    await new Promise((resolve) => setTimeout(resolve, delay));
                }
                else {
                    throw error;
                }
            }
        }

        return getRandomArrValues(returnData, 1)[0];
    }

    static async checkAPIIfWordExistsStatic(currentWord, ) {
        if (this.wordsChecked[this.currentWord]) {
            return ;
        }

        try {
            this.wordsChecked[this.currentWord] = {
                apiFinished: false
            }; // Set initially so we don't get multiple API calls by spamming enter.

            const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${this.currentWord}`);

            if (!response.ok) {
                if (response.status === 404) {
                    this.wordsChecked[this.currentWord] = {
                        ...this.wordsChecked[this.currentWord],
                        exists: false,
                        apiFinished: true
                    };
                    return false;
                }
                else {
                    throw new Error('Error checking if word exists. Try again when this message disappears.');
                }
            }
            else {
                this.wordsChecked[this.currentWord] = {
                    ...this.wordsChecked[this.currentWord],
                    exists: true,
                    apiFinished: true
                };

                return true;   
            }

        } catch (error) {
            delete this.wordsChecked[this.currentWord];
            throw error;
        }
    }

    async checkAPIIfWordExists() {
        if (this.wordsChecked[this.currentWord]) {
            return ;
        }

        try {
            this.wordsChecked[this.currentWord] = {
                apiFinished: false
            }; // Set initially so we don't get multiple API calls by spamming enter.

            const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${this.currentWord}`);

            if (!response.ok) {
                if (response.status === 404) {
                    this.wordsChecked[this.currentWord] = {
                        ...this.wordsChecked[this.currentWord],
                        exists: false,
                        apiFinished: true
                    };
                    return false;
                }
                else {
                    throw new Error('Error checking if word exists. Try again when this message disappears.');
                }
            }
            else {
                this.wordsChecked[this.currentWord] = {
                    ...this.wordsChecked[this.currentWord],
                    exists: true,
                    apiFinished: true
                };

                return true;   
            }

        } catch (error) {
            delete this.wordsChecked[this.currentWord];
            throw error;
        }
    }

    static WORD_LENGTH = 5;

    static MAX_STORED_WORDS = 6;

    handleValidate() {
        const correctCharCount = {};
        let presentChars = new Set();
        let score = 0;

        for (let idx = 0; idx < Wordle.WORD_LENGTH; idx++) {
            const currentChar = this.currentWord[idx];
            const targetChar = this.targetWord[idx];
            const tileEle = this.rowEle.querySelector(`.js-wordle-game-board__tile[data-idx="${idx}"]`);
            const keyboardLetterEle = this.uiEngine.dialogSlotEle.querySelector(`.js-wordle-keyboard__letter[data-letter="${currentChar}"]`);
            if (currentChar === targetChar) {
                score += 2;

                correctCharCount[currentChar] = correctCharCount[currentChar] ? correctCharCount[currentChar] + 1 : 1;
                tileEle.setAttribute('data-correct', '');

                if (!presentChars.has(currentChar)) { // Present chars should stay present in keyboard, indicating there's still more.
                    keyboardLetterEle.setAttribute('data-correct', '');
                }
            }
            else {
                // Check for present elsewhere, using character count.
                if (this.charCount[currentChar] > 0 && (!correctCharCount[currentChar] || correctCharCount[currentChar] < this.charCount[currentChar])) {
                    score += 1;
                    presentChars.add(currentChar);
                    tileEle.setAttribute('data-present', '');
                    keyboardLetterEle.setAttribute('data-present', '');
                }
                else {
                    // Incorrect
                    tileEle.setAttribute('data-incorrect', '');
                    keyboardLetterEle.setAttribute('data-incorrect', '');
                }
            }
        }

        if (score > this.score) {
            this.score = score;
        }

        return this.currentWord === this.targetWord;
    }

    async validateCurrentWord() {
        if (this._errorMessage) {
            return 'error';
        }

        if (Wordle.validWordList) {
            if (Wordle.validWordList.includes(this.currentWord)) {
                return this.handleValidate() ? 'correct' : 'incorrect';
            }
            else {
                this.rowEle.addEventListener('animationend', () => {
                    this.rowEle.removeAttribute('data-noexist');
                }, { once: true });

                this.rowEle.setAttribute('data-noexist', '');
                return 'not-a-word';
            }
        }

        // Last resort if somehow the word list doesn't load, is use the word checking API.
        try {
            if (this.wordsChecked[this.currentWord] === undefined) {
                const wordExists = await this.checkAPIIfWordExists();

                if (!wordExists) {
                    this.rowEle.addEventListener('animationend', () => {
                        this.rowEle.removeAttribute('data-noexist');
                    }, { once: true });

                    this.rowEle.setAttribute('data-noexist', '');
                    return 'not-a-word';
                }
            }
            else if (!this.wordsChecked[this.currentWord].apiFinished) {
                return await (() => {
                    return new Promise((resolve) => {
                        const interval = setInterval(() => {
                            if (this.wordsChecked[this.currentWord]) {
                                if (this.wordsChecked[this.currentWord].apiFinished) {
                                    clearInterval(interval);

                                    if (!this.wordsChecked[this.currentWord].exists) {
                                        this.rowEle.addEventListener('animationend', () => {
                                            this.rowEle.removeAttribute('data-noexist');
                                        }, { once: true });

                                        this.rowEle.setAttribute('data-noexist', '');
                                        resolve();
                                    }
                                    else {
                                        resolve(this.handleValidate() ? 'correct' : 'incorrect');
                                    }                    
                                }
                            }
                            else {
                                clearInterval(interval);
                            }
                        }, 100);
                    })
                })();
            }
            else if (!this.wordsChecked[this.currentWord].exists) {
                this.rowEle.addEventListener('animationend', () => {
                    this.rowEle.removeAttribute('data-noexist');
                }, { once: true });

                this.rowEle.setAttribute('data-noexist', '');

                return 'not-a-word';
            }
            else {
                // Exists. validate.
                return this.handleValidate() ? 'correct' : 'incorrect';
            }
        }
        catch (error) {
            await this.setErrorMessage(typeof error === 'object' ? error.message : error);
            return 'error';
        }
    }

    async endGame(foundWord, noDelay) {
        this.gameEnded = true;

        return new Promise(async (resolve) => {
            this.stopwatch?.stop();
            this.keydownController.abort();

            const modalContentWrapperEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

            if (!noDelay) {
                await sleep(900);
            }

            modalContentWrapperEle.setAttribute('data-invisible', '');

            await sleep(500);

            modalContentWrapperEle.innerHTML = htmlModalContent(htmlGameResultContent({
                player: this.player,
                heading: `You ${foundWord ? 'found' : 'did not find'} the target word${this.spoilWord ? ` <strong class="text-black">"${this.targetWord}"</strong>` : ''}, and scored ${foundWord ? 'the maximum of ' : ''}${this.score} points ($${this.score})${` in ${this.storedWords.length} turn${this.storedWords.length !== 1 ? 's' : ''}`}${this.stopwatch && !this.stopwatch.durationMS ? `, in ${Stopwatch.format(this.stopwatch.elapsedMS, true)}` : ''}. ${this.flavorText}`,
                effectText: this.scoreTrigger?.effectText
            }));

            await waitForDOMUpdate();

            modalContentWrapperEle.removeAttribute('data-invisible');

            this.uiEngine.game.moneyRaised += this.score;

            const continueBtnEle = this.uiEngine.dialogSlotEle.querySelector('.js-game-continue');

            continueBtnEle.addEventListener('click', async () => {
                // End game, apply effects.
                this.uiEngine.dialogAPI.hide('hide-manual');
                modalContentWrapperEle.classList.add('select-none');

                await sleep(200);

                await this.scoreTrigger?.trigger(this.player, this.uiEngine, this.uiEngine.game);

                resolve({
                    player: this.player,
                    score: this.score,
                    turns: this.storedWords.length,
                    targetWord: this.targetWord,
                    timeMS: this.stopwatch ? this.stopwatch.elapsedMS : null
                });

                Wordle.getRandomWord()
                .then((data) => {
                    console.log(data);
                    this.uiEngine.game.fetchedRandomWord = data;
                    this.uiEngine.game.randomWordErrorMessage = null;
                })
                .catch((error) => {
                    this.uiEngine.game.randomWordErrorMessage = typeof error === 'object' ? error.message : error;
                });
            }, { once: true });
        });
    }

    async handleKeypress(key) {
        if (this.gameEnded) {
            return ;
        }

        if (/^[a-z]$/.test(key) && this.currentWord.length !== Wordle.WORD_LENGTH) {
            const tileEle = this.rowEle.querySelector(`.js-wordle-game-board__tile[data-idx="${this.currentWord.length}"]`);

            tileEle.textContent = key;
            this.currentWord += key;

            if (this.currentWord.length === 5 && !this._errorMessage && !Wordle.validWordList) {
                try {
                    await this.checkAPIIfWordExists();
                }
                catch (error) {
                    await this.setErrorMessage(typeof error === 'object' ? error.message : error);
                }
            }
        }


        if (key === 'Backspace' && this.currentWord.length > 0) {
            const tileEleToRemove = this.rowEle.querySelector(`.js-wordle-game-board__tile[data-idx="${this.currentWord.length - 1}"]`);

            tileEleToRemove.textContent = '';
            this.currentWord = this.currentWord.slice(0, -1);
        }
    }

    handleEnter() {
        return new Promise(async (resolve) => {
            if (this.currentWord.length === Wordle.WORD_LENGTH) {
                if (!this.gameEnded) {
                    const validationStatus = await this.validateCurrentWord();

                    switch (validationStatus) {
                        case 'correct':
                            this.storedWords = [...this.storedWords, this.currentWord];

                            resolve(await this.endGame(true));

                            break;
                        case 'incorrect':
                            this.storedWords = [...this.storedWords, this.currentWord];
                            this.currentWord = '';

                            if (this.storedWords.length === Wordle.MAX_STORED_WORDS) {
                                resolve(await this.endGame());
                            }

                            break;
                        default:
                            break;
                    }
                }
            }
            else {
                this.rowEle.addEventListener('animationend', () => {
                    this.rowEle.removeAttribute('data-noexist');
                }, { once: true });

                this.rowEle.setAttribute('data-noexist', '');
            }
        })
    }

    async run(withStopwatch, withEndEarly, stopwatchCountdownParams) { 
        this.keydownController = new AbortController();
        
        return new Promise(async (resolve) => {
            // --- Start - Show Board ---
            this.uiEngine.dialogSlotEle.innerHTML = htmlModal({
                title: 'Wordle',
                htmlContent: htmlModalContent(htmlWordle(this.player, this.score, withEndEarly))
            });

            await waitForDOMUpdate();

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

            this.uiEngine.dialogAPI.show();
            this.storedWords = []; // Auto-sets rowEle
            this.rootEle = this.uiEngine.dialogSlotEle.querySelector('.js-wordle');
            this.scoreEle = this.uiEngine.dialogSlotEle.querySelector('.js-wordle__score');
            this.score = 0;
            // --- End - Show Board ---

            // --- Start - Setup keyboard click handlers ---
            this.uiEngine.dialogSlotEle.querySelectorAll('.js-wordle-keyboard__letter').forEach((ele) => {
                ele.addEventListener('click', async () => {
                    await this.handleKeypress(ele.getAttribute('data-letter'));
                })
            })

            const backBtn = this.uiEngine.dialogSlotEle.querySelector('.js-wordle-keyboard__back');
            const enterBtn = this.uiEngine.dialogSlotEle.querySelector('.js-wordle-keyboard__enter');
            const forfeitBtn = this.uiEngine.dialogSlotEle.querySelector('.js-wordle__end-early');

            backBtn.addEventListener('click', async () => {
                await this.handleKeypress('Backspace');
            })

            enterBtn.addEventListener('click', async () => {
                const gameResults = await this.handleEnter();

                if (gameResults) {
                    resolve(gameResults);
                }
            })

            forfeitBtn?.addEventListener('click', async () => {
                if (this.storedWords.length > 0 && !this.gameEnded) {
                    resolve(await this.endGame(false, true));
                }
            })

            // --- Start - Setup keydown handlers ---
            document.addEventListener('keydown', async (e) => {
                console.log('keydown');
                if (e.repeat) return;

                const { key } = e;

                if (key === 'Enter') {
                    const gameResults = await this.handleEnter();

                    if (gameResults) {
                        resolve(gameResults);
                    }
                }
                else {
                    await this.handleKeypress(key);
                }
            }, { signal: this.keydownController.signal });
        })

    }
}