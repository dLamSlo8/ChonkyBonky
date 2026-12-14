import { textPlayerRollHeader, textPlayerTriggerRollHeader } from "./html-blocks.js";
import Quiz from './classes/quiz.js';
import { getRandomNumber } from "./util.js";
import Wordle from "./classes/wordle.js";

export const tileEffectMap = {
    "King of the Hill - Cotton Hill": {
        description: "Break the shins of all other players.",
        effectImageURL: "/img/game/status-effects/BrokenShin.png",
        effectText: "For the next 2 turns, all other players have their roll range cut to 1-2.",
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 8000,
                resolveMS: 4000
            }
        },
        fullImageData: {
            aspectRatio: '850/1212'
        },
        trigger: async function(player, uiEngine, game) {
            await Promise.all(game.getOtherPlayers(player.name).map((player) => player.addPlayerState([{
                rollRange: {
                    exact: [1, 2]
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
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 8000,
                resolveMS: 4000
            }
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
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 8000,
                resolveMS: 4000
            }
        },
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
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 8000,
                resolveMS: 4000
            }
        },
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
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 8000,
                resolveMS: 4000
            },
        },
        fullImageData: {
            padding: '2rem 2.5rem 3rem 2.5rem',
            smallPadding: '2rem'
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
        description: "Aero Pegasus lets it rip, blowing you in any direction based on your luck.",
        effectText: "Moves you either +3 tiles or -3 tiles based on another dice roll.",
        triggeredRollEffectText: 'If 0, move -3 tiles, if 1, move +3 tiles.',
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 7000,
                resolveMS: 3250
            }
        },
        trigger: async function(player, uiEngine) {
            const rollResult = await uiEngine.renderRoll({
                title: textPlayerRollHeader(player.name),
                subtitle: textPlayerTriggerRollHeader(this),
                description: this.triggeredRollEffectText,
                rollFn: () => {
                    return getRandomNumber(0, 1);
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
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 5000,
                resolveMS: 1500
            }
        },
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
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 3500,
                resolveMS: 2000
            }
        },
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
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 6000,
                resolveMS: 3000
            }
        },
        fullImageData: {
            padding: '2rem 2rem 5.5rem 2rem'
        },
        trigger: async function(player, uiEngine, game) {
            const validPlayers = game.playerOrder.filter((playerName) => playerName !== player.name && player.tileNum !== game.players[playerName].tileNum);
            let playerTilesMap = {};

            for (const playerName of validPlayers) {
                playerTilesMap[playerName] = {
                    tileNum: player.tileNum,
                    direction: game.players[playerName].tileNum > player.tileNum ? -1 : 1
                };
            }
            await game.movePlayersToTiles(playerTilesMap);
        }
    },
    "Wordle": {
        description: 'Wordle',
        effectText: 'Play a game of Wordle, with a 90-second time limit. If you get the word, move forwards 3 tiles. If not, go to jail. Add $2 for every point you get.',
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 6000,
                resolveMS: 3000
            }
        },
        fullImageData: {
            padding: '2rem 2rem 4rem 2rem',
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
                getScoreTriggers: (score) => {
                    if (score === Wordle.WORD_LENGTH * 2) { // Found word
                        return {
                            effectText: 'Move forward 3 tiles.',
                            trigger: async function(player, uiEngine, game) {
                                await game.movePlayerNumTiles(player.name, 3);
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
                        resolve(await wordleGame.endGame(false));
                    }
                }
            });
        }
    },
    "Starbucks Dark Roast Coffee": {
        description: 'You are forced to chug a venti Starbucks dark roast coffee. You vomit and collapse.',
        effectText: 'Mark the current tile as vomit. Whoever steps on it next (even if they have more tiles to move past), they are forced to stop to clean it up. Skip your next turn to recover.',
        animationSpeed: {
            cardAlreadyDiscovered: {
                disappearMS: 7000,
                resolveMS: 2500
            }
        },
        triggerSoundURL: '/SFX/vomit/vomit.mp3',
        trigger: async function(player, uiEngine, game) {
            const currentTile = game.getPlayerTile(player.name);
            const newStatus = new Set(currentTile.status);

            newStatus.add('vomit');
            currentTile.status = newStatus;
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
    }
};

export default [
    "Derek Sleeping",
    "Wordle",
    "King of the Hill - Cotton Hill",
    "Heroes of the Storm - Lili",
    "Starbucks Dark Roast Coffee",
    "Umamusume (Trivia)",
    "D.A.D.",
    "Breaking Bad (Trivia)",
    "King of the Hill (Trivia)",
    "Invincible (Trivia)",
    "Andrew Tate",
    "Frieren",
    "Big Mac",
    "Aero Pegasus Beyblade",
    "D.A.D.",
]