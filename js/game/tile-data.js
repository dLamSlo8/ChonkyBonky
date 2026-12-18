import { textPlayerNumberSelectHeader, textPlayerRollHeader, textPlayerTriggerRollHeader } from "./html-blocks.js";
import Quiz from './classes/quiz.js';
import { DEFAULT_MIN_ROLL, DEFAULT_MAX_ROLL, getRandomNumber, ROLL_CHANCE_67 } from "./util.js";
import Wordle from "./classes/wordle.js";
import NumberGuesser from "./classes/number-guesser.js";
import { sounds } from './audio.js';

export const tileEffectMap = {
    "King of the Hill - Cotton Hill": {
        description: "Break the shins of all other players.",
        effectImageURL: "/img/game/status-effects/BrokenShin.png",
        effectText: "For the next 2 turns, all other players have their roll range cut to 1-2.",
        fullImageData: {
            aspectRatio: "850/1212",
            padding: "2rem 2rem 6.5rem 2rem",
            smallPadding: "2rem 2rem 4rem 2rem"
        },
        trigger: async function(player, uiEngine, game) {
            await Promise.all(game.getOtherPlayers(player.name).map((player) => player.addPlayerState([{
                rollRange: {
                    exact: [1, 2],
                },
                tile: this
            }, {
                rollRange: {
                    exact: [1, 2]
                },
                tile: this
            }])));
        }
    },
    "Umamusume (Trivia)": {
        description: "Haru Urara wants to play. Answer her questions or go to jail.",
        effectText: "Answer an Umamusume trivia question with a 15-second time limit. If you fail, go to jail. If you pass, earn $5, and move forward 3 tiles.",
        fullImageData: {
            padding: "2rem",
            smallPadding: "2rem 2rem 1.3rem 2rem"
        },
        trigger: async function(player, uiEngine) {
            const quiz = Quiz.init({
                topic: 'Umamusume',
                numQuestions: 1,
                player,
                uiEngine,
                withMoney: true,
                spoilMoney: true,
                scoreTriggers: {
                    0: {
                        effectText: 'Go to jail.',
                        trigger: async (player, uiEngine, game) => {
                            await game.sendPlayerToJail(player.name);
                        }
                    },
                    1: {
                        effectText: 'Move forward 3 tiles.',
                        trigger: async (player, uiEngine, game) => {
                            await game.movePlayerNumTiles(player.name, 3);
                        }
                    }
                }
            });

            await quiz.run(true, {
                durationMS: 15000,
                onComplete: async (resolve) => {
                    if (!quiz.gameEnded) {
                        resolve(await quiz.endGame(true));
                    }
                }
            });
        }
    },
    "Breaking Bad (Trivia)": {
        description: "The cartel is here. Answer their questions or go to jail.",
        effectText: "Answer a Breaking Bad trivia question with a 15-second time limit. If you fail, go to jail. If you pass, earn $5, and move forward 3 tiles.",
        trigger: async function(player, uiEngine) {
            const quiz = Quiz.init({
                topic: 'Breaking Bad',
                numQuestions: 1,
                player,
                uiEngine,
                spoilMoney: true,
                withMoney: true,
                scoreTriggers: {
                    0: {
                        effectText: 'Go to jail.',
                        trigger: async (player, uiEngine, game) => {
                            await game.sendPlayerToJail(player.name);
                        }
                    },
                    1: {
                        effectText: 'Move forward 3 tiles.',
                        trigger: async (player, uiEngine, game) => {
                            await game.movePlayerNumTiles(player.name, 3);
                        }
                    }
                }
            });

            await quiz.run(true, {
                durationMS: 15000,
                onComplete: async (resolve) => {
                    if (!quiz.gameEnded) {
                        resolve(await quiz.endGame(true));
                    }
                }
            });
        }
    },
    "King of the Hill (Trivia)": {
        description: "Bobby has some questions for you. Answer his questions or go to jail.",
        effectText: "Answer a King of the Hill trivia question with a 15-second time limit. If you fail, go to jail. If you pass, earn $5, and move forward 3 tiles.",
        trigger: async function(player, uiEngine) {
            const quiz = Quiz.init({
                topic: 'King Of The Hill',
                numQuestions: 1,
                player,
                uiEngine,
                spoilMoney: true,
                withMoney: true,
                scoreTriggers: {
                    0: {
                        effectText: 'Go to jail.',
                        trigger: async (player, uiEngine, game) => {
                            await game.sendPlayerToJail(player.name);
                        }
                    },
                    1: {
                        effectText: 'Move forward 3 tiles.',
                        trigger: async (player, uiEngine, game) => {
                            await game.movePlayerNumTiles(player.name, 3);
                        }
                    }
                }
            });

            await quiz.run(true, {
                durationMS: 15000,
                onComplete: async (resolve) => {
                    if (!quiz.gameEnded) {
                        resolve(await quiz.endGame(true));
                    }
                }
            });
        }
    },
    "Invincible (Trivia)": {
        description: "The Viltrims have arrived. Answer their questions or go to jail.",
        effectText: "Answer an Invinsible trivia question with a 15-second time limit. If you fail, di- I mean, go to jail. If you pass, earn $5, and move forward 3 tiles.",
        fullImageData: {
            padding: '2rem 2.5rem 2.8rem 2.5rem',
            smallPadding: '2rem',
            smallFontSize: '0.9rem'
        },
        trigger: async function(player, uiEngine) {
            const quiz = Quiz.init({
                topic: 'Invincible',
                numQuestions: 1,
                player,
                uiEngine,
                spoilMoney: true,
                withMoney: true,
                scoreTriggers: {
                    0: {
                        effectText: 'Go to jail.',
                        trigger: async (player, uiEngine, game) => {
                            await game.sendPlayerToJail(player.name);
                        }
                    },
                    1: {
                        effectText: 'Move forward 3 tiles.',
                        trigger: async (player, uiEngine, game) => {
                            await game.movePlayerNumTiles(player.name, 3);
                        }
                    }
                }
            });

            await quiz.run(true, {
                durationMS: 15000,
                onComplete: async (resolve) => {
                    if (!quiz.gameEnded) {
                        resolve(await quiz.endGame(true));
                    }
                }
            });
        }
    },
    "Aero Pegasus Beyblade": {
        description: "You let it rip with Aero Pegasus, and it blows you in either direction based on your luck.",
        effectText: "Moves you either +3 tiles or -3 tiles based on another dice roll.",
        triggeredRollEffectText: 'If 0, move -3 tiles, if 1, move +3 tiles.',
        trigger: async function(player, uiEngine) {
            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerTriggerRollHeader(this),
                description: this.triggeredRollEffectText,
                rollFn: () => {
                    return getRandomNumber(0, 2);
                },
                rollValues: [0, 1]
            });

            if (rollResult) { // +3
                await uiEngine.game.movePlayerNumTiles(player.name, 3);
            }
            else { // -3
                await uiEngine.game.movePlayerNumTiles(player.name, -3);
            }

            await uiEngine.hidePlayerRoll();
        },
        // maxOccurrences: 3
    },
    "Big Mac": {
        description: "After eating a Big Mac, you feel sluggish.",
        effectText: "Your next turn’s roll is cut in half (round down if odd.)",
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([{
                rollMultiplier: 0.5,
                tile: this
            }]);
        },
    },
    "Andrew Tate": {
        description: "Gigachad.",
        effectText: "Go to jail.",
        fullImageData: {
            aspectRatio: '850/1205'
        },
        trigger: async function(player, _, game) {
            await game.sendPlayerToJail(player.name);
        }
    },
    "Frieren": {
        description: "ZOLTRAAK",
        effectText: "Choose a player and roll a die. If an even number, that player moves back 1 tile and skips their next turn. If odd, the current player skips their turn.",
        trigger: async function(player, uiEngine, game) {
            const playerSelect = await uiEngine.renderPlayerSelect({
                playerName: player.name,
                title: textPlayerRollHeader(player.name),
                subtitle: `Player select: Frieren`,
                description: 'Choose a player to negatively affect.'
            });

            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: 'Trigger roll: Frieren',
                description: `If even, ${playerSelect.name} will move back 1 tile and skip their next turn. If odd, ${player.name} will skip their next turn.`
            });

            if (rollResult % 2 === 0) { // Even
                await game.movePlayerNumTiles(playerSelect.name, -1);

                await playerSelect.addPlayerState([{
                    isSkip: true
                }]);
            }
            else {
                await player.addPlayerState([{
                    isSkip: true
                }]);
            }

            await uiEngine.hidePlayerRoll();
        }
    },
    "Heroes of the Storm - Lili": {
        description: "Lili heals all players in the game with her magical teacups, and gives a speed boost to the player that activated her.",
        effectText: "Every player moves forward 1 tile. The player that activated Lili gets 3 additional tiles added to their next roll.",
        fullImageData: {
            aspectRatio: '850/1203',
            padding: '2rem'
        },
        trigger: async function(player, _, game) {
            const playerNumTilesMap = {};

            for (const playerName of game.playerOrder) {
                playerNumTilesMap[playerName] = 1;
            }

            await game.movePlayersNumTiles(playerNumTilesMap);

            await player.addPlayerState([{
                rollAdd: 3,
                tile: this
            }]);
        }
    },
    "D.A.D.": {
        description: "Through the power of friendship, you gather all your opponents together.",
        effectText: "Pulls all players to your tile.",
        fullImageData: {
            padding: "2rem 2rem 5.5rem 2rem",
            smallPadding: "2rem 2rem 4rem 2rem"
        },
        trigger: async function(player, uiEngine, game) {
            const validPlayers = game.playerOrder.filter((playerName) => playerName !== player.name && player.tileNum !== game.players[playerName].tileNum);
            let playerTilesMap = {};

            for (const playerName of validPlayers) {
                playerTilesMap[playerName] = -1 * game.getDistanceBetweenPlayers(player, game.players[playerName], true);
            }
            await game.movePlayersNumTiles(playerTilesMap);
        }
    },
    "Number Guesser": {
        description: "Guess how old Andy is turning this year!",
        effectText: "Play a game of guess a number between 1 and 99, with a 30-second time limit and 5 tries. Guess correctly or close enough (+-5), then move forwards 1 tile (+1 tile for each turn remaining.) Otherwise, go to jail. Earn money based on how close you get.",
        trigger: async function(player, uiEngine, game) {
            const numberGuesser = new NumberGuesser({
                player,
                uiEngine,
                spoilNumber: true,
                spoilBestGuess: true,
                spoilMoney: true,
                withMoney: true,
                getScoreTriggers: (numberGuesser) => {
                    if (numberGuesser.score <= 5) {
                        return {
                            effectText: `Move forward ${numberGuesser.triesLeft + 1} tiles.`,
                            trigger: async function(player, uiEngine, game) {
                                await game.movePlayerNumTiles(player.name, numberGuesser.triesLeft + 1);
                            }
                        }
                    }
                    else {
                        return {
                            effectText: 'Go to jail.',
                            trigger: async function(player, uiEngine, game) {
                                await game.sendPlayerToJail(player.name);
                            }
                        }
                    }
                }
            });

            const results = await numberGuesser.run(true, false, {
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

            console.log(results);
        }
    },
    "Wordle": {
        description: 'Time to spin the wheel as usury chat.',
        effectText: 'Play a game of Wordle, with a 90-second time limit. If you get the word, move forwards 1 tile (+1 tile for each turn remaining after solving.) If not, go to jail. Add $2 for every point you get.',
        fullImageData: {
            padding: '2rem 2rem 2.5rem 2rem',
            smallPadding: '2rem 2rem 1rem 2rem'
        },
        trigger: async function(player, uiEngine, game) {
            const wordleGame = new Wordle({
                player,
                targetWord: game.fetchedRandomWord,
                uiEngine,
                spoilWord: true,
                spoilMoney: true,
                withMoney: true,
                getScoreTriggers: (wordle) => {
                    if (wordle.score === Wordle.WORD_LENGTH * 2) { // Found word
                        const turnsRemaining = Wordle.MAX_STORED_WORDS - (wordle.storedWords.length + 1);

                        return {
                            effectText: `Move forward ${turnsRemaining + 1} tiles.`,
                            trigger: async function(player, uiEngine, game) {
                                await game.movePlayerNumTiles(player.name, turnsRemaining + 1);
                            }
                        }
                    }
                    else {
                        return {
                            effectText: 'Go to jail.',
                            trigger: async function(player, uiEngine, game) {
                                await game.sendPlayerToJail(player.name);
                            }
                        }
                    }
                }
            });

            await wordleGame.run(true, false, {
                durationMS: 90000,
                onComplete: async (resolve) => {
                    if (!wordleGame.gameEnded) {
                        resolve(await wordleGame.endGame(false, false, true));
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
        }
    },
    "Starbucks Dark Roast Coffee": {
        description: 'You are forced to chug a venti Starbucks dark roast coffee. You vomit and collapse.',
        effectText: 'Mark the current tile as vomit. Whoever steps on it next (even if they have more tiles to move past), they are forced to stop to clean it up. Skip your next turn to recover.',
        triggerSoundURL: '/SFX/vomit/vomit.mp3',
        trigger: async function(player, uiEngine, game) {
            const currentTile = game.getPlayerTile(player.name);
            const newStatus = new Set(currentTile.status);

            newStatus.add('vomit');
            currentTile.status = newStatus;

            await player.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Derek Sleeping": {
        description: "Derek goes to sleep watching anime with Andy and David. He wakes up groggy and confused.",
        effectText: "The player with the Derek piece skips their next turn, and on the following turn, they can only roll between 1 and 3.",
        triggerSoundURL: '/SFX/sleep/mario-sleeping.mp3',
        fullImageData: {
            padding: '2rem 2rem 2.2rem 2rem',
            smallPadding: '2rem 1.2rem 1.2rem 1.8rem'
        },
        trigger: async function(player, uiEngine, game) {
            const derekPlayer = game.getPlayer('Derek');

            await derekPlayer.addPlayerState([
                {
                    isSkip: true,
                    tile: this
                },
                {
                    rollRange: {
                        minValue: 1,
                        numValues: 3
                    },
                    tile: this
                }
            ])
        }
    },
    "Ruffles": {
        description: "Time to walk Ruffles, but he seems to want to sniff something over there.",
        effectText: "Your next dice roll becomes -3 to 3 (-3, -2, -1, 0, 1, 2, 3).",
        triggerSoundURL: '/SFX/ruffles/dog-whimper.mp3',
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    rollRange: {
                        minValue: -3,
                        numValues: 7
                    },
                    tile: this
                }
            ]);
        }
    },
    "Invincible - THINK MARK": {
        description: "Omni-Man has a polite conversation with Mark after taking a train ride.",
        effectText: "Find the nearest player at most 8 tiles away from you. Fly to them, and drag them 4 tiles forwards, and skip their next turn.",
        trigger: async function(player, uiEngine, game) {
            const closestPlayer = game.getClosestPlayer(player, 8, 100);

            if (!closestPlayer) {
                return ;
            }

            const { block } = await game.movePlayerToTile(player.name, closestPlayer.tileNum);

            if (block) {
                return ;
            }

            const playerNumTilesMap = {
                [player.name]: 4,
                [closestPlayer.name]: 4
            };

            const { gameEnded } = await game.movePlayersNumTiles(playerNumTilesMap);

            if (gameEnded) {
                return gameEnded;
            }

            await closestPlayer.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Pump and Dump": {
        description: "Buy high, sell low. ChonkyBonky acknowledges doing this, but we have decided not to accept any of the consequences.",
        effectText: "All other players move back 2 tiles, and the total game money decreases by 20.",
        trigger: async function(player, uiEngine, game) {
            const otherPlayers = game.getOtherPlayers(player.name);
            const playerTileNumMap = {};

            otherPlayers.forEach((player) => playerTileNumMap[player.name] = -2);

            game.moneyRaised -= 20;
            await game.movePlayersNumTiles(playerTileNumMap);
        }
    },
    "SIX SEVEN": {
        description: "676767676767",
        effectText: "On your next turn, you can only roll 6 or 7.",
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    rollRange: {
                        exact: [6, 7]
                    },
                    tile: this
                }
            ]);
        }
    },
    "Tokyo Revenger's Climax Card": {
        description: "You've climaxed.",
        effectText: "You are protected from the next negative affect applied to you. Move forward 2 tiles.",
        fullImageData: {
            aspectRatio: '891/1245',
            padding: "2rem 2rem 5rem 2.5rem",
            smallPadding: "2rem 2rem 3rem 2.5rem"
        },
        trigger: async function(player, uiEngine, game) {
            await player.addProtection(1);
            await game.movePlayerNumTiles(player.name, 2);
        }
    },
    "Ricky/Roshan": {
        description: "See, that’s Ricky. He was around during the Ice Age.",
        effectText: "Frozen. Skip your next turn.",
        fullImageData: {
            padding: "2rem 2rem 6.5rem 2rem",
            smallPadding: "2rem 2rem 4rem 2rem"
        },
        trigger: async function(player) {
            await player.addPlayerState([
                {
                    isSkip: true
                }
            ])
        }
    },
    "Pokemon UNITE": {
        description: "Time for Andy’s nightly Pokemon UNITE gaming session and not watching Uma.",
        effectText: "Add or remove 2 tiles from your next roll, depending on a dice roll.",
        triggeredRollEffectText: "If you roll a 4, 5, or 6, add 2, otherwise, add -2 to your next roll.",
        fullImageData: {
            padding: "2rem 1.5rem 5rem 2.5rem",
            smallPadding: "2rem 1.5rem 2.5rem 2.5rem"
        },
        trigger: async function(player, uiEngine) {
            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerTriggerRollHeader(this),
                description: this.triggeredRollEffectText,
                rollFn: () => {
                    return getRandomNumber(1, 6);
                },
                rollValues: [1, 2, 3, 4, 5, 6]
            });

            if (rollResult >= 4 && rollResult <= 6) {
                await player.addPlayerState([
                    {
                        rollAdd: 2,
                        tile: this
                    }
                ]);
            }
            else {
                await player.addPlayerState([
                    {
                        rollAdd: -2,
                        tile: this
                    }
                ]);
            }

            await uiEngine.hidePlayerRoll();
        }
    },
    "Cheesecake Factory": {
        description: "It's time for CHOCOLATE BREAD right after watching a movie!!",
        effectText: "You’re hyped about seeing chocolate bread for the first time. Your next roll has a 2x multiplier. But then you realize it wasn’t chocolate bread. The following roll has a 0.5x multiplier.",
        fullImageData: {
            fontSize: "0.9rem",
            smallFontSize: "0.65rem",
            padding: "2rem 2.2rem 3rem 1.8rem",
            smallPadding: "2rem 2.2rem 1.9rem 1.5rem"
        },
        trigger: async function(player) {
            await player.addPlayerState([
                {
                    rollMultiplier: 2,
                    tile: this
                },
                {
                    rollMultiplier: 0.5,
                    tile: this
                }
            ])
        }
    },
    "Olive Garden": {
        description: "You’re carbed out on breadsticks, buddy. Looks like you're in a STICKy situation.",
        effectText: "Your next 2 rolls are cut in half.",
        fullImageData: {
            padding: "2rem 2rem 6.5rem 2rem",
        },
        trigger: async function(player) {
            await player.addPlayerState([
                {
                    rollMultiplier: 0.5,
                    tile: this
                },
                {
                    rollMultiplier: 0.5,
                    tile: this
                }
            ])
        }
    },
    "Ruffles (Chips)": {
        description: "It’s Ruffles, but dressed up as a chip bag.",
        effectText: "Ruffles is more chaotic. Your next die becomes -5, -3, -1, 0, 1, 3, 5.",
        fullImageData: {
            padding: "2rem 2rem 6rem 3rem",
            smallPadding: "2rem 2rem 3rem 2.2rem"
        },
        trigger: async function(player) {
            await player.addPlayerState([
                {
                    rollRange: {
                        exact: [-5, -3, -1, 0, 1, 3, 5]
                    },
                    tile: this
                }
            ])
        }
    },
    "Clannad - Basketball": {
        description: "I cant..play basketball..anymore...but luckily I have an alien partner who will never die !!!",
        effectText: "For the next 3 turns, your rolls have a 67% accuracy rate. You will roll for accuracy before your actual roll.",
        triggeredRollEffectText: "If you roll a 0, skip your turn.",
        fullImageData: {
            padding: "2rem 2rem 2.7rem 3rem",
            smallPadding: "2rem 2rem 2.45rem 2.5rem",
            smallFontSize: "0.7rem"
        },
        trigger: async function(player, uiEngine, game) {
            const newPlayerState = {
                preRoll: {
                        fn: async (player, uiEngine, game) => {
                            const rollResult = await uiEngine.renderRoll({
                                title: textPlayerRollHeader(player.name),
                                subtitle: textPlayerTriggerRollHeader(this),
                                description: this.triggeredRollEffectText,
                                rollFn: () => {
                                    return getRandomNumber(0, 1, true) <= 0.67 ? 1 : 0;
                                },
                                rollValues: [0, 1]
                            });

                            return !rollResult ? { endRoll: true } : {};
                        },
                        tile: this
                    },
                tile: this,
                tileEffect: 'negative'
            };

            await player.addPlayerState([
                { ...newPlayerState }, { ...newPlayerState }, { ...newPlayerState }
            ])
        }
    },
    "Alarm Clock": {
        description: "Gotta get ready for bed to get up early tomorrow",
        effectText: "Skip this turn, next turn roll twice.",
        triggeredRollEffectText: "Extra roll for being a good boy and not snoozing your alarm!",
        fullImageData: {
            padding: "2rem 2rem 6rem 2rem",
            smallPadding: "2rem 2rem 3rem 2rem"
        },
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    isSkip: true,
                    tile: this
                },
                {
                    postRoll: {
                        fn: async (player, uiEngine, game, rollResult) => {
                            const newRollResult = await uiEngine.renderRoll({
                                title: textPlayerRollHeader(player.name),
                                subtitle: textPlayerTriggerRollHeader(this),
                                description: this.triggeredRollEffectText,
                                rollResultModifiers: {
                                    add: rollResult
                                }
                            });

                            return { newRollResult };
                        },
                        tile: this
                    },
                    tile: this,
                    tileEffect: 'positive'
                }
            ])
        }
    },
    "Bed": {
        description: "Andy can finally go to bed.",
        effectText: "Andy skips his next turn.",
        trigger: async function(player, uiEngine, game) {
            const andyPlayer = game.players['Andy'];

            await andyPlayer.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Future Andy": {
        description: "It’s Andy, but from the future (he’s even more old)",
        effectText: "Reveal 2 tiles ahead of you. Andy player chooses if you can move -2, -1, 0, 1, or 2 spaces. If he chooses anything but 0, the tile you move to will also trigger.",
        trigger: async function(player, uiEngine, game) {
            let controlledPlayer = player;

            if (player.name === 'Andy') {
                controlledPlayer = await uiEngine.renderPlayerSelect({
                    playerName: player.name,
                    title: textPlayerRollHeader(player.name),
                    subtitle: 'Player select: Future Andy',
                    description: 'Select a player to control.'
                });
            }

            await uiEngine.renderCards(controlledPlayer.tileNum - 3, 5, [controlledPlayer.tileNum]); // -3 b/c -2 tiles then -1 b/c need to start BEFORE the tile you want.


            const number = await uiEngine.renderNumberSelect({
                title: "Andy's Selection",
                subtitle: 'Number select: Future Andy',
                description: `Andy, choose ${controlledPlayer.name}'s fate.`,
                numberArr: [-2,-1,0,1,2]
            });

            const { gameEnded, block } = await game.movePlayerNumTiles(controlledPlayer.name, number);
            
            if (gameEnded) {
                return gameEnded;
            }

            const newTile = game.tiles[controlledPlayer.tileNum - 1];

            if (number && controlledPlayer.tileNum !== 1 && controlledPlayer.tileNum !== 67 && !block) {
                await uiEngine.renderCardAlreadyDiscovered(newTile);
            }

            // Trigger tile.
            if (number && controlledPlayer.tileNum !== 1 && controlledPlayer.tileNum !== 67 && !block) {
                const triggerGameEnded = await newTile.trigger(controlledPlayer, uiEngine, game);

                return triggerGameEnded;
            }
        }
    },
    "Better Call Saul - Kim Sexler": {
        description: "A photo of Kim Sexler’s feet appears in front of you, re-igniting the running spirit in you.",
        effectText: "Move forward 2 tiles. Your next turn’s roll range increases by 2.",
        trigger: async function(player, uiEngine, game) {
            const { gameEnded } = await game.movePlayerNumTiles(player.name, 2);

            if (gameEnded) {
                return gameEnded;
            }

            await player.addPlayerState([
                {
                    rollRange: {
                        minValue: DEFAULT_MIN_ROLL + 2,
                        numValues: DEFAULT_MAX_ROLL,
                    },
                    tile: this
                }
            ])
        }
    },
    "Hot Dog": {
        description: "\"Yea, see. All my reels are of hot dogs\"",
        effectText: "You become a hot dog. You can only roll odd numbers for the next 3 turns.",
        fullImageData: {
            padding: "2rem 2rem 6rem 2.5rem",
            smallPadding: "2rem 2rem 3rem 2rem"
        },
        trigger: async function(player, uiEngine, game) {
            const newState = {
                rollFn: {
                    fn() {
                        const rollRange = [1,3,5,7];
                        const randomNum = getRandomNumber(0, 1, true);
                        
                        if (randomNum < ROLL_CHANCE_67) return 67;
                        
                        return rollRange[Math.floor(randomNum * rollRange.length)];
                    }
                },
                rollRange: {
                    exact: [1,3,5,7,67]
                },
                tileEffect: 'positive',
                tile: this
            };

            await player.addPlayerState([
                {...newState}, {...newState}, {...newState}
            ]);

            const newDecorationSet = new Set(player.decorations);

            newDecorationSet.add('hotdog');

            player.decorations = newDecorationSet;
        }
    },
    "Instagram Reels": {
        description: "You're distracted scrolling reels. It's suddenly 3AM.",
        effectText: "Skip your next 2 turns.",
        fullImageData: {
            padding: "2rem 2rem 6rem 2.5rem",
            smallPadding: "2rem 2rem 4rem 2.5rem"
        },
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    isSkip: true
                },
                {
                    isSkip: true
                }
            ])
        }
    },
    "Domino's": {
        description: "WE can out Pizza the Hut.",
        effectText: "Roll a die to turn a player into a Pizza Hut employee. This player moves back 2 tiles. Every time they revisit a Domino's tile, they move back 1 additional tile, infinitely stacking.",
        triggeredRollEffectText: "Who becomes a Pizza Hut employee: David = 1 or 4, Andy = 2 or 5, Derek = 3 or 6.",
        fullImageData: {
            padding: "2rem 2rem 2.5rem 2rem",
            smallPadding: "2rem 2rem 1.8rem 2rem",
            smallFontSize: "0.71rem"
        },
        trigger: async function(player, uiEngine, game) {
            const nonPizzaHutEmployees = game.getAllPlayers().filter(({ specialTileEffects }) => !specialTileEffects['pizzahut']);
            let rolledPlayer = null;

            if (nonPizzaHutEmployees.length) {
                const rollResult = await uiEngine.renderRoll({
                    title: textPlayerRollHeader(player.name),
                    subtitle: textPlayerTriggerRollHeader(this),
                    description: this.triggeredRollEffectText,
                    rollFn: () => {
                        return 3//getRandomNumber(1, 6);
                    },
                    rollValues: [1,2,3,4,5,6]
                });

                await uiEngine.hidePlayerRoll();

                let playerName = '';

                if (rollResult === 1 || rollResult === 4) {
                    playerName = 'David';
                }
                else if (rollResult === 2 || rollResult === 5) {
                    playerName = 'Andy';
                }
                else {
                    playerName = 'Derek';
                }

                rolledPlayer = game.players[playerName];
                const newDecorationSet = new Set(rolledPlayer.decorations);

                newDecorationSet.add('pizzahut');

                rolledPlayer.decorations = newDecorationSet;
            }
            
            if (player.specialTileEffects['pizzahut']) { // Check if you have pizzahut.
                player.specialTileEffects = {
                    ...player.specialTileEffects,
                    pizzahut: player.specialTileEffects.pizzahut + 1
                };

                await game.movePlayerNumTiles(player.name, -1 * player.specialTileEffects['pizzahut']);
            }

            if (rolledPlayer && !rolledPlayer.specialTileEffects['pizzahut']) {
                rolledPlayer.specialTileEffects = {
                    ...rolledPlayer.specialTileEffects,
                    pizzahut: 2
                };

                await game.movePlayerNumTiles(rolledPlayer.name, -1 * rolledPlayer.specialTileEffects['pizzahut']);
            }
        }
    },
    "Ching Ping Cheung": {
        description: "C.P. Cheung arrived to enforce the rule that 2 or more people is a gang.",
        effectText: "Find the closest player at most 5 tiles away from you. You and that player will move 2 tiles away from each other.",
        fullImageData: {
            smallPadding: "2rem"
        },
        trigger: async function(player, uiEngine, game) {
            const closestPlayer = game.getClosestPlayer(player, 5);
            console.log(closestPlayer);
            let playerNumTileMap = {};

            if (!closestPlayer) {
                return ;
            }

            if (player.tileNum <= closestPlayer.tileNum) {
                playerNumTileMap = {
                    [player.name]: -2,
                    [closestPlayer.name]: 2
                };
            }
            else {
                playerNumTileMap = {
                    [player.name]: 2,
                    [closestPlayer.name]: -2
                };
            }

            console.log(playerNumTileMap);

            const { gameEnded } = await game.movePlayersNumTiles(playerNumTileMap);

            if (gameEnded) {
                return gameEnded;
            }
        },
    },
    "King of the Hill - Hank Hill": {
        description: "Hank Hill uses propane to give you a momentum boost.",
        effectText: "Move forward 2 tiles. Add 2 to your next roll.",
        trigger: async function(player, uiEngine, game) {
            const { gameEnded } = await game.movePlayerNumTiles(player.name, 2);

            if (gameEnded) {
                return gameEnded;
            }

            await player.addPlayerState([
                {
                    rollAdd: 2,
                    tile: this
                }
            ]);
        }
    },
    "Umamusume - Gold Ship": {
        description: "Like Gold Ship, go immediately into retirement after having run no races in the show.",
        effectText: "Skip your next turn.",
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Andy Poetry Performance": {
        description: `It’s Andy's performance day. Chat, give him some snaps and some "mmm"s.`,
        effectText: "Any player that is not Andy, skip their next turn.",
        trigger: async function(player, uiEngine, game) {
            const nonAndyPlayers = game.getAllPlayers().filter((player) => player.name !== 'Andy');

            await Promise.all(nonAndyPlayers.map((player) => player.addPlayerState([
                {
                    isSkip: true
                }
            ])));
        }
    },
    "Andy Teaching": {
        description: "Time for another day of school teaching the kids who don’t seem to be paying attention.",
        effectText: "Andy moves forward 2 tiles. All other players move back 1 tile and subtract 1 from their next turn's roll.",
        trigger: async function(player, uiEngine, game) {
            const nonAndyPlayers = game.getAllPlayers().filter((player) => player.name !== 'Andy');

            const playerTileMap = {
                'Andy': 2,
                'David': -1,
                'Derek': -1
            };

            const { gameEnded } = await game.movePlayersNumTiles(playerTileMap);

            if (gameEnded) {
                return gameEnded;
            }

            await Promise.all(nonAndyPlayers.map((player) => player.addPlayerState([
                {
                    rollAdd: -1,
                    tile: this
                }
            ])))
        }
    },
    "David English": {
        description: "David makes up words to confuse and stunlock nearby enemies.",
        effectText: "David moves forward 2 tiles. Everyone who is not David skips their next turn.",
        trigger: async function(player, uiEngine, game) {
            const nonDavidPlayers = game.getAllPlayers().filter((player) => player.name !== 'David');
            const { gameEnded } = await game.movePlayerNumTiles('David', 2);

            if (gameEnded) {
                return gameEnded;
            }

            await Promise.all(nonDavidPlayers.map((player) => player.addPlayerState([
                {
                    isSkip: true
                }
            ])));
        }
    },
    "Winner Winner Chicken Dinner": {
        description: "LETS GO GAMBLING. You found a scratched lottery ticket on floor and won $5.",
        effectText: "Add $5 to winnings.",
        trigger: async function(player, uiEngine, game) {
            game.moneyRaised += 5;
        }
    },
    "ROBLOX": {
        description: "Andy and Derek fornicate in Roblox. David is stunned.",
        effectText: "Andy and Derek move to the same tile (whoever is further ahead). David skips his turn.",
        trigger: async function(player, uiEngine, game) {
            const andy = game.players['Andy'];
            const derek = game.players['Derek'];
            const distance = game.getDistanceBetweenPlayers(andy, derek);
            const playerToMove = derek.tileNum < andy.tileNum ? derek : (andy.tileNum < derek.tileNum ? andy : null);

            if (playerToMove) {
                await game.movePlayerNumTiles(playerToMove.name, distance);
            }

            await game.players['David'].addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Catan (Andy Cheating)": {
        description: "He’s a hackerrrrrr.",
        effectText: "Reveal the next 3 tiles. Choose to move forward 1 - 3 tiles.",
        trigger: async function(player, uiEngine, game) {
            await uiEngine.renderCards(player.tileNum, 3);

            const number = await uiEngine.renderNumberSelect({
                title: `${player.name}'s Selection`,
                subtitle: textPlayerNumberSelectHeader(this),
                description: 'Choose your fate.',
                numberArr: [1,2,3]
            });

            const { gameEnded, block } = await game.movePlayerNumTiles(controlledPlayer.name, number);
            
            if (gameEnded) {
                return gameEnded;
            }

            const newTile = game.tiles[controlledPlayer.tileNum - 1];

            if (number && controlledPlayer.tileNum !== 1 && controlledPlayer.tileNum !== 67 && !block) {
                await uiEngine.renderCardAlreadyDiscovered(newTile);
            }

            // Trigger tile.
            if (number && controlledPlayer.tileNum !== 1 && controlledPlayer.tileNum !== 67 && !block) {
                const triggerGameEnded = await newTile.trigger(controlledPlayer, uiEngine, game);

                return triggerGameEnded;
            }
        }
    }

    
};

