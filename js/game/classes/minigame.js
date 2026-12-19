import { playSound, sounds } from "../audio.js";
import { htmlMinigameDescription1v1v1Content, htmlMinigameQuizRollContent, htmlMinigameRollContent, htmlMinigame1v1v1ResultsContent, htmlModalContent, htmlModalContentWithHeader, htmlPlayerAnimator, htmlModal, htmlMinigameRollRewardsContent, htmlMinigameDescription1v2Content, htmlMinigameChooseQuizQuestionsContent, htmlMinigame1v2ResultsContent, htmlMinigameDescription1v1v1WithPlayerOrder, htmlMinigameChooseWordContent, htmlMinigameChooseNumberContent } from "../html-blocks.js";
import minigameData from "../minigame-data.js";
import quizData, { allQuizTopics } from "../quiz-data/index.js";
import { waitForDOMUpdate, sleep, getPlayerImgURL, PLAYER_NAMES, getRandomArrValues, randomizeArr, getRandomNumber, ENTER_ATTRIBUTE } from "../util.js";
import NumberGuesser from "./number-guesser.js";
import Quiz from "./quiz.js";
import UIEngine from "./ui-engine.js";
import Wordle from "./wordle.js";

export default class Minigame {
    /**
     * @param {{
     *  type: string,
     *  versusType: number,
     *  versusLabels: string[],
     *  visualType: string,
     *  description: string,
     *  run: () => void;
     * }} inputObj 
     */
    constructor({
        type,
        versusType,
        versusLabels,
        visualType,
        description,
        uiEngine,
        quizTopic,
        sortFn,
        checkResultsEqual,
        run
    }) {
        this.type = type;
        this.versusType = versusType;
        this.versusLabels = versusLabels;
        this.visualType = visualType;
        this.description = description;
        this.uiEngine = uiEngine;
        this.quizTopic = quizTopic;
        this.results = [];
        this.sortFn = sortFn;
        this.checkResultsEqual = checkResultsEqual;
        this.run = run;
    }

