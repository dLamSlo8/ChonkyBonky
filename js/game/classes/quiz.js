import { playSound } from '../audio.js';
import { htmlMinigameResultContent, htmlModalQuiz, htmlModalQuizBaseContent, htmlModalQuizBaseHeader, htmlModalQuizQuestion } from '../html-blocks.js';
import allQuizData from '../quiz-data/index.js';
import { waitForDOMUpdate, sleep, getRandomNumber, ENTER_ATTRIBUTE } from '../util.js';
import Stopwatch from './stopwatch.js';

export default class Quiz {
    /**
     * 
     * @param {{
     *  topic: string,
     *  topicSlug?: string,
     *  questionArr: {
     *      question: string,
     *      imageURL?: string,
     *      answer: number,
     *      choices: string[] 
     *  }[],
     *  player: Player,
     *  uiEngine: UIEngine,
     *  scoreTriggers?: {
*           [key: number]: {
     *          effectText: string,
     *          trigger: () => void   
     *      }
     *  }
     * }} obj
     */
    constructor({
        topic,
        topicSlug,
        questionArr,
        thumbnailURL,
        resultText,
        player,
        uiEngine,
        scoreTriggers,
        spoilMoney,
        withMoney,
        bgSong
    }) {
        this.topic = topic;
        this.topicSlug = topicSlug;
        this.questionArr = questionArr;
        this.player = player;
        this.uiEngine = uiEngine;
        this.thumbnailURL = thumbnailURL;
        this.resultText = resultText;
        this.scoreTriggers = scoreTriggers;
        this.score = 0;
        this.currentQuestionIdx = 0;
        this.quizStopwatch = null;
        this.gameEnded = false;
        this.spoilMoney = spoilMoney ?? false;
        this.withMoney = withMoney ?? false;
        this.bgSong = bgSong;
    }

    static MONEY_MULTIPLIER = 5;

    async endGame(timeRanOut) {
        this.gameEnded = true;

        return new Promise(async (resolve) => {
            console.log('ending game');
            this.quizStopwatch?.stop();
            const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');
            const quizContentContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-quiz__content');

            quizContentContainerEle.setAttribute('data-invisible', '');
            await sleep(500);
            let scorePercentage = this.score / this.questionArr.length * 100;
            let resultTextType;

            if (scorePercentage < 34) {
                resultTextType = 'negative';
            }
            else if (scorePercentage < 66) {
                resultTextType = 'neutral';
            }
            else {
                resultTextType = 'positive';
            }
            
            const resultFlavorText = this.resultText[resultTextType][getRandomNumber(0, this.resultText[resultTextType].length)];
            const formattedStopwatchTime = this.quizStopwatch ? Stopwatch.format(this.quizStopwatch.elapsedMS, true) : null;
            quizContentContainerEle.innerHTML = htmlMinigameResultContent({
                player: this.player,
                heading: `You answered ${this.score} out of ${this.questionArr.length} questions correctly${formattedStopwatchTime && !timeRanOut ? `, with ${formattedStopwatchTime} remaining` : ''}${this.spoilMoney ? `, earning a total of $${this.score * 5}` : ''}. ${resultFlavorText ?? ''}`,
                effectText: this.scoreTriggers?.[this.score].effectText
            });

            modalEle.scrollTop = 0;
            quizContentContainerEle.removeAttribute('data-invisible');

            const quizTitleEle = this.uiEngine.dialogSlotEle.querySelector('.js-quiz__title');

            quizTitleEle.textContent = 'Result';

            await waitForDOMUpdate();

            const quizResultContinueEle = this.uiEngine.dialogSlotEle.querySelector('.js-game-continue');
            const thisQuiz = this;

            quizResultContinueEle.setAttribute(ENTER_ATTRIBUTE, '');
            quizResultContinueEle.addEventListener('click', async (e) => {
                await playSound('buttonClick');
                quizResultContinueEle.removeAttribute(ENTER_ATTRIBUTE);
                thisQuiz.uiEngine.dialogAPI.hide('hide-manual');
                quizContentContainerEle.classList.add('select-none');
                
                if (this.withMoney) {
                    this.uiEngine.game.moneyRaised += this.score * Quiz.MONEY_MULTIPLIER;

                    await waitForDOMUpdate();
                    await sleep(300);
                }

                await sleep(200);

                await thisQuiz.scoreTriggers?.[thisQuiz.score].trigger(thisQuiz.player, thisQuiz.uiEngine, thisQuiz.uiEngine.game);
                resolve({
                    player: thisQuiz.player,
                    score: thisQuiz.score,
                    timeMS: this.quizStopwatch ? this.quizStopwatch.elapsedMS : null
                });
            }, { once: true });
        })
    }
    
