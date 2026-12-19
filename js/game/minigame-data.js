import Quiz from "./classes/quiz.js";
import { getRandomNumber, randomizeArr } from "./util.js";
import Minigame from "./classes/minigame.js";
import Wordle from "./classes/wordle.js";
import NumberGuesser from "./classes/number-guesser.js";
import { sounds } from "./audio.js";

export default [
    {
        visualType: 'Quiz',
        type: 'quiz',
        versusType: 1, // 0 = 1v2 - 1 = 1v1v1
        description: `
            <ul class="c-minigame__description">
                <li>All players will take part in a 3-question quiz about the topic, each with a 30-second time limit.</li>
                <li>Your ranking is determined by your final quiz score, and then the remaining time on the clock.</li>
                <li>In the case of a tie, the rankings will be decided by random roll.</li>
                <li>The total money earned will increase by $5 for every question answered by the rank 1 player.</li>
                <li>
                    <span>Ranking effects are as follows:</span>
                    <ul>
                        <li>1st place: Move forward 3 tiles + remove all skips and jails + random reward.</li>
                        <li>2nd place: Move forwards 2 tiles.</li>
                        <li>3rd place: Move backwards 2 tiles.</li>
                    </ul>
                </li>
            </ul>
        `,
        sortFn(result1, result2) {
            if (result1.score !== result2.score) {
                return result2.score - result1.score;
            }
            else {
                return result2.timeMS - result1.timeMS;
            }
        },
        checkResultsEqual(result1, result2) {
            return result1.score === result2.score && result1.timeMS === result2.timeMS;
        },
        // Runs all steps for the minigame, except the post-game, when rewards are set. Maybe run just returns the results?
        async run({ playerOrder, uiEngine, quizTopic }) {
            const quizQuestions = Quiz.getRandomQuestions({
                quizTopic,
                numQuestions: 3
            });

            const playerQuizzes = playerOrder.map((player) => Quiz.init({
                topic: quizTopic,
                player,
                uiEngine,
                manualQuestionArr: randomizeArr(quizQuestions).map((question) => ({
                    ...question,
                    choices: randomizeArr(question.choices)
                }))
            }));

            let quizResults = [];

            for (const quiz of playerQuizzes) {
                const scoreTimeObj = await quiz.run(true, {
                    durationMS: 30000,
                    onComplete: async (resolve) => {
                        if (!quiz.gameEnded) {
                            resolve(await quiz.endGame(true));
                        }
                    }
                });

                quizResults.push(scoreTimeObj);
            }

            return quizResults;
        }
    },
    {
        visualType: 'Quiz',
        type: 'quiz',
        versusType: 0, // 0 = 1v2 - 1 = 1v1v1
        versusLabels: ['Quiz Taker', 'Quiz Selectors'],
        description: `
            <ul class="c-minigame__description">
                <li>Two random players will select 3 questions from the quiz topic's question bank.</li>
                <li>The remaining player will take the quiz with a 30-second time limit.</li>
                <li>The total money earned for this game will increase by $5 for every question answered by the quiz-taker.</li>
                <li>
                    <span>The effects of the quiz-taker's score are as follows:</span>
                    <ul>
                        <li>0/3 - Quiz-taker moves backward 2 tiles and immediately goes to jail. Other players move forwards 3 tiles, and one of them will get a random reward and remove all skips and jails.</li>
                        <li>1/3 - Quiz-taker moves backward 2 tiles. Other players move forwards 2 tiles.</li>
                        <li>2/3 - Quiz-taker moves forward 2 tiles. Other players move backwards 2 tiles.</li>
                        <li>3/3 - Quiz-taker moves forward 3 tiles + remove all skips and jails + random reward. Other players move backwards 3 tiles.</li>
                    </ul>
                </li>
            </ul>
        `,
        // Runs all steps for the minigame, except the post-game, when rewards are set. Maybe run just returns the results?
        async run({ player, uiEngine, quizTopic, minigameInput }) {
            const quiz = Quiz.init({
                topic: quizTopic,
                player,
                uiEngine,
                manualQuestionArr: minigameInput
            })
            
            const quizResult = await quiz.run(true, {
                durationMS: 30000,
                onComplete: async (resolve) => {
                    if (!quiz.gameEnded) {
                        resolve(await quiz.endGame(true));
                    }
                }
            });

            return {
                ...quizResult,
                rewardWinner: null,
                ...(quizResult.score === 0 && {
                    rewardWinner: 2
                }),
                ...(quizResult.score === 3 && {
                    rewardWinner: 1
                })
            };
        },
    },
    {
        visualType: 'Wordle',
        type: 'wordle',
        versusType: 1, // 1v2 - 1 = 1v1v1
        description: `
            <ul class="c-minigame__description">
                <li>All players will take part in Wordle with the same word, each with a 90-second time limit.</li>
                <li>Your ranking is determined by your final game score, and then the amount of turns used to reach that score, and finally, the remaining time on the clock.</li>
                <li>Each word you guess will be given a score, from 0-10. For every letter in the correct position, you get 2 points, and incorrect, 1.</li>
                <li>Your overall score for the game is determined by your best guess.</li>
                <li>You may click the "Forfeit" button to leave the game early, and your score will be determined by your best guess up until that point.</li>
                <li>In the case of a tie, the rankings will be decided by random roll.</li>
                <li>The total money earned will increase by $2 for every point earned by the rank 1 player.</li>
                <li>
                    <span>Ranking effects are as follows:</span>
                    <ul>
                        <li>1st place: Moves forward 3 tiles + remove all skips and jails + random reward.</li>
                        <li>2nd place: Moves forward 2 tiles.</li>
                        <li>3rd place: Moves backward 2 tiles.</li>
                    </ul>
                </li>
            </ul>
        `,
        async run({ playerOrder, uiEngine }) {
            const playerWordles = playerOrder.map((player) => new Wordle({
                player,
                targetWord: uiEngine.game.fetchedRandomWord,
                uiEngine
            }));

            let minigameResults = [];

            for (const wordle of playerWordles) {
                const result = await wordle.run(true, true, {
                    durationMS: 90000,
                    onComplete: async (resolve) => {
                        if (!wordle.gameEnded) {
                            resolve(await wordle.endGame(false, false, true));
                        }
                    },
                    countdownSongs: [
                        {
                            sound: sounds.jeopardy.volume(0.8),
                        },
                        {
                            sound: sounds.thirtyS.volume(0.5),
                            timeRemainingMS: 33000
                        },
                        {
                            sound: sounds.tenS.volume(0.6),
                            timeRemainingMS: 11000
                        }
                    ]
                });

                minigameResults.push(result);
            }

            return minigameResults;
        },
        sortFn(result1, result2) {
            if (result1.score !== result2.score) {
                return result2.score - result1.score;
            }
            else if (result1.turns !== result2.turns) {
                return result1.turns - result2.turns;
            }
            else {
                return result2.timeMS - result1.timeMS;
            }
        },
        checkResultsEqual(result1, result2) {
            return result1.score === result2.score && result1.turns === result2.turns && result1.timeMS === result2.timeMS;
        },
    },
    {
        visualType: 'Wordle',
        type: 'wordle',
        versusType: 0, // 1v2 - 1 = 1v1v1
        versusLabels: ['Wordle Player', 'Word Choosers'],
        description: `
            <ul class="c-minigame__description">
                <li>Two random players will choose a valid 5-letter English word.</li>
                <li>The remaining player will play Wordle with the chosen word, and a 90-second time limit.</li>
                <li>Each word the Wordle player guesses will be given a score, from 0-10. For every letter in the correct position, they get 2 points, and incorrect, 1.</li>
                <li>The Wordle player's overall score for the game is determined by their best guess.</li>
                <li>The total money earned will increase by $2 for every point earned by the Wordle player.</li>
                <li>
                    <span>The effects of the Wordle player's score are as follows:</span>
                    <ul>
                        <li>0-4 - Wordle player moves backward 2 tiles and immediately goes to jail. Other players move forwards 3 tiles, and one of them will get a random reward and remove all skips and jails.</li>
                        <li>5-9 - Wordle player moves forward 2 tiles. Other players move backwards 2 tiles.</li>
                        <li>10  - Wordle player moves forward 3 tiles + remove all skips and jails + random reward. Other players move backwards 3 tiles.</li>
                    </ul>
                </li>
            </ul>
        `,
        async run({ player, uiEngine, minigameInput }) {
            const wordle = new Wordle({
                player,
                targetWord: minigameInput,
                uiEngine,
                spoilWord: true
            });

            const minigameResults = await wordle.run(true, false, {
                durationMS: 90000,
                onComplete: async (resolve) => {
                    if (!wordle.gameEnded) {
                        resolve(await wordle.endGame(false, false, true));
                    }
                },
                countdownSongs: [
                    {
                        sound: sounds.jeopardy.volume(0.8)
                    },
                    {
                        sound: sounds.thirtyS.volume(0.5),
                        timeRemainingMS: 33000
                    },
                    {
                        sound: sounds.tenS.volume(0.6),
                        timeRemainingMS: 11000
                    }
                ]
            });

            return {
                ...minigameResults,
                rewardWinner: null,
                ...(minigameResults.score >= 0 && minigameResults.score <= 4 && {
                    rewardWinner: 2
                }),
                ...(minigameResults.score === 10 && {
                    rewardWinner: 1
                })
            };
        },
    },
    {
        visualType: 'Number Guesser',
        type: 'number-guesser',
        versusType: 1, // 1v2 - 1 = 1v1v1
        description: `
            <ul class="c-minigame__description">
                <li>All players will try to guess a number between 1 and 99 in 5 tries, each with 30-second time limit.</li>
                <li>Your ranking is determined by how close you are to the number in your best guess, and then the amount of turns used to get there, and finally, the remaining time on the clock.</li>
                <li>You may click the "Forfeit" button to leave the game early, and your score will be determined by your best guess up until that point.</li>
                <li>In the case of a tie, the rankings will be decided by random roll.</li>
                <li>
                    <span>Ranking effects are as follows:</span>
                    <ul>
                        <li>1st place: Moves forward 3 tiles + remove all skips and jails + random reward.</li>
                        <li>2nd place: Moves forward 2 tiles.</li>
                        <li>3rd place: Moves backward 2 tiles.</li>
                    </ul>
                </li>
                <li>
                    <span>The payout of this minigame, relative to how close the rank 1 player's best guess is to the number, is as follows:</span>
                    <ul>
                        <li>0 (found number) - $20</li>
                        <li>1-5 - $15</li>
                        <li>6-10 - $10</li>
                        <li>11-20 - $5</li>
                    </ul>
                </li>
            </ul>
        `,
        async run({ playerOrder, uiEngine }) {
            const targetNumber = getRandomNumber(1, 99);
            const playerGames = playerOrder.map((player) => new NumberGuesser({
                player,
                uiEngine,
                targetNumber
            }));

            let minigameResults = [];

            for (const numberGuesser of playerGames) {
                const result = await numberGuesser.run(true, true, {
                    durationMS: 30000,
                    onComplete: async (resolve) => {
                        if (!numberGuesser.gameEnded) {
                            resolve(await numberGuesser.endGame(false, false, true));
                        }
                    },
                    countdownSongs: [
                        {
                            sound: sounds.thirty2S.volume(0.5)
                        },
                        {
                            sound: sounds.ten2S.volume(0.5),
                            timeRemainingMS: 11000
                        }
                    ]
                });

                minigameResults.push(result);
            }

            return minigameResults;
        },
        sortFn(result1, result2) {
            return result1.score - result2.score;

            if (result1.score !== result2.score) {
                return result1.score - result2.score;
            }
            else if (result1.turns !== result2.turns) {
                return result1.turns - result2.turns;
            }
            else {
                return result2.timeMS - result1.timeMS;
            }
        },
        checkResultsEqual(result1, result2) {
            return result1.score === result2.score;
            return result1.score === result2.score && result1.turns === result2.turns && result1.timeMS === result2.timeMS;
        },
    },
    {
        visualType: 'Number Guesser',
        type: 'number-guesser',
        versusType: 0, // 1v2 - 1 = 1v1v1
        versusLabels: ['Number Guesser', 'Number Choosers'],
        description: `
            <ul class="c-minigame__description">
                <li>Two random players will choose a number between 1 and 99.</li>
                <li>The remaining player will try to guess the number in 5 tries, with a 30-second time limit.</li>
                <li>The number guesser's overall score for the game is determined by how close they are to the number in their best guess.</li>
                <li>
                    <span>The effects of how close the number guesser's best guess is to the number are as follows:</span>
                    <ul>
                        <li>0-5 - Number guesser moves forward 3 tiles + remove all skips and jails + random reward. Other players move backwards 3 tiles.</li>
                        <li>6-10 - Number guesser moves forward 2 tiles. Other players move backwards 2 tiles.</li>
                        <li>11-20  - Number guesser moves backward 2 tiles. Other players move forwards 2 tiles.</li>
                        <li>21+ - Number guesser moves backward 2 tiles and immediately goes to jail. Other players move forwards 3 tiles, and one of them will get a random reward and remove all skips and jails.</li>
                    </ul>
                </li>
                <li>
                    <span>The payout of this minigame, relative to how close the rank 1 player's best guess is to the number, is as follows:</span>
                    <ul>
                        <li>0 (found number) - $20</li>
                        <li>1-5 - $15</li>
                        <li>6-10 - $10</li>
                        <li>11-20 - $5</li>
                    </ul>
                </li>
            </ul>
        `,
        async run({ player, uiEngine, minigameInput }) {
            const numberGuesser = new NumberGuesser({
                player,
                uiEngine,
                spoilNumber: true,
                spoilBestGuess: true,
                targetNumber: minigameInput
            });

            const minigameResults = await numberGuesser.run(true, false, {
                durationMS: 1000000,
                onComplete: async (resolve) => {
                    if (!numberGuesser.gameEnded) {
                        resolve(await numberGuesser.endGame(false, false, true));
                    }
                },
                countdownSongs: [
                    {
                        sound: sounds.thirty2S.volume(0.5)
                    },
                    {
                        sound: sounds.ten2S.volume(0.5),
                        timeRemainingMS: 11000
                    }
                ]
            });

            return {
                ...minigameResults,
                rewardWinner: null,
                ...(minigameResults.score > 20 && {
                    rewardWinner: 2
                }),
                ...(minigameResults.score >= 0 && minigameResults.score <= 5 && {
                    rewardWinner: 1
                })
            };
        }
    },
]