// export default [
//     "Ricky/Roshan",
//     "Pokemon UNITE",
//     "Cheesecake Factory",
//     "D.A.D.",
//     "Future Andy",
//     "Domino's",
//     "Tokyo Revenger's Climax Card",
//     "Instagram Reels",
//     "Hot Dog",
//     "Clannad - Basketball",
//     "Pokemon UNITE",
//     "Bed",
//     "Olive Garden",
//     "Domino's",
//     "Better Call Saul - Kim Sexler",
//     "Alarm Clock",
//     "Ruffles (Chips)",
//     "Starbucks Dark Roast Coffee",
//     "King of the Hill - Cotton Hill",
//     "Tokyo Revenger's Climax Card",
//     "Clannad - Basketball",
//     "D.A.D.",
//     "Derek Sleeping",
//     "Number Guesser",
//     "Alarm Clock",
//     "Wordle",
//     "SIX SEVEN",
//     "King of the Hill - Cotton Hill",
//     "Heroes of the Storm - Lili",
//     "Umamusume (Trivia)",
//     "Pump and Dump",
//     "D.A.D.",
//     "Breaking Bad (Trivia)",
//     "King of the Hill (Trivia)",
//     "Invincible (Trivia)",
//     "Invincible - THINK MARK",
//     "Andrew Tate",
//     "Frieren",
//     "Big Mac",
//     "Aero Pegasus Beyblade",
//     "D.A.D.",
// ]

const testArr = Array(65).fill("King of the Hill - Cotton Hill");
testArr[1] = "Ching Ping Cheung";
testArr[2] = "King of the Hill - Hank Hill";

export default testArr;