    async run(withStopwatch, stopwatchCountdownParams) {
        return new Promise(async (resolve) => {
            let isFirstQuestion = true;

            this.uiEngine.dialogSlotEle.innerHTML = htmlModalQuiz(htmlModalQuizBaseHeader(this), htmlModalQuizBaseContent(this));
            await waitForDOMUpdate();
            
            const quizQuestionContainerEle = this.uiEngine.dialogSlotEle.querySelector('.js-quiz__question-outer-container');
            const quizNumEle = this.uiEngine.dialogSlotEle.querySelector('.js-quiz-question-num');
            const quizScoreEle = this.uiEngine.dialogSlotEle.querySelector('.js-quiz-score');
            const quizStopwatchEle = this.uiEngine.dialogSlotEle.querySelector('.js-quiz__stopwatch');
            const modalEle = this.uiEngine.dialogSlotEle.querySelector('.js-modal');

            modalEle.scrollTop = 0;
            
            if (withStopwatch) {
                this.quizStopwatch = new Stopwatch({ 
                    timerTextEle: quizStopwatchEle,
                    ...stopwatchCountdownParams,
                    ...(stopwatchCountdownParams?.onComplete && {
                        onCompletePromiseToResolve: resolve
                    }),
                    countdownSongs: [
                        {
                            sound: this.bgSong.sound
                        },
                    ]
                });
                quizStopwatchEle.removeAttribute('data-invisible');
                this.quizStopwatch.start();
            }

            while (this.currentQuestionIdx !== this.questionArr.length) {
                await (async () => {
                    return new Promise(async (resolve) => {
                        if (!isFirstQuestion) {
                            await sleep(500);
                            quizNumEle.textContent = `Question ${this.currentQuestionIdx + 1} of ${this.questionArr.length}`;
                        }

                        const currentQuestion = this.questionArr[this.currentQuestionIdx++];
                        quizQuestionContainerEle.innerHTML = htmlModalQuizQuestion(currentQuestion);
                        quizQuestionContainerEle.removeAttribute('data-invisible');

                        if (isFirstQuestion) {
                            this.uiEngine.dialogAPI.show();

                            isFirstQuestion = false;
                        }

                        await waitForDOMUpdate();

                        // Attach button handlers
                        const choiceBtns = this.uiEngine.dialogSlotEle.querySelectorAll('.js-quiz__choice-btn');
                        const correctChoice = this.uiEngine.dialogSlotEle.querySelector(`.js-quiz__choice-btn[data-idx="${currentQuestion.choices.findIndex((choice) => choice === currentQuestion.answer)}"]`);
                        let isResolving = false;

                        choiceBtns.forEach((ele) => {
                            ele.addEventListener('click', async (e) => {
                                await playSound('buttonClick');
                                
                                if (isResolving || this.gameEnded) {
                                    return ;
                                }
                                // Check answer
                                const selectedQuestionIdx = parseInt(ele.getAttribute('data-idx'));
                                const isCorrect = selectedQuestionIdx === currentQuestion.choices.findIndex((choice) => choice === currentQuestion.answer);

                                if (isCorrect) {
                                    this.score++;
                                    ele.setAttribute('data-state', 'correct');
                                }
                                else {
                                    ele.setAttribute('data-state', 'incorrect');
                                    correctChoice.setAttribute('data-state', 'correct');
                                }

                                quizScoreEle.textContent = `Score: ${this.score}`;

                                if (this.currentQuestionIdx === this.questionArr.length && withStopwatch) { // If last one, stop stopwatch.
                                    this.quizStopwatch.stop();
                                }

                                if (isCorrect) {
                                    isResolving = true;
                                    await sleep(1000);
                                }
                                else {
                                    isResolving = true;
                                    await sleep(1500);
                                }

                                quizQuestionContainerEle.setAttribute('data-invisible', '');
                                resolve();
                            }, { once: true });
                        });
                    });
                })();
            }

            if (!this.gameEnded) {
                resolve(await this.endGame());
            }
            // Show result screen
        })
    }

    static init({
        topic,
        topicSlug,
        numQuestions,
        manualQuestionArr,
        player,
        uiEngine,
        scoreTriggers,
        withMoney,
        spoilMoney,
    }) {
        let slug = topicSlug ?? slugify(topic, { lower: true, strict: true });
        let quizData = allQuizData[slug];
        let questionArr = manualQuestionArr;

        if (numQuestions) {
            const pool = [...(quizData.questions.map((question, idx) => ({
                ...question,
                imageURL: question.imageURL ?? `/img/game/quizzes/${slug}/${idx + 1}.png`
            })))];
            const count = Math.min(numQuestions, pool.length);

            for (let i = 0; i < count; i++) { 
                const swap = getRandomNumber(i, pool.length - i);
                [pool[i], pool[swap]] = [pool[swap], pool[i]];

                // Randomize choices for the question.
                for (let j = 0; j < pool[i].choices.length - 1; j++) {
                    const swap = getRandomNumber(j, pool[i].choices.length - j);
                    [pool[i].choices[j], pool[i].choices[swap]] = [pool[i].choices[swap], pool[i].choices[j]];
                }
            }

            questionArr = pool.slice(0, count);
        }

        return new this({
            topic, 
            topicSlug: slug,
            questionArr,
            player,
            uiEngine,
            thumbnailURL: quizData.quizThumbnailURL ?? `/img/game/quizzes/thumbnails/${slug}.png`,
            resultText: quizData.resultText,
            scoreTriggers,
            withMoney,
            spoilMoney,
            bgSong: {
                sound: new Howl({
                    src: [`SFX/trivia_bg/${slug}-trivia-bg.mp3`],
                    volume: quizData.songVolume ?? 1
                }),
            }
        });
    }

    static getRandomQuestions({
        quizTopic,
        numQuestions
    }) {
        const quizTopicSlug = slugify(quizTopic, { lower: true, strict: true });
        let quizQuestions = allQuizData[quizTopicSlug].questions;
        let questionPool = [...(quizQuestions.map((question, idx) => ({
            ...question,
            imageURL: question.imageURL ?? `/img/game/quizzes/${quizTopicSlug}/${idx + 1}.png`
        })))];
        const count = Math.min(numQuestions, questionPool.length);

        for (let i = 0; i < count; i++) { 
            const swap = getRandomNumber(i, questionPool.length - i);
            [questionPool[i], questionPool[swap]] = [questionPool[swap], questionPool[i]];

            // Randomize choices for the question.
            for (let j = 0; j < questionPool[i].choices.length - 1; j++) {
                const swap = getRandomNumber(j, questionPool[i].choices.length - j);
                [questionPool[i].choices[j], questionPool[i].choices[swap]] = [questionPool[i].choices[swap], questionPool[i].choices[j]];
            }
        }

        return questionPool.slice(0, count);
    }
}