    static #minigameFreeForAllEffects = [
        'Move forwards 3 tiles + remove all skips and jails + random reward',
        'Move forwards 2 tiles',
        'Move backwards 2 tiles'
    ];

    static #MAX_QUIZ_QUESTIONS = 3;
    
    static ROUND_NUM_PARAMS = {
        start: 4,
        interval: 3
    };

    static #get1v2NumberGuesserEffect(score) {
        if (score >= 0 && score <= 5) {
            return {
                oneP: {
                    move: 3,
                    text: 'Move forwards 3 tiles + remove all skips and jails',
                    textAdd: ' + random reward.'
                },
                twoP: {
                    move: -3,
                    text: 'Move backwards 3 tiles.'
                }
            }
        }
        else if (score >= 6 && score <= 10) {
            return {
                oneP: {
                    move: 2,
                    text: 'Move forwards 2 tiles.'
                },
                twoP: {
                    move: -2,
                    text: 'Move backwards 2 tiles.'
                }
            }
        }
        else if (score >= 11 && score <= 20) {
            return {
                oneP: {
                    move: -2,
                    text: 'Move backwards 2 tiles.'
                },
                twoP: {
                    move: 2,
                    text: 'Move forwards 2 tiles.'
                }
            }
        }
        else {
            return {
                oneP: {
                    move: -2,
                    text: 'Move backwards 2 tiles, then go to jail.'
                },
                twoP: {
                    move: 3,
                    text: 'Move forwards 3 tiles',
                    textAdd: ' + (possible) random reward and remove all skips and jails.'
                }
            }

        }
    }

    static #get1v2WordleEffect(score) {
        if (score >= 0 && score <= 4) {
            return {
                oneP: {
                    move: -2,
                    text: 'Move backwards 2 tiles, then go to jail.'
                },
                twoP: {
                    move: 3,
                    text: 'Move forwards 3 tiles',
                    textAdd: ' + (possible) random reward and remove all skips and jails.'
                }
            }
        }
        else if (score >= 5 && score <= 9) {
            return {
                oneP: {
                    move: 2,
                    text: 'Move forwards 2 tiles.'
                },
                twoP: {
                    move: -2,
                    text: 'Move backwards 2 tiles.'
                }
            }
        }
        else {
            return {
                oneP: {
                    move: 3,
                    text: 'Move forwards 3 tiles + remove all skips and jails',
                    textAdd: ' + random reward.'
                },
                twoP: {
                    move: -3,
                    text: 'Move backwards 3 tiles.'
                }
            }
        }
    }

    static #get1v2QuizEffect(score) {
        const effectMap = {
            0: {
                oneP: {
                    move: -2,
                    text: 'Move backwards 2 tiles, then go to jail.',
                },
                twoP: {
                    move: 3,
                    text:'Move forwards 3 tiles',
                    textAdd: ' + (possible) random reward and remove all skips and jails.'
                }
            },
            1: {
                oneP: {
                    move: -2,
                    text: 'Move backwards 2 tiles.'
                },
                twoP: {
                    move: 2,
                    text: 'Move forwards 2 tiles.'
                }
            },
            2: {
                oneP: {
                    move: 2,
                    text: 'Move forwards 2 tiles.'
                },
                twoP: {
                    move: -2,
                    text: 'Move backwards 2 tiles.'
                }
            },
            3: {
                oneP: {
                    move: 3,
                    text: 'Move forwards 3 tiles  + remove all skips and jails',
                    textAdd: ' + random reward.'
                },
                twoP: {
                    move: -3,
                    text: 'Move backwards 3 tiles.'
                }
            }
        }

        return effectMap[score];
    }

    static #minigameRandomRewards = {
        rollAdd: () => {
            const value = getRandomNumber(2, 3); // [2,3,4]

            return {
                text: `Add +${value} to your next roll.`,
                trigger: async function(player, uiEngine,  game) {
                    await player.addPlayerState([
                        {
                            rollAdd: value,
                            icon: 'DiceUp'
                        }
                    ])
                }
            }
        },
        rollMultiplier: () => {
            const values = [1.5, 2];
            const winningIdx = getRandomNumber(0, values.length);

            return {
                text: `Add x${values[winningIdx]} multiplier to your next roll.`,
                trigger: async function(player, uiEngine,  game) {
                    await player.addPlayerState([
                        {
                            rollMultiplier: values[winningIdx],
                            icon: 'DiceUp'
                        }
                    ])
                }
            }
        },
        selectPlayerJail: () => {
            return {
                text: 'Choose a player to send to jail.',
                trigger: async function(player, uiEngine, game) {
                    const playerSelect = await uiEngine.renderPlayerSelect({
                        playerName: player.name,
                        title: player.name,
                        subtitle: `Player select: Minigame Win`,
                        description: 'Choose a player to send to jail.'
                    });

                    await game.sendPlayerToJail(playerSelect.name);
                }
            }
        },
        skipAllPlayers: () => {
            return {
                text: `Skip all other players' next turns.`,
                trigger: async function(player, uiEngine, game) {
                    const otherPlayers = game.getOtherPlayers(player.name);

                    await Promise.all(otherPlayers.map((player) => player.addPlayerState([{
                        isSkip: true
                    }])));
                }
            }
        }
    };

    rankResults() {
        const resultsCopy = [...this.results];
        let newQuizResults = [];

        resultsCopy.sort(this.sortFn);

        for (let idx = 0; idx < resultsCopy.length; idx++) {
            let quizResult = resultsCopy[idx];
            let prevQuizResult = newQuizResults[idx - 1];
            let rank = prevQuizResult ? (
                    this.checkResultsEqual(quizResult, prevQuizResult) ? prevQuizResult.rank : prevQuizResult.rank + 1) : 1;

            let newResult = {
                ...quizResult,
                player: quizResult.player,
                rank,
                effectText: Minigame.#minigameFreeForAllEffects[rank - 1]
            };

            newQuizResults.push(newResult);
        }

        this.results = newQuizResults;
    }

    choose1v2Players() {
        let playerNames = randomizeArr([...PLAYER_NAMES]);

        return [this.uiEngine.game.players[playerNames[0]], playerNames.slice(1).map((playerName) => this.uiEngine.game.players[playerName])];
    }

    selectWordleWord() {
        return new Promise(async (resolve) => {
            const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');
            const buttonStartEle = this.uiEngine.dialogSlotEle.querySelector('.js-minigame__start');
            const minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

            buttonStartEle.setAttribute(ENTER_ATTRIBUTE, '');
            buttonStartEle.addEventListener('click', async () => {
                await playSound('buttonClick');
                buttonStartEle.removeAttribute(ENTER_ATTRIBUTE);
                minigameContentContainerEle.setAttribute('data-invisible', '');

                await sleep(500);

                /* 
                    1. Populate UI to type word (wordle keyboard)
                    2. Add event listeners for keydown AND keyboard
                    3. Validate word
                */
                minigameContentContainerEle.innerHTML = htmlModalContentWithHeader('Type a valid English word and press "Enter".', htmlMinigameChooseWordContent());

                await waitForDOMUpdate();

                modalEle.scrollTop = 0;
                minigameContentContainerEle.removeAttribute('data-invisible');

                let currentWord = '';
                const thisUIEngine = this.uiEngine;
                const rowEle = thisUIEngine.dialogSlotEle.querySelector('.js-wordle-game-board__row');
                
                function handleKeypress(key) {
                    if (/^[a-z]$/.test(key) && currentWord.length !== Wordle.WORD_LENGTH) {
                        const tileEle = thisUIEngine.dialogSlotEle.querySelector(`.js-choose-word__tile[data-idx="${currentWord.length}"]`);

                        tileEle.textContent = key;
                        currentWord += key;
                    }

                    if (key === 'Backspace' && currentWord.length > 0) {
                        const tileEleToRemove = thisUIEngine.dialogSlotEle.querySelector(`.js-choose-word__tile[data-idx="${currentWord.length - 1}"]`);

                        tileEleToRemove.textContent = '';
                        currentWord = currentWord.slice(0, -1);
                    }
                }

                function validateWord() {
                    return currentWord.length === Wordle.WORD_LENGTH && Wordle.validWordList && Wordle.validWordList.includes(currentWord);
                }

                function handleKeydown(e) {
                    if (e.repeat) return;

                    sounds.keypress.volume(0.8).play();

                    const { key } = e;

                    if (key === 'Enter') {
                        if (validateWord()) {
                            resolve(currentWord);
                            document.removeEventListener('keydown', handleKeydown);
                        }
                        else {
                            rowEle.addEventListener('animationend', () => {
                                rowEle.removeAttribute('data-noexist');
                            }, { once: true });

                            rowEle.setAttribute('data-noexist', '');
                        }
                    }
                    else {
                        handleKeypress(key);
                    }
                }

                document.addEventListener('keydown', handleKeydown);

                this.uiEngine.dialogSlotEle.querySelectorAll('.js-wordle-keyboard__letter').forEach((ele) => {
                    ele.addEventListener('click', async () => {
                        handleKeypress(ele.getAttribute('data-letter'));
                    })
                })

                const backBtn = this.uiEngine.dialogSlotEle.querySelector('.js-wordle-keyboard__back');
                const enterBtn = this.uiEngine.dialogSlotEle.querySelector('.js-wordle-keyboard__enter');

                backBtn.addEventListener('click', async () => {
                    await playSound('buttonClick');
                    handleKeypress('Backspace');
                });

                enterBtn.addEventListener('click', async () => {
                    await playSound('buttonClick');
                    if (validateWord()) {
                        resolve(currentWord);
                        document.removeEventListener('keydown', handleKeydown);
                    }
                    else {
                        rowEle.addEventListener('animationend', () => {
                            rowEle.removeAttribute('data-noexist');
                        }, { once: true });

                        rowEle.setAttribute('data-noexist', '');
                    }
                });
            })
        });
    }

    selectNumber() {
        return new Promise(async (resolve) => {
            const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');
            const buttonStartEle = this.uiEngine.dialogSlotEle.querySelector('.js-minigame__start');
            const minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

            buttonStartEle.setAttribute(ENTER_ATTRIBUTE, '');
            buttonStartEle.addEventListener('click', async () => {
                await playSound('buttonClick');
                buttonStartEle.removeAttribute(ENTER_ATTRIBUTE);
                minigameContentContainerEle.setAttribute('data-invisible', '');

                await sleep(500);

                minigameContentContainerEle.innerHTML = htmlModalContentWithHeader('Type a number between 1 and 99, and press "Enter".', htmlMinigameChooseNumberContent());

                await waitForDOMUpdate();
                
                modalEle.scrollTop = 0;
                minigameContentContainerEle.removeAttribute('data-invisible');
                let currentNumber = '';
                const thisUIEngine = this.uiEngine;
                const zeroEle = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__keyboard-number[data-number="0"]');
                const tileEle = thisUIEngine.dialogSlotEle.querySelector(`.js-number-guesser__number-tile`);

                function handleKeypress(key) {
                    if (/^[0-9]$/.test(key) && currentNumber.length < NumberGuesser.MAX_DIGITS && (key !== '0' || currentNumber.length)) {
                        currentNumber += key;
                        tileEle.textContent = currentNumber;
                        zeroEle.removeAttribute('data-disabled');
                    }

                    if (key === 'Backspace' && currentNumber.length > 0) {
                        if (currentNumber.length === 1) {
                            zeroEle.setAttribute('data-disabled', '');
                        }
                        
                        currentNumber = currentNumber.slice(0, -1);
                        tileEle.textContent = currentNumber;
                    }
                }

                async function handleKeydown(e) {
                    if (e.repeat) return;
                    
                    sounds.keypress.volume(0.8).play();
                    
                    const { key } = e;

                    if (key === 'Enter') {
                        if (currentNumber.length) {
                            resolve(currentNumber);
                            document.removeEventListener('keydown', handleKeydown);
                        }
                        else {
                            tileEle.addEventListener('animationend', () => {
                                tileEle.removeAttribute('data-incorrect');
                            }, { once: true });

                            tileEle.setAttribute('data-incorrect', '');
                        }
                    }
                    else {
                        handleKeypress(key);
                    }
                }

                document.addEventListener('keydown', handleKeydown);

                this.uiEngine.dialogSlotEle.querySelectorAll('.js-number-guesser__keyboard-number').forEach((ele) => {
                    ele.addEventListener('click', async () => {
                        await playSound('buttonClick');
                        handleKeypress(ele.getAttribute('data-number'));
                    })
                })

                const backBtn = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__keyboard-back');
                const enterBtn = this.uiEngine.dialogSlotEle.querySelector('.js-number-guesser__keyboard-enter');

                backBtn.addEventListener('click', async () => {
                    await playSound('buttonClick');

                    handleKeypress('Backspace');
                });

                enterBtn.addEventListener('click', async () => {
                    await playSound('buttonClick');

                    if (currentNumber.length) {
                        resolve(currentNumber);
                        document.removeEventListener('keydown', handleKeydown);
                    }
                    else {
                        tileEle.addEventListener('animationend', () => {
                            tileEle.removeAttribute('data-incorrect');
                        }, { once: true });

                        tileEle.setAttribute('data-incorrect', '');
                    }
                });
            }, { once: true });
        });
    }

    /**
     * 
     * @returns Promise<question[]> Quiz questions
     */
    selectQuizQuestions() {
        return new Promise(async (resolve) => {
            const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');
            const buttonStartEle = this.uiEngine.dialogSlotEle.querySelector('.js-minigame__start');
            const minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');
            const quizTopicSlug = slugify(this.quizTopic, { lower: true, strict: true });
            const quizQuestions = randomizeArr(quizData[quizTopicSlug]
                .questions).map((question) => ({
                    ...question,
                    imageURL: question.imageURL ?? `/img/game/quizzes/${quizTopicSlug}/${quizData[quizTopicSlug].questions
                        .findIndex((compareQ) => compareQ.question === question.question && compareQ.answer === question.answer) + 1}.png`
                }));

            buttonStartEle.setAttribute(ENTER_ATTRIBUTE, '');
            buttonStartEle.addEventListener('click', async () => {
                buttonStartEle.removeAttribute(ENTER_ATTRIBUTE);
                /* 
                    1. Populate quiz question bank.
                    2. Add event listeners to all .js-minigame__question buttons.
                    3. Allow selection of questions until 3 is hit.
                    4. Continue button goes from disabled -> active.
                    5. Return list of question objects.
                */
                let chosenQuestions = [];

                minigameContentContainerEle.setAttribute('data-invisible', '');

                await sleep(500);

                minigameContentContainerEle.innerHTML = htmlModalContentWithHeader(
                    `Choose ${Minigame.#MAX_QUIZ_QUESTIONS - chosenQuestions.length} quiz questions`,
                htmlMinigameChooseQuizQuestionsContent(quizQuestions));

                modalEle.scrollTop = 0;
                await waitForDOMUpdate();

                minigameContentContainerEle.removeAttribute('data-invisible');
                
                const contentHeaderEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-header');
                const questionArr = Array.from(this.uiEngine.dialogSlotEle.querySelectorAll('.js-minigame__question'));
                const continueBtnEle = this.uiEngine.dialogSlotEle.querySelector('.js-btn__continue');
                
                questionArr.forEach((ele) => {
                    ele.addEventListener('click', async () => {
                        await playSound('buttonClick');

                        if (chosenQuestions.length < Minigame.#MAX_QUIZ_QUESTIONS || ele.hasAttribute('data-selected')) {
                            const questionIdx = parseInt(ele.getAttribute('data-idx'));
                            
                            if (ele.hasAttribute('data-selected')) {
                                chosenQuestions.splice(chosenQuestions.findIndex((question) => quizQuestions.findIndex((compareQuestion) => compareQuestion.question === question.question ) === questionIdx), 1);
                                ele.removeAttribute('data-selected');
                            }
                            else {
                                chosenQuestions.push(quizQuestions[questionIdx]);
                                ele.setAttribute('data-selected', '');
                            }

                            contentHeaderEle.textContent = `Choose ${Minigame.#MAX_QUIZ_QUESTIONS - chosenQuestions.length} quiz questions`;

                            if (chosenQuestions.length === Minigame.#MAX_QUIZ_QUESTIONS) {
                                continueBtnEle.removeAttribute('data-disabled');
                            }
                            else {
                                continueBtnEle.setAttribute('data-disabled', '');
                            }
                        }
                    });
                });

                continueBtnEle.setAttribute(ENTER_ATTRIBUTE, '');
                continueBtnEle.addEventListener('click', async () => {
                    if (chosenQuestions.length === Minigame.#MAX_QUIZ_QUESTIONS) {
                        await playSound('buttonClick');

                        continueBtnEle.removeAttribute(ENTER_ATTRIBUTE);
                        resolve(randomizeArr(chosenQuestions));
                    }
                });
            }, { once: true });
        });
    }

    async start1v2() {
        return new Promise(async (resolve) => {
            // --- Start - Show Minigame Details ---
            let minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');
            const [oneP, twoP] = this.choose1v2Players();

            minigameContentContainerEle.innerHTML = htmlModalContentWithHeader('Minigame Details', htmlMinigameDescription1v2Content({
                minigameData: {
                    visualType: this.visualType,
                    versusType: this.versusType,
                    versusLabels: this.versusLabels,
                    description: this.description
                },
                quizTopic: this.quizTopic,
                buttonText: `Start - ${twoP[0].name} and ${twoP[1].name}`,
                oneP,
                twoP
            }));
            minigameContentContainerEle.removeAttribute('data-invisible');

            // --- End - Show Minigame Details ---
            let minigameInput;

            if (this.type === 'wordle') {
                minigameInput = await this.selectWordleWord();
            }
            else if (this.type === 'quiz') {
                minigameInput = await this.selectQuizQuestions();
            }
            else {
                minigameInput = parseInt(await this.selectNumber());
            }

            this.uiEngine.dialogAPI.hide('hide-manual');

            await sleep(500);

            let minigameResult = await this.run({
                player: oneP,
                uiEngine: this.uiEngine,
                quizTopic: this.quizTopic,
                minigameInput
            });

            let effectTextMap = {};
            let scoreEffects, scoreMultiplier;


            switch (this.type) {
                case 'wordle':
                    scoreEffects = Minigame.#get1v2WordleEffect(minigameResult.score);
                    scoreMultiplier = Wordle.MONEY_MULTIPLIER;
                    break;
                case 'quiz':
                    scoreEffects = Minigame.#get1v2QuizEffect(minigameResult.score);
                    scoreMultiplier = Quiz.MONEY_MULTIPLIER;
                    break;
                case 'number-guesser':
                    scoreEffects = Minigame.#get1v2NumberGuesserEffect(minigameResult.score);
                    break;
            }

            const money = this.type === 'number-guesser' ? minigameResult.money : minigameResult.score * scoreMultiplier;

            for (const playerName of PLAYER_NAMES) {
                if (playerName === oneP.name) {
                    effectTextMap[playerName] = `${scoreEffects.oneP.text}${scoreEffects.oneP.textAdd ?? ''}`;
                }
                else {
                    effectTextMap[playerName] = `${scoreEffects.twoP.text}${scoreEffects.twoP.textAdd ?? ''}`;
                }
            }

            this.uiEngine.dialogSlotEle.innerHTML = htmlModal({
                title: 'Minigame Results',
                htmlContent: htmlModalContent(htmlMinigame1v2ResultsContent({
                    minigameResult,
                    oneP,
                    twoP,
                    versusLabels: this.versusLabels,
                    type: this.type,
                    buttonText: minigameResult.rewardWinner === 2
                        ? `Roll for ${twoP[0].name} or ${twoP[1].name} to get reward` 
                        : (minigameResult.rewardWinner === 1
                            ? `Roll for Reward - ${oneP.name}`
                            : 'End Minigame and Apply Effects'),
                    effectTextMap,
                    money
                }))
            });

            await waitForDOMUpdate();
            
            const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');

            modalEle.scrollTop = 0;
            this.uiEngine.dialogAPI.show();

            const resultBtnEle = this.uiEngine.dialogSlotEle.querySelector('.js-btn__minigame-result');
            let rewardWinner = oneP;
            minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

            const rewardItem = await (() => {
                return new Promise((resolve) => {
                    resultBtnEle.setAttribute(ENTER_ATTRIBUTE, '');
                    resultBtnEle.addEventListener('click', async () => {
                        resultBtnEle.removeAttribute(ENTER_ATTRIBUTE);
                        let winningPlayerIdx = 0;

                        if (minigameResult.rewardWinner === null) { // immediately end
                            this.resetPostMinigame();

                            await sleep(300);
                            
                            let playerNumTilesMap = {};

                            playerNumTilesMap[oneP.name] = scoreEffects.oneP.move;

                            for (const player of twoP) {
                                playerNumTilesMap[player.name] = scoreEffects.twoP.move;
                            }

                            this.uiEngine.game.moneyRaised += money;

                            await waitForDOMUpdate();
                            await sleep(300);

                            const { gameEnded } = await this.uiEngine.game.movePlayersNumTiles(playerNumTilesMap);
                            resolve(gameEnded);
                            return ;
                        }

                        if (minigameResult.rewardWinner === 2) { // Need to settle tie for roll
                            rewardWinner = await (() => {
                                return new Promise(async (resolve) => {
                                    minigameContentContainerEle.innerHTML = htmlModalContentWithHeader(`Rolling for player to get reward`, htmlPlayerAnimator());
                                    
                                    await waitForDOMUpdate();

                                    const playerAnimatorImgEle = this.uiEngine.dialogSlotEle.querySelector('.js-player-animator__img');
                                    winningPlayerIdx = getRandomNumber(0, 2);

                                    minigameContentContainerEle.removeAttribute('data-invisible');

                                    await UIEngine.spin({
                                        values: twoP,
                                        value: twoP[winningPlayerIdx],
                                        tickFn: (value) => {
                                            playerAnimatorImgEle.setAttribute('src', value.imageURL);
                                        },
                                        game: this.uiEngine.game
                                    });

                                    await sleep(500);
                                    resolve(twoP[winningPlayerIdx]);
                                });
                            })();
                        }

                        // Roll for reward
                        minigameContentContainerEle.setAttribute('data-invisible', '');

                        await sleep(500);

                        const rewardItem = await this.rollForRewards(rewardWinner.name);
                        let newEffectTextMap = {};

                        for (const playerName of PLAYER_NAMES) {
                            if (playerName === oneP.name) {
                                newEffectTextMap[playerName] = minigameResult.rewardWinner === 1
                                    ? `${scoreEffects.oneP.text} + ${rewardItem.text[0].toLowerCase()}${rewardItem.text.slice(1)}`
                                    : scoreEffects.oneP.text;
                                
                                continue;
                            }
                            
                            const twoPIdx = twoP.findIndex((comparePlayerName) => playerName === comparePlayerName.name);

                            if (minigameResult.rewardWinner === 2) {
                                if (twoPIdx === winningPlayerIdx) {
                                    newEffectTextMap[playerName] = `${scoreEffects.twoP.text} + ${rewardItem.text[0].toLowerCase()}${rewardItem.text.slice(1)}`;
                                    continue;
                                }
                            }

                            newEffectTextMap[playerName] = scoreEffects.twoP.text;
                        }

                        minigameContentContainerEle.innerHTML = htmlModalContent(htmlMinigame1v2ResultsContent({
                            minigameResult,
                            oneP,
                            twoP,
                            type: this.type,
                            versusLabels: this.versusLabels,
                            buttonText: 'End Minigame and Apply Effects',
                            effectTextMap: newEffectTextMap,
                            money
                        }));

                        modalEle.scrollTop = 0;
                        await waitForDOMUpdate();

                        minigameContentContainerEle.removeAttribute('data-invisible');
                        resolve(rewardItem);
                        return ;
                    })
                })
            })();

            if (minigameResult.rewardWinner === null) { // Already ended game when there was no reward winner.
                return resolve(rewardItem);
            }

            const finishBtnEle = this.uiEngine.dialogSlotEle.querySelector('.js-btn__minigame-result');
                
            finishBtnEle.setAttribute(ENTER_ATTRIBUTE, '');
            finishBtnEle.addEventListener('click', async () => {
                finishBtnEle.removeAttribute(ENTER_ATTRIBUTE);
                this.resetPostMinigame();

                await sleep(300);
                
                let playerNumTilesMap = {};

                playerNumTilesMap[oneP.name] = scoreEffects.oneP.move;

                for (const player of twoP) {
                    playerNumTilesMap[player.name] = scoreEffects.twoP.move;
                }

                this.uiEngine.game.moneyRaised += money;

                const winningPlayerState = [...rewardWinner.playerState];

                for (const playerState of winningPlayerState) {
                    delete playerState.isJail;
                    delete playerState.isSkip;
                }

                rewardWinner.playerState = winningPlayerState;
                this.uiEngine.game.removePlayerFromJail(rewardWinner.name);

                await waitForDOMUpdate();
                await sleep(300);

                const { gameEnded } = await this.uiEngine.game.movePlayersNumTiles(playerNumTilesMap);

                if (minigameResult.rewardWinner === 2) {
                    await this.uiEngine.game.sendPlayerToJail(oneP.name);
                }

                await rewardItem.trigger(rewardWinner, this.uiEngine, this.uiEngine.game);

                for (const playerName of this.uiEngine.game.playerOrder) {
                    this.uiEngine.game.players[playerName].updatePlayerStateTooltip();
                }

                resolve(gameEnded);
            }, { once: true });
        });
    }

    async start() {
        const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');
        
        if (this.versusType === 0) { // 1v2
            const gameEnded = await this.start1v2();

            Wordle.getRandomWord()
                .then((data) => {
                    console.log(data);
                    this.uiEngine.game.fetchedRandomWord = data;
                    this.uiEngine.game.randomWordErrorMessage = null;
                })
                .catch((error) => {
                    this.uiEngine.game.randomWordErrorMessage = typeof error === 'object' ? error.message : error;
                });
            return gameEnded;
        }

        return new Promise(async (resolve) => {
            // --- Start - Show Minigame Details ---
            let minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

            minigameContentContainerEle.innerHTML = htmlModalContentWithHeader('Minigame Details', htmlMinigameDescription1v1v1Content({
                minigameData: {
                    visualType: this.visualType,
                    versusType: this.versusType,
                },
                quizTopic: this.quizTopic,
                buttonText: `Start - ${this.uiEngine.game.playerOrder[0]}`,
                htmlContent: htmlMinigameDescription1v1v1WithPlayerOrder(this.description, this.visualType, this.uiEngine.game.playerOrder.map((playerName) => this.uiEngine.game.players[playerName]))
            }));
            modalEle.scrollTop = 0;
            minigameContentContainerEle.removeAttribute('data-invisible');

            // --- End - Show Minigame Details ---

            await waitForDOMUpdate();

            const buttonStartEle = this.uiEngine.dialogSlotEle.querySelector('.js-minigame__start');
            
            buttonStartEle.setAttribute(ENTER_ATTRIBUTE, '');
            buttonStartEle.addEventListener('click', async () => {
                await playSound('buttonClick');
                buttonStartEle.removeAttribute(ENTER_ATTRIBUTE);
                // --- Start - Run Minigame, Get and Rank Results ---
                this.uiEngine.dialogAPI.hide('hide-manual');
                
                await sleep(200);

                this.results = await this.run({
                    playerOrder: this.uiEngine.game.playerOrder.map((playerName) => this.uiEngine.game.players[playerName]),
                    uiEngine: this.uiEngine,
                    quizTopic: this.quizTopic
                });
                    
                this.rankResults();

                // --- End - Run Minigame, Get and Rank Results ---

                // --- Start - Find and Handle Ties ---
                let tiedResults = [];
                let foundTie = false;
                
                for (let idx = 0; idx < this.results.length; idx++) {
                    const result = this.results[idx];
                    const prevResult = this.results[idx - 1];

                    if (prevResult) {
                        if (prevResult.rank === result.rank) {
                            foundTie = true;
                            tiedResults.push(result);
                        }
                        else {
                            if (foundTie) {
                                break;
                            }

                            tiedResults.pop();
                            tiedResults.push(result);
                        }
                    }
                    else {
                        tiedResults.push(result);
                    }
                }

                let htmlContent, scoreMultiplier;
                let money;

                switch (this.type) {
                    case 'wordle':
                        scoreMultiplier = Wordle.MONEY_MULTIPLIER;
                        break;
                    case 'quiz':
                        scoreMultiplier = Quiz.MONEY_MULTIPLIER;
                        break;
                    case 'number-guesser':
                        break;
                }

                money = this.type === 'number-guesser' ? this.results[0].money : this.results[0].score * scoreMultiplier;

                switch (this.type) {
                    case 'wordle':
                        htmlContent = htmlModalContentWithHeader(`Target Word: ${this.results[0].targetWord}`, htmlMinigame1v1v1ResultsContent(this.results, foundTie ? 'Break Ties' : `Roll for Reward - ${this.results[0].player.name}`, !foundTie, this.type, money));
                        break;
                    case 'quiz':
                        htmlContent = htmlModalContent(htmlMinigame1v1v1ResultsContent(this.results, foundTie ? 'Break Ties' : `Roll for Reward - ${this.results[0].player.name}`, !foundTie, this.type, money));
                        break;
                    case 'number-guesser':
                        htmlContent = htmlModalContentWithHeader(`Target Number: ${this.results[0].targetNumber}`, htmlMinigame1v1v1ResultsContent(this.results, foundTie ? 'Break Ties' : `Roll for Reward - ${this.results[0].player.name}`, !foundTie, this.type, money));
                        break;
                }


                this.uiEngine.dialogSlotEle.innerHTML = htmlModal({
                    title: 'Minigame Results',
                    htmlContent
                });

                await waitForDOMUpdate();
                const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');

                modalEle.scrollTop = 0;
                this.uiEngine.dialogAPI.show();

                let minigameResultBtnEle = this.uiEngine.dialogSlotEle.querySelector('.js-btn__minigame-result');
                    
                if (foundTie) {
                    await (() => {
                        return new Promise((resolve) => {
                            minigameResultBtnEle.setAttribute(ENTER_ATTRIBUTE, '');
                            minigameResultBtnEle.addEventListener('click', async () => {
                                minigameResultBtnEle.removeAttribute(ENTER_ATTRIBUTE);
                                const minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

                                await this.handleTies(tiedResults);
                                
                                switch (this.type) {
                                    case 'wordle':
                                        htmlContent = htmlModalContentWithHeader(`Target Word: ${this.results[0].targetWord}`, htmlMinigame1v1v1ResultsContent(this.results, `Roll for Reward - ${this.results[0].player.name}`, true, this.type, money));
                                        break;
                                    case 'quiz':
                                        htmlContent = htmlModalContent(htmlMinigame1v1v1ResultsContent(this.results, `Roll for Reward - ${this.results[0].player.name}`, true, this.type, money));
                                        break;
                                    case 'number-guesser':
                                        htmlContent = htmlModalContentWithHeader(`Target Number: ${this.results[0].targetNumber}`, htmlMinigame1v1v1ResultsContent(this.results, `Roll for Reward - ${this.results[0].player.name}`, true, this.type, money));
                                        break;
                                }

                                minigameContentContainerEle.innerHTML = htmlContent;

                                await waitForDOMUpdate();

                                minigameContentContainerEle.removeAttribute('data-invisible');
                                resolve();
                            }, { once: true });
                        })
                    })();
                }

                // --- End - Find and Handle Ties ---
                
                let rewardItem;
                const minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

                await (() => {
                    return new Promise((resolve) => {
                        minigameResultBtnEle = this.uiEngine.dialogSlotEle.querySelector('.js-btn__minigame-result');
                        minigameResultBtnEle.setAttribute(ENTER_ATTRIBUTE, '');

                        minigameResultBtnEle.addEventListener('click', async () => {
                            minigameResultBtnEle.removeAttribute(ENTER_ATTRIBUTE);
                            minigameContentContainerEle.setAttribute('data-invisible', '');
                            await sleep(500);

                            rewardItem = await this.rollForRewards(this.results[0].player.name);
                            resolve();
                        }, { once: true })
                    })
                })();

                this.results[0].effectText = `Move forward 3 tiles + remove all skips and jails + ${rewardItem.text[0].toLowerCase()}${rewardItem.text.slice(1)}`
                
                switch (this.type) {
                    case 'wordle':
                        htmlContent = htmlModalContentWithHeader(`Target Word: ${this.results[0].targetWord}`, htmlMinigame1v1v1ResultsContent(this.results, 'End Minigame and Apply Effects', true, this.type, money));
                        break;
                    case 'quiz':
                        htmlContent = htmlModalContent(htmlMinigame1v1v1ResultsContent(this.results, 'End Minigame and Apply Effects', true, this.type, money));
                        break;
                    case 'number-guesser':
                        htmlContent = htmlModalContentWithHeader(`Target Number: ${this.results[0].targetNumber}`, htmlMinigame1v1v1ResultsContent(this.results, 'End Minigame and Apply Effects', true, this.type, money));
                        break;
                }
                
                minigameContentContainerEle.innerHTML = htmlContent;
                await waitForDOMUpdate();
                
                minigameContentContainerEle.removeAttribute('data-invisible');

                const finishBtnEle = this.uiEngine.dialogSlotEle.querySelector('.js-btn__minigame-result');

                finishBtnEle.setAttribute(ENTER_ATTRIBUTE, '');
                finishBtnEle.addEventListener('click', async () => {
                    finishBtnEle.removeAttribute(ENTER_ATTRIBUTE);
                    this.resetPostMinigame();

                    await sleep(300);

                    // Do initial rank moves.
                    let playerNumTilesMap = {};
                    const rankMove = [3,2,-2];

                    for (let idx = 0; idx < this.results.length; idx++) {
                        const result = this.results[idx];

                        playerNumTilesMap[result.player.name] = rankMove[idx];
                    }

                    this.uiEngine.game.moneyRaised += money;

                    const winningPlayer = this.results[0].player;
                    const winningPlayerState = [...winningPlayer.playerState];

                    for (const playerState of winningPlayerState) {
                        delete playerState.isJail;
                        delete playerState.isSkip;
                    }

                    winningPlayer.playerState = winningPlayerState;
                    this.uiEngine.game.removePlayerFromJail(winningPlayer.name);

                    await waitForDOMUpdate();
                    await sleep(300);

                    const { gameEnded } = await this.uiEngine.game.movePlayersNumTiles(playerNumTilesMap);
                    await rewardItem.trigger(winningPlayer, this.uiEngine, this.uiEngine.game);

                    for (const playerName of this.uiEngine.game.playerOrder) {
                        this.uiEngine.game.players[playerName].updatePlayerStateTooltip();
                    }

                    Wordle.getRandomWord()
                        .then((data) => {
                            console.log(data);
                            this.uiEngine.game.fetchedRandomWord = data;
                            this.uiEngine.game.randomWordErrorMessage = null;
                        })
                        .catch((error) => {
                            this.uiEngine.game.randomWordErrorMessage = typeof error === 'object' ? error.message : error;
                        });

                    resolve(gameEnded);
                }, { once: true });
            }, { once: true });
        })
    }

    rollForRewards(playerName) {
        return new Promise(async (resolve) => {
            const minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

            // Get 3 random rewards.
            const minigameRewardKeys = Object.keys(Minigame.#minigameRandomRewards);
            let rewardItems = getRandomArrValues(minigameRewardKeys, 3);

            rewardItems = rewardItems.map((name) => Minigame.#minigameRandomRewards[name]());
            minigameContentContainerEle.innerHTML = htmlModalContentWithHeader(`Rolling for ${playerName}'s Reward`, htmlMinigameRollRewardsContent(rewardItems));
            minigameContentContainerEle.removeAttribute('data-invisible');
                
            await waitForDOMUpdate();
            await sleep(100);

            const rollOptions = Array.from(this.uiEngine.dialogSlotEle.querySelectorAll('.js-minigame__roll-option'));
            const rollResult = getRandomNumber(0, rollOptions.length);

            await UIEngine.spin({
                values: rollOptions,
                value: rollResult,
                tickFn(optionEle, idx, options) {
                    const prevRollOptionEle = options.at(idx - 1);
                    
                    optionEle.setAttribute('data-active', '');
                    prevRollOptionEle.removeAttribute('data-active');
                },
                comparatorFn(idx, compareEle) {
                    return idx === parseInt(compareEle.getAttribute('data-idx'));
                },
                game: this.uiEngine.game
            });

            await sleep(1000);

            minigameContentContainerEle.setAttribute('data-invisible', '');

            await sleep(500);
            resolve(rewardItems[rollResult]);
        });
    }

    handleTies(tiedResults) {
        const minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

        return new Promise(async (resolve) => {
            let finalResults = this.results.filter(({ rank }) => rank < tiedResults[0].rank);

            while (tiedResults.length > 1) {
                minigameContentContainerEle.setAttribute('data-invisible', '');

                await sleep(500);

                // --- Start - Rolling for tie ---
                minigameContentContainerEle.innerHTML = htmlModalContentWithHeader(`Rolling for rank ${tiedResults[0].rank}`, htmlPlayerAnimator());
                
                await waitForDOMUpdate();

                const playerAnimatorImgEle = this.uiEngine.dialogSlotEle.querySelector('.js-player-animator__img');
                const winningPlayerIdx = getRandomNumber(0, tiedResults.length);

                minigameContentContainerEle.removeAttribute('data-invisible');

                await UIEngine.spin({
                    values: tiedResults.map(({ player }) => player.name),
                    value: tiedResults[winningPlayerIdx].player.name,
                    tickFn: (value) => {
                        playerAnimatorImgEle.setAttribute('src', getPlayerImgURL(value));
                    },
                    game: this.uiEngine.game
                });

                await sleep(500);

                finalResults.push(tiedResults[winningPlayerIdx]);
                tiedResults.splice(winningPlayerIdx, 1);
                tiedResults = tiedResults.map((result) => ({
                    ...result,
                    rank: result.rank + 1
                }));
            }

            finalResults.push(tiedResults[0]);

            if (finalResults.length === PLAYER_NAMES.length - 1) { // If first two are tie, add last one.
                finalResults.push({
                    ...this.results[this.results.length - 1],
                    rank: this.results[this.results.length - 1].rank + 1
                });
            }

            finalResults = finalResults.map((result) => ({
                ...result,
                effectText: Minigame.#minigameFreeForAllEffects[result.rank - 1]
            }));

            this.results = finalResults;

            await sleep(500);

            minigameContentContainerEle.setAttribute('data-invisible', '');

            await sleep(500);

            resolve();
        });
    }

    /**
     * Resets modal after minigame.
     */
    resetPostMinigame() {
        const minigameContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');

        this.uiEngine.dialogAPI.hide('hide-manual');
        minigameContentContainerEle.classList.add('select-none');
        // Reset bg that we set in init()
        this.uiEngine.dialogRootEle.style.removeProperty('background');
        document.querySelector('.js-minigame-perma-bg').setAttribute('data-invisible', '');
    }

    static async init({
        uiEngine
    }) {
        // --- Start - Roll for Minigame Type --- //
        // Check Wordle validity first (if API error, show error message and remove wordle from options)
        let updatedMinigameData = uiEngine.game.randomWordErrorMessage ? minigameData.filter(({ type }) => type !== 'wordle') : minigameData;

        uiEngine.dialogSlotEle.innerHTML = htmlModal({
            title: 'Minigame Round',
            htmlContent: htmlModalContentWithHeader('Rolling for Minigame', htmlMinigameRollContent(updatedMinigameData, uiEngine.game.randomWordErrorMessage))
        });
        uiEngine.dialogRootEle.style.setProperty('background', 'none');
        document.querySelector('.js-minigame-perma-bg').removeAttribute('data-invisible');
        await waitForDOMUpdate();

        const modalEle = document.querySelector('.js-modal');
        modalEle.scrollTop = 0;
        uiEngine.dialogAPI.show();

        await sleep(300);

        const minigameContentContainerEle = uiEngine.dialogSlotEle.querySelector('.js-modal__content-wrapper');
        const rollOptions = Array.from(uiEngine.dialogSlotEle.querySelectorAll('.js-minigame__roll-option'));
        const rollResult = getRandomNumber(0, rollOptions.length);

        await UIEngine.spin({
            values: rollOptions,
            value: rollResult,
            tickFn(optionEle, idx, options) {
                const prevRollOptionEle = options.at(idx - 1);
                
                optionEle.setAttribute('data-active', '');
                prevRollOptionEle.removeAttribute('data-active');
            },
            comparatorFn(idx, compareEle) {
                return idx === parseInt(compareEle.getAttribute('data-idx'));
            },
            game: uiEngine.game
        });

        await sleep(1000);

        // --- End - Roll for Minigame Type ---

        const chosenMinigame = updatedMinigameData[rollResult];

        // --- Start - Roll for Quiz Topic ---
        if (chosenMinigame.type === 'quiz') {
            minigameContentContainerEle.setAttribute('data-invisible', '');

            await sleep(500);

            minigameContentContainerEle.innerHTML = htmlModalContentWithHeader('Rolling for Quiz Topic', htmlMinigameQuizRollContent(allQuizTopics));
            minigameContentContainerEle.removeAttribute('data-invisible');

            await sleep(500);

            const rollOptions = Array.from(uiEngine.dialogSlotEle.querySelectorAll('.js-minigame__roll-option'));
            const rollResult = getRandomNumber(0, rollOptions.length);
            const quizTopic = allQuizTopics[rollResult];

            await UIEngine.spin({
                values: rollOptions,
                value: rollResult,
                tickFn(optionEle, idx, options) {
                    const prevRollOptionEle = options.at(idx - 1);
                    
                    optionEle.setAttribute('data-active', '');
                    prevRollOptionEle.removeAttribute('data-active');
                },
                comparatorFn(idx, compareEle) {
                    return idx === parseInt(compareEle.getAttribute('data-idx'));
                },
                game: uiEngine.game
            });

            await sleep(1000);

            // --- End - Roll for Quiz Topic ---

            minigameContentContainerEle.setAttribute('data-invisible', '');

            await sleep(500);

            const minigame = new this({
                ...chosenMinigame,
                uiEngine,
                quizTopic
            });

            return minigame;
        }

        minigameContentContainerEle.setAttribute('data-invisible', '');

        await sleep(500);

        const minigame = new this({
            ...chosenMinigame,
            uiEngine,
        });

        return minigame;
    }
}