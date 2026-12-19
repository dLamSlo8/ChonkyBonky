import { textPlayerNumberSelectHeader, textPlayerRollHeader, textPlayerSelectHeader, textPlayerTriggerRollHeader } from "./html-blocks.js";
import Quiz from './classes/quiz.js';
import { DEFAULT_MIN_ROLL, DEFAULT_MAX_ROLL, getRandomNumber, ROLL_CHANCE_67, randomizeArr } from "./util.js";
import Wordle from "./classes/wordle.js";
import NumberGuesser from "./classes/number-guesser.js";
import { sounds } from './audio.js';
import Tile from "./classes/tile.js";
import Game from "./classes/game.js";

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
        triggerSoundURL: '/SFX/_tile_on_landing/43-cotton-hill.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/2-umamusume-trivia.mp3',
        triggerVolume: 0.15,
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
                },
            });

            await quiz.run(true, {
                durationMS: 15000,
                onComplete: async (resolve) => {
                    if (!quiz.gameEnded) {
                        resolve(await quiz.endGame(true));
                    }
                },
            });
        }
    },
    "Breaking Bad (Trivia)": {
        description: "The cartel is here. Answer their questions or go to jail.",
        effectText: "Answer a Breaking Bad trivia question with a 15-second time limit. If you fail, go to jail. If you pass, earn $5, and move forward 3 tiles.",
        triggerSoundURL: '/SFX/_tile_on_landing/46-breaking-bad.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/43-king-of-the-hill.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/42-invincible.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/3-beyblade.mp3',
        triggerVolume: 0.15,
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
        effectText: "Your next turn’s roll is cut in half.",
        triggerSoundURL: '/SFX/_tile_on_landing/4-big-mac.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([{
                rollMultiplier: 0.5,
                tile: this
            }]);
        },
    },
    "Andrew Tate": {
        description: "The one who inspired Andy Tate. Our one true bias.",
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
        triggerSoundURL: '/SFX/_tile_on_landing/20-frieren.mp3',
        triggerVolume: 0.15,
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
        },
        minOccurrences: 1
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
        effectText: 'Mark the current tile as vomit. Whoever steps on it next are forced to stop to clean it up. Skip your next turn to recover.',
        // triggerSoundURL: '/SFX/vomit/vomit.mp3',
        triggerSoundURL: '/SFX/_tile_on_landing/8-starbucks.mp3',
        triggerVolume: 0.15,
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
        },
        minOccurrences: 1
    },
    "Derek Sleeping": {
        description: "Derek goes to sleep watching anime with Andy and David. He wakes up groggy and confused.",
        effectText: "Derek skips their next turn, and on the following turn, they can only roll between 1 and 3.",
        triggerSoundURL: '/SFX/sleep/mario-sleeping.mp3',
        triggerVolume: 0.15,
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
        effectText: "Your next dice roll becomes -3 to 3.",
        triggerSoundURL: '/SFX/ruffles/dog-whimper.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/76-invincible-think-mark.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const closestPlayer = game.getClosestPlayer(player, 8);

            if (!closestPlayer) {
                return ;
            }

            const { block } = await game.movePlayerToTile(player.name, closestPlayer.tileNum, false, 100, true);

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
        triggerSoundURL: '/SFX/_tile_on_landing/67-67.mp3',
        triggerVolume: 0.15,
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
        },
        maxOccurrences: 5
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
        triggerSoundURL: '/SFX/_tile_on_landing/9-pokemon.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/65-alarm-clock.mp3',
        triggerVolume: 0.15,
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
        effectText: "Reveal 2 tiles behind and ahead of you. Andy player chooses if you can move -2, -1, 0, 1, or 2 spaces. If he chooses anything but 0, the tile you move to will also trigger.",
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

            await uiEngine.renderCards(controlledPlayer.tileNum - 3, 5); // -3 b/c -2 tiles then -1 b/c need to start BEFORE the tile you want.

            const number = await uiEngine.renderNumberSelect({
                title: "Andy's Selection",
                subtitle: 'Number select: Future Andy',
                description: `Andy, choose ${controlledPlayer.name}'s fate.`,
                numberArr: [-2,-1,0,1,2]
            });

            if (!number) {
                return ;
            }

            const { gameEnded, block } = await game.movePlayerNumTiles(controlledPlayer.name, number, false, null, true);
            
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
        triggerSoundURL: '/SFX/_tile_on_landing/24-better-call-saul.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/39-hotdog.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/37-instagram.mp3',
        triggerVolume: 0.15,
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
                        return getRandomNumber(1, 6);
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
        },
        minOccurrences: 3
    },
    "Ching Ping Cheung": {
        description: "C.P. Cheung arrived to enforce the rule that 2 or more people is a gang.",
        effectText: "Find the closest player at most 5 tiles away from you. You and that player will move 2 tiles away from each other.",
        fullImageData: {
            smallPadding: "2rem"
        },
        triggerSoundURL: '/SFX/_tile_on_landing/5-ching-ping-cheung.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/6-hank-hill.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/7-gold-ship.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/10-winner-winner.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            game.moneyRaised += 5;
        }
    },
    "ROBLOX": {
        description: "Andy and Derek fornicate in Roblox. David is stunned.",
        effectText: "Andy and Derek move to the same tile (whoever is further ahead). David skips his turn.",
        triggerSoundURL: '/SFX/_tile_on_landing/11-roblox.mp3',
        triggerVolume: 0.15,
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
        triggerSoundURL: '/SFX/_tile_on_landing/18-catan.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            await uiEngine.renderCards(player.tileNum, 3);

            const number = await uiEngine.renderNumberSelect({
                title: `${player.name}'s Selection`,
                subtitle: textPlayerNumberSelectHeader(this),
                description: 'Choose your fate.',
                numberArr: [1,2,3]
            });

            const { gameEnded, block } = await game.movePlayerNumTiles(player.name, number);
            
            if (gameEnded) {
                return gameEnded;
            }

            const newTile = game.tiles[player.tileNum - 1];

            if (number && player.tileNum !== 1 && player.tileNum !== 67 && !block) {
                await uiEngine.renderCardAlreadyDiscovered(newTile);
            }

            // Trigger tile.
            if (number && player.tileNum !== 1 && player.tileNum !== 67 && !block) {
                const triggerGameEnded = await newTile.trigger(player, uiEngine, game);

                return triggerGameEnded;
            }
        }
    },
    "Andy House Service": {
        description: "These workers keep messing up our order.",
        effectText: "Reduce winnings by $10. Skip your next turn.",
        triggerSoundURL: '/SFX/_tile_on_landing/19-house-service.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            game.moneyRaised -= 10;

            await player.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Big E's": {
        description: "Eat a Big E’s burger and fries. Because it is vegan, you feel satisfied and invigorated.",
        effectText: "Your next turn’s roll range increases by 3.",
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    rollRange: {
                        minValue: DEFAULT_MIN_ROLL + 3,
                        numValues: DEFAULT_MAX_ROLL
                    },
                    tile: this
                }
            ])
        }
    },
    "Better Call Saul - Lalo Salamanca": {
        description: "Lalo shoots you in the head. You are stunned and confused, but live (unlike Howard lol rip bro.)",
        effectText: "Skip your next turn. The following turn, your roll moves you backwards instead of forwards.",
        triggerSoundURL: '/SFX/_tile_on_landing/24-better-call-saul.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    isSkip: true,
                    tile: this
                },
                {
                    rollMultiplier: -1,
                    tile: this
                }
            ]);
        }
    },
    "Waterman 2000": {
        description: "The beeger, better Waterman. How are you carrying something that heavy?",
        effectText: "You're weighed down by the weight and girth of the Waterman. For your next 2 turns, subtract 2 from your rolls.",
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    rollAdd: -2,
                    tile: this
                },
                {
                    rollAdd: -2,
                    tile: this
                }
            ])
        }
    },
    "Camera": {
        description: "Stand over there and let me take a picture real quick.",
        effectText: "You're busy taking pictures. You and the closest player skip your next turn.",
        trigger: async function(player, uiEngine, game) {
            const closestPlayer = game.getClosestPlayer(player);

            await Promise.all([
                closestPlayer.addPlayerState([
                    {
                        isSkip: true
                    }
                ]),
                player.addPlayerState([
                    {
                        isSkip: true
                    }
                ])
            ]);
        }
    },
    "UC Santa Barbara": {
        description: "It’s your favorite school. Time to hit the waves, and the hay, and the people.",
        effectText: "Your next roll is decreased by 2, and winnings are reduced by $10.",
        trigger: async function(player, uiEngine, game) {
            game.moneyRaised -= 10;
            await player.addPlayerState([
                {
                    rollAdd: -2,
                    tile: this
                }
            ]);
        }
    },
    "Church": {
        description: "It’s church time. Time to spend all our time and money there.",
        effectText: "Skip your next turn, and winnings are reduced by $10.",
        triggerSoundURL: '/SFX/_tile_on_landing/29-church.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            game.moneyRaised -= 10;
            await player.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Santa Anita Mall": {
        description: "It’s church time. I mean mall time. Time to spend 100000 hours here.",
        effectText: "Roll a die from 1-7. If even, skip your next turn. If odd, go back that many spaces.",
        triggeredRollEffectText: "If even, skip your next turn. If odd, go backwards the amount of spaces you rolled.",
        trigger: async function(player, uiEngine, game) {
            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerTriggerRollHeader(this),
                description: this.triggeredRollEffectText,
                rollFn: () => {
                    return getRandomNumber(1,7);
                },
                rollValues: [1,2,3,4,5,6,7]
            });

            if (rollResult % 2 === 0) {
                await player.addPlayerState([
                    {
                        isSkip: true
                    }
                ]);
            }
            else {
                await game.movePlayerNumTiles(player.name, -1 * rollResult);
            }

            await uiEngine.hidePlayerRoll();
        }
    },
    "Minecraft": {
        description: "Creeper? Awww mannn.",
        effectText: "Roll a die from 1-7. If you roll a 1, go back 6 tiles. If you roll a 2, go back 4 tiles. If any other number, you are safe.",
        triggeredRollEffectText: "If 1, go back 6 tiles. If 2, go back 4 tiles.",
        triggerSoundURL: '/SFX/_tile_on_landing/31-minecraft.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerTriggerRollHeader(this),
                description: this.triggeredRollEffectText,
                rollFn: () => {
                    return getRandomNumber(1,7);
                },
                rollValues: [1,2,3,4,5,6,7]
            });

            if (rollResult === 1) {
                await game.movePlayerNumTiles(player.name, -6);
            }
            else if (rollResult === 2) {
                await game.movePlayerNumTiles(player.name, -4);
            }
            
            await uiEngine.hidePlayerRoll();
        }
    },
    "Overwatch": {
        description: "I'm already Tracer.",
        effectText: "Move forward 3 tiles.",
        triggerSoundURL: '/SFX/_tile_on_landing/32-overwatch.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const { gameEnded } = await game.movePlayerNumTiles(player.name, 3);

            if (gameEnded) {
                return gameEnded;
            }
        }
    },
    "Slap City": {
        description: "I LOVE THIS GAMMEEEEE",
        effectText: "Choose a player. You and that player skips their next turn.",
        trigger: async function(player, uiEngine, game) {
            const playerSelect = await uiEngine.renderPlayerSelect({
                playerName: player.name,
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerSelectHeader(this),
                description: 'Choose a player to skip their turn.'
            });

            await Promise.all([
                playerSelect.addPlayerState([
                    {
                        isSkip: true
                    }
                ]),
                player.addPlayerState([
                    {
                        isSkip: true
                    }
                ])
            ]);
        }
    },
    "Discord": {
        description: "Umaumaumauma Friday this Friday?",
        effectText: "Each player, in tile order, chooses to move -1, 0, or 1 spaces (except the person who landed on this, moving only -1 or 1), triggering the tile they land on.",
        triggerSoundURL: '/SFX/_tile_on_landing/34-discord.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            let allPlayers = game.getAllPlayers();

            allPlayers.sort((player1, player2) => player1.tileNum - player2.tileNum);

            for (const currentPlayer of allPlayers) {
                const number = await uiEngine.renderNumberSelect({
                    title: `${currentPlayer.name}'s Selection`,
                    subtitle: textPlayerNumberSelectHeader(this),
                    description: 'Choose your fate.',
                    numberArr: player.name === currentPlayer.name ? [-1, 1] : [-1, 0, 1] // If the player is the person who stepped on this, can't keep triggering Discord.
                });

                const { gameEnded, block } = await game.movePlayerNumTiles(currentPlayer.name, number, false, null, true);
                
                if (gameEnded) {
                    return gameEnded;
                }

                const newTile = game.tiles[currentPlayer.tileNum - 1];

                if (currentPlayer.tileNum !== 1 && currentPlayer.tileNum !== 67 && !block) {
                    await uiEngine.renderCardAlreadyDiscovered(newTile);
                }

                // Trigger tile.
                if (currentPlayer.tileNum !== 1 && currentPlayer.tileNum !== 67 && !block) {
                    const triggerGameEnded = await newTile.trigger(currentPlayer, uiEngine, game);

                    return triggerGameEnded;
                }

                for (const player of allPlayers) {
                    player.updatePlayerStateTooltip();
                }
            }
        }
    },
    "Dongol Trumpet": {
        description: "We're gunna BUILD A WALL.",
        effectText: "All other players subtract 3 from their next roll.",
        triggerSoundURL: '/SFX/_tile_on_landing/36-dongol-trumpet.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const otherPlayers = game.getOtherPlayers();

            await Promise.all(otherPlayers.map((player) => player.addPlayerState([
                {
                    rollAdd: -3,
                    tile: this
                }
            ])));
        }
    },
    "Hot Dog (Mickey Mouse)": {
        description: "HOT DOG HOT DOG HOT DIGGITY DOG",
        effectText: "You have fun jigging to the song. Move forward 1, 3, or 5 tiles depending on a dice roll.",
        triggeredRollEffectText: "If 1 or 4, move 1. If 2 or 5, move 3. If 3 or 6, move 5.",
        triggerSoundURL: '/SFX/_tile_on_landing/39-hotdog.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerTriggerRollHeader(this),
                description: this.triggeredRollEffectText,
                rollFn: () => {
                    return getRandomNumber(1,6);
                },
                rollValues: [1,2,3,4,5,6]
            });
            let moveAmt = null;

            if (rollResult === 1 || rollResult === 4) {
                moveAmt = 1;
            }
            else if (rollResult === 2 || rollResult === 5) {
                moveAmt = 3;
            }
            else {
                moveAmt = 5;
            }

            const { gameEnded } = await game.movePlayerNumTiles(player.name, moveAmt);

            if (gameEnded) {
                return gameEnded;
            }
        }
    },
    "Gucci": {
        description: "Oh, he got that fancy bag. Oh, money's dropping out of that bag.",
        effectText: "Move forward 2 tiles. Each tile you were on, and just landed on, now have $10 bills on them. If a player passes through that tile, they pick up the money and add it to the winnings.",
        trigger: async function(player, uiEngine, game) {
            const ogTileNum = player.tileNum;
            const { gameEnded } = await game.movePlayerNumTiles(player.name, 2);

            if (gameEnded) {
                return gameEnded;
            }

            for (let tileNum = ogTileNum; tileNum < ogTileNum + 3; tileNum++) {
                const currentTile = game.tiles[tileNum - 1];
                const newStatus = new Set(currentTile.status);

                newStatus.add('money');
                currentTile.status = newStatus;
            }
        }
    },
    "Balenciaga": {
        description: "Damn, Andy, WHAT ARE THOSE? They look fancy.",
        effectText: "Move forward 3 tiles. Each tile you were on, and just landed on, now have $10 bills on them. If a player passes through that tile, they pick up the money and add it to the winnings.",
        trigger: async function(player, uiEngine, game) {
            const ogTileNum = player.tileNum;
            const { gameEnded } = await game.movePlayerNumTiles(player.name, 3);

            if (gameEnded) {
                return gameEnded;
            }

            for (let tileNum = ogTileNum; tileNum < ogTileNum + 4; tileNum++) {
                const currentTile = game.tiles[tileNum - 1];
                const newStatus = new Set(currentTile.status);

                newStatus.add('money');
                currentTile.status = newStatus;
            }
        }
    },
    "Boba": {
        description: "Dune Coffee. Apparently Vanilla Latte is a boba drink.",
        effectText: "Lose $2. Add 3 tiles to your next turn's roll.",
        trigger: async function(player, uiEngine, game) {
            game.moneyRaised -= 2;
            await player.addPlayerState([
                {
                    rollAdd: 3,
                    tile: this
                }
            ])
        }
    },
    "Coffee": {
        description: "Andy’s liquid of life or something. He drinks this religiously.",
        effectText: "Skip your next turn. Add 1 tile, and a 1.5x multiplier to the following turn's roll.",
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    isSkip: true,
                    tile: this
                },
                {
                    rollAdd: 1,
                    rollMultiplier: 1.5,
                    tile: this
                }
            ])
        }
    },
    "Sock Coffee": {
        description: `“Mmmm, tastes like sock water”`,
        effectText: "Add 2 tiles to your next turn's roll. But then you realize you lost your socks after that, so -1 to the following turn's roll.",
        trigger: async function(player, uiEngine, game) {
            await player.addPlayerState([
                {
                    rollAdd: 2,
                    tile: this
                },
                {
                    rollAdd: -1,
                    tile: this
                }
            ])
        }
    },
    "Invincible - Thragg Slap": {
        description: "Bitchslap the nearest player, like how Thragg manhandled Mark.",
        effectText: "Send the closest player to you back 6 tiles. The recoil from your slap also sends you back 2 tiles.",
        triggerSoundURL: '/SFX/_tile_on_landing/48-invincible-thragg.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const closestPlayer = game.getClosestPlayer(player);
            const playerTileMap = {
                [closestPlayer.name]: -6,
                [player.name]: -2
            };

            await game.movePlayersNumTiles(playerTileMap, 300);
        }
    },
    "Dunkey": {
        description: "Dunkeyyyy, is that you?",
        effectText: "Move forward 2 tiles, but skip your next turn.",
        triggerSoundURL: '/SFX/_tile_on_landing/50-dunkey.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const { gameEnded } = await game.movePlayerNumTiles(player.name, 2);

            if (gameEnded) {
                return gameEnded;
            }

            await player.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Invincible - Atom Eve Mom's Cream Cheese and Olive Sandwich": {
        description: "You take a bite out of the sandwich, and retreat back to the nearest restroom to take a dump.",
        effectText: "Move backward 3 tiles. Skip your next turn.",
        triggerSoundURL: '/SFX/_tile_on_landing/42-invincible.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            await game.movePlayerNumTiles(player.name, -3);
            await player.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "King of the Hill - Luanne Platter": {
        description: "Pay respects to Luanne Platter’s original VA. RIP.",
        effectText: "Skip your next turn. Drop tears on the current tile. If someone steps on it, move them backwards 1 tile and skip their next turn.",
        triggerSoundURL: '/SFX/_tile_on_landing/43-king-of-the-hill.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const currentTile = game.getPlayerTile(player.name);
            const newStatus = new Set(currentTile.status);

            newStatus.add('tears');
            currentTile.status = newStatus;

            await player.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        }
    },
    "Dio's - The World": {
        description: "Summon Dio’s stand “The World” to stop time for other players.",
        effectText: "Roll a dice between 1 and 3. Whatever you roll is how many turns every other player skips.",
        triggeredRollEffectText: "Whatever you roll is how many turns every other player skips.",
        triggerSoundURL: '/SFX/_tile_on_landing/54-dio-the-world.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const otherPlayers =  game.getOtherPlayers(player.name);
            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerTriggerRollHeader(this),
                description: this.triggeredRollEffectText,
                rollFn: () => {
                    return getRandomNumber(1, 3);
                },
                rollValues: [1,2,3]
            });

            await uiEngine.hidePlayerRoll();

            const playerState = Array(rollResult).fill({
                isSkip: true
            });

            await Promise.all(otherPlayers.map((player) => player.addPlayerState([...playerState])));
        },
        minOccurrences: 1
    },
    "David's Nestle Creamer Frieren Attack": {
        description: "David blasts all other players with his Nestle Creamer attack. CREAMPIED!!",
        effectText: "Every player that is not David moves back 3 tiles.",
        triggerSoundURL: '/SFX/_tile_on_landing/20-frieren.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const otherPlayers = game.getOtherPlayers('David');
            const playerTileMap = {};

            otherPlayers.forEach((player) => playerTileMap[player.name] = -3);

            await game.movePlayersNumTiles(playerTileMap);
        },
        minOccurrences: 1
    },
    "Pizza Hut": {
        description: "PIZZA TIME. No one out Pizza's the Hut.",
        effectText: "Move forward 3 tiles, but skip your next turn.",
        trigger: async function(player, uiEngine, game) {
            const { gameEnded } = await game.movePlayerNumTiles(player.name, 3);

            if (gameEnded) {
                return gameEnded;
            }

            await player.addPlayerState([
                {
                    isSkip: true
                }
            ]);
        },
        minOccurrences: 1
    },
    "The Amazing Digital Circus": {
        description: "“Look Mr.Le, I’m Kinger.”",
        effectText: "Roll for your next turn's direction. If 1, 2, or 3, go backwards, if 4, 5, or 6, go forwards.",
        triggeredRollEffectText: "If 1, 2, or 3, next turn's roll is backwards, if 4, 5, or 6, next turn's roll is forwards.",
        triggerSoundURL: '/SFX/_tile_on_landing/59-tadc.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerTriggerRollHeader(this),
                description: this.triggeredRollEffectText,
                rollFn: () => {
                    return getRandomNumber(1, 6);
                },
                rollValues: [1,2,3,4,5,6]
            });

            if (rollResult >= 1 && rollResult <= 3) {
                await player.addPlayerState([
                    {
                        rollMultiplier: -1,
                        tile: this
                    }
                ]);
            }

            await uiEngine.hidePlayerRoll();
        }
    },
    "Age Revealer": {
        description: "Aren’t you like 67, Andy?",
        effectText: "Andy picks a number between 1 and 10. The other players, together, pick a number in the same range. If they get the number, they move forward 2 tiles. If not, they move back 2 tiles.",
        triggerSoundURL: '/SFX/_tile_on_landing/64-age-revealer.mp3',
        triggerVolume: 0.15,
        trigger: async function(player, uiEngine, game) {
            const andyNumber = await uiEngine.renderNumberSelect({
                title: "Andy's Selection",
                subtitle: textPlayerNumberSelectHeader(this),
                description: `Andy, choose a number between 1 and 10.`,
                numberArr: [1,2,3,4,5,6,7,8,9,10]
            });

            const davidDerekNumber = await uiEngine.renderNumberSelect({
                title: "David and Derek's Selection",
                subtitle: textPlayerNumberSelectHeader(this),
                description: `David and Derek, choose a number between 1 and 10.`,
                numberArr: [1,2,3,4,5,6,7,8,9,10]
            });

            let playerTileMap = null;

            if (andyNumber === davidDerekNumber) {
                playerTileMap = {
                    'David': 2,
                    'Derek': 2
                };
            }
            else {
                playerTileMap = {
                    'David': -2,
                    'Derek': -2
                };
            }

            const { gameEnded } = await game.movePlayersNumTiles(playerTileMap);

            if (gameEnded) {
                return gameEnded;
            }
        },
    },
    "Obsession": {
            description: "Bear did nothing wrong. He was the victim!!!",
            effectText: "Choose a player. The player is now obsessed with you. They move to you (even if they're in jail or have protection), and gives up their autonomy for 2 turns (they skip their own turns, and follow you instead.) This ends if the player goes to jail (obsessed player goes with.)",
            triggerSoundURL: '/SFX/_tile_on_landing/69-obsession.mp3',
            triggerVolume: 0.15,
            trigger: async function(player, uiEngine, game) {
                if (player.specialTileEffects.obsessed || player.specialTileEffects.obsessedWith) {
                    return ;
                }
                
                const playerSelect = await uiEngine.renderPlayerSelect({
                    playerName: player.name,
                    title: textPlayerRollHeader(player.name),
                    subtitle: textPlayerSelectHeader(this),
                    description: 'Choose a player to become obsessed with you.'
                });

                if (playerSelect.playerState[0]?.isJail) { // If player is in jail, jailbreak.
                    for (const state of playerSelect.playerState) {
                        delete state.isJail;
                    }

                    await game.removePlayerFromJail(playerSelect.name);
                }

                await game.movePlayerToTile(playerSelect.name, player.tileNum, false, 300, true, true);

                player.specialTileEffects = {
                    ...player.specialTileEffects,
                    obsessed: playerSelect
                };

                playerSelect.specialTileEffects = {
                    ...playerSelect.specialTileEffects,
                    obsessedWith: {
                        player,
                        turns: 3
                    }
                }
            },
        minOccurrences: 1,
    },
    "Jojo's - Father Pucci": {
        description: "Reset the universe. For DIO!!!!",
        effectText: "Re-shuffle the entire board’s tiles. All players stay in the same position, but tile effects move.",
        trigger: async function(player, uiEngine, game) {
            const allPaths = game.gameBoardEle.querySelectorAll('.js-game-board__defs ~ path');
            const allPlayers = game.getAllPlayers();
            const playersOccupiedMap = {};

            for (const player of allPlayers) {
                playersOccupiedMap[player.tileNum] = [...(playersOccupiedMap[player.tileNum] ?? []), player.name];
            }

            let newTiles = randomizeArr(game.tiles.slice(1, 66)).map((tile, idx) => new Tile({
                ...tile,
                pathEle: allPaths[idx + 1],
                coords: Game.getTileCoords(game.gameBoardEle, game.boardPathEle, idx + 2),
                _playersOccupied: playersOccupiedMap[idx + 2] ?? [],
                num: idx + 2
            }));

            newTiles = [game.tiles[0], ...newTiles, game.tiles[66]];

            const boardDefs = uiEngine.gameRootEle.querySelector('.js-game-board__defs');
            const boardCopyDefs = uiEngine.gameRootEle.querySelector('.js-game-board-copy__defs');
            const boardImages = uiEngine.gameRootEle.querySelectorAll('image');

            boardImages.forEach((ele) => ele.remove());
            boardDefs.innerHTML = '';
            boardCopyDefs.innerHTML = '';

            game.tiles = newTiles;

            await Promise.all(game.tiles.filter((tile) => tile.isRendered).map((tile) => uiEngine.renderTileOnBoard(tile)));

            game.tiles.forEach((tile) => {
                if (tile.status.size) {
                    tile.status = new Set(tile.status);
                }
            });
        },
        minOccurrences: 1
    }
};


// export default [
//     "King of the Hill - Cotton Hill",
//     "Umamusume (Trivia)",
//     "Breaking Bad (Trivia)",
//     "King of the Hill (Trivia)",
//     "Aero Pegasus Beyblade",
//     "Invincible (Trivia)",
//     "Gucci",
//     "Obsession",
//     "Domino's",
//     "Dio's - The World",
//     "Age Revealer",
//     "The Amazing Digital Circus",
//     "Andrew Tate",
//     "King of the Hill - Luanne Platter",
//     "Pokemon UNITE",
//     "Domino's",
//     "Umamusume - Gold Ship",
//     "Starbucks Dark Roast Coffee",
//     "Andy Poetry Performance",
//     "Andy Teaching",
//     "David English",
//     "Winner Winner Chicken Dinner",
//     "ROBLOX",
//     "Obsession",
//     "Big E's",
//     "Jojo's - Father Pucci",
//     "Gucci",
//     "Better Call Saul - Lalo Salamanca",
//     "Camera",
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
//     "Alarm Clock",
//     "Ruffles (Chips)",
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

export default [];
// const testArr = Array(65).fill("King of the Hill - Cotton Hill");
// testArr[1] = "Ching Ping Cheung";
// testArr[2] = "King of the Hill - Hank Hill";

// export default testArr;