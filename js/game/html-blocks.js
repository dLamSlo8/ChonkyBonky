import Stopwatch from "./classes/stopwatch.js";
import Wordle from "./classes/wordle.js";
import { PLAYER_NAMES } from "./util.js";

export const htmlInitialRollBase = () => `
    <div class="c-initial-roll bg-white">
        <header class="c-initial-roll__header">
            <h2 class="text-white text-2xl">Roll for player order</h2>
        </header>
        <div class="flex justify-center items-center space-x-2 text-black c-initial-roll__player js-player-slot">
        </div>
        <div class="flex justify-center mt-8">
            <button class="c-btn c-roll-button js-roll-button" data-variant="active">Roll</button>
            <div class="c-number-animator js-number-animator" data-hidden><span class="c-number-animator__number js-number-animator__number"></span></div>
        </div>
        <div class="p-4">
            <h3 class="text-black">Player Order</h3>
            <ul class="c-player-order-list js-player-order-list"></ul>
        </div>
    </div>
`;

export const htmlInitialRollPlayer = (playerName) => `
    <img class="c-player-img" src="/img/game/${playerName.toLowerCase()}-piece.png" alt="">
    <span class="text-black text-xl">${playerName}'s turn</span>
`;

export const htmlInitialRollPlayerOrderItem = ({ playerName, rollResult }) => `
    <li class="flex items-center space-x-2 text-black">
        <img class="c-player-img" src="/img/game/${playerName.toLowerCase()}-piece.png" alt="">
        <div class="flex flex-col space-y-1">
            <span class="text-black text-lg">${playerName}</span>
            <span class="text-black">${rollResult}</span>
        </div>
    </li>
`;

export const htmlPlayerOrderItem = (playerName) => `
    <li class="c-player-order-item js-player-order-item" data-name="${playerName}">
        <img class="c-player-img" src="/img/game/${playerName.toLowerCase()}-piece.png" alt="">
        <span class="text-black text-lg">${playerName}</span>
    </li>
`;

export const htmlTileClipPath = (tileNum, pathD) => `
    <clipPath id="tile-${tileNum}">
        <path d="${pathD}" />
    </clipPath>
`;

export const htmlTileImg = (imageURL, tileNum, {
    x, y, width, height
}) => `
    <image
        href="${imageURL}"
        x="${x}"
        y="${y}"
        width="${width}"
        height="${height}"
        preserveAspectRatio="xMidYMid slice"
        clip-path="url(#tile-${tileNum})"
    />
`;

export const htmlCard = (tile, withSmallPadding, withSmallFontSize) => `
    <div 
    class="c-card js-card" 
    style="--card-bg: url('${tile.fullImageURL}');">
    </div>
`;

export const htmlOldCard = (tile, withSmallPadding, withSmallFontSize) => `
    <div 
    class="c-card js-card" 
    style="--card-bg: url('${tile.fullImageURL}'); 
        ${tile.fullImageData?.aspectRatio ? `--aspect-ratio: ${tile.fullImageData.aspectRatio};` : ''}
        ${withSmallPadding && tile.fullImageData ? 
            ((tile.fullImageData.smallPadding ?? tile.fullImageData.padding) ? `--padding: ${tile.fullImageData.smallPadding ?? tile.fullImageData.padding};` : '')
            : (tile.fullImageData?.padding ? `--padding: ${tile.fullImageData.padding};` : '')}
        ${withSmallFontSize && tile.fullImageData ? 
            ((tile.fullImageData.smallFontSize ?? tile.fullImageData.fontSize) ? `--font-size: ${tile.fullImageData.smallFontSize ?? tile.fullImageData.fontSize};` : '')
            : (tile.fullImageData?.fontSize ? `--font-size: ${tile.fullImageData.fontSize};` : '')}">
        <div class="c-card__text">
            <h2>${tile.name}</h2>
            <p>${tile.description}</p>
            <p><strong>Effect: </strong>${tile.effectText}</p>
        </div>
    </div>
`;

export const htmlCustomPlayerRollHeader = (playerName, tile) => `
    <div class="flex flex-col space-y-2">
        <span>${playerName}'s turn</span>
        <span class="text-sm">Trigger roll: ${tile.name}</span>
    </div>
`;

export const htmlModalCardDiscovered = (tile) => `
    <div class="c-card-discovered">
        ${htmlCard(tile)}
        <button class="c-btn js-card-discovered__close" data-variant="active" data-enter-target>Continue</button>
    </div>
`;

export const htmlModalCards = (tileArr, discoveredArr) => `
    <div class="c-cards-modal js-cards-modal">
        <div class="flex justify-center items-center gap-5">
            ${tileArr.map((tile, idx) => `
                <div class="c-card-discovered js-card-discovered" data-idx="${idx}">
                    <span class="c-card-discovered__tag">${discoveredArr[idx] ? 'Card Already Discovered!' : 'Card Discovered!'}</span>
                    ${htmlCard(tile)}
                </div>
            `).join('')}
        </div>
        <div class="flex items-center gap-3">
            <button class="c-btn flex items-center gap-1 js-card-discovered__prev" data-variant="active" data-disabled>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                <span>Prev Card</span>
            </button>
            <button class="c-btn flex items-center gap-1 js-card-discovered__next" data-variant="active">
                <span>Next Card</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-right"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
        </div>
        <button class="c-btn js-card-discovered__close" data-variant="active" data-enter-target>Continue</button>
    </div>
`;

export const htmlModal = ({
    title,
    htmlContent
}) => `
    <div class="c-modal js-modal">
        <header class="c-modal__header">
            <h2>${title}</h2>
        </header>
        <div class="c-visible js-modal__content-wrapper">
            ${htmlContent}
        </div>
    </div>
`;

export const htmlMinigameRollContent = (minigameItems, wordleError) => `
    ${wordleError ? htmlWordError(wordleError) : ''}
    <ul class="c-minigame__roll-container">${
        minigameItems.map((minigame, idx) => `
            <li class="c-minigame__roll-option js-minigame__roll-option" data-idx="${idx}">${minigame.visualType} - ${minigame.versusType === 1 ? '1v1v1' : '1v2'}</li>
        `).join('')
    }</ul>
`;

export const htmlMinigameRollRewardsContent = (rewardItems) => `
    <ul class="c-minigame__roll-container">${
        rewardItems.map((reward, idx) => `
            <li class="c-minigame__roll-option js-minigame__roll-option" data-idx="${idx}">${reward.text}</li>
        `).join('')
    }</ul>
`;

export const htmlModalContent = (htmlContent) => `
    <div class="c-modal__content-section">
        <div class="c-modal__content-container">
            ${htmlContent}
        </div>
    </div>
`;

export const htmlModalContentWithHeader = (header, htmlContent) => `
    <div class="c-modal__content-section">
        <h3 class="c-modal__content-header js-modal__content-header">${header}</h3>
        <div class="c-modal__content-container">
            ${htmlContent}
        </div>
    </div>
`;

export const htmlMinigameQuizRollContent = (quizTopics) => `
    <ul class="c-minigame__quiz-roll-container">${
        quizTopics.map((topic, idx) => `
            <li class="c-minigame__roll-option js-minigame__roll-option" data-idx="${idx}">${topic}</li>
        `).join('')
    }</ul>
`;

export const htmlMinigameDescription1v1v1WithPlayerOrder = (htmlDescription, visualType, players) => `
    ${htmlDescription}
    <div class="flex flex-col items-center gap-2">
        <h4 class="text-black">${visualType} Order</h4>
        <ul class="flex items-center gap-3">
            ${players.map((player) => `
                <li><img class="c-player-img" src="${player.imageURL}" /></li>
            `).join('')}
        </ul>
    </div>
`;

export const htmlMinigameDescription1v1v1Content = ({
    minigameData,
    quizTopic,
    htmlContent,
    buttonText
}) => `
    <div class="c-minigame__description-status">
        <span class="c-pill">Type: ${minigameData.visualType}</span>
        ${quizTopic ? `<span class="c-pill">Quiz Topic: ${quizTopic}</span>` : ''}
        <span class="c-pill">Versus: ${minigameData.versusType === 1 ? '1v1v1' : '2v1'}</span>
    </div>
    ${htmlContent ?? minigameData.description}
    <button class="c-btn js-minigame__start" data-variant="active">${buttonText ?? 'Start Game'}</button>
`;

export const htmlMinigameDescription1v2Content = ({
    minigameData,
    quizTopic,
    htmlContent,
    buttonText,
    oneP,
    twoP
}) => `
    <div class="flex flex-col items-center gap-3">
        <div class="flex items-center gap-3">
            <span class="c-pill">Type: ${minigameData.visualType}</span>
            ${quizTopic ? `<span class="c-pill">Quiz Topic: ${quizTopic}</span>` : ''}
            <span class="c-pill">Versus: ${minigameData.versusType === 1 ? '1v1v1' : '2v1'}</span>
        </div>
        <div class="flex items-center gap-3">
            <div class="flex flex-col items-center gap-3">
                <span class="c-pill">${minigameData.versusLabels[0]}</span>
                <img class="c-player-img" src="/img/game/${oneP.name.toLowerCase()}-piece.png" alt="" />
            </div>
            <div class="flex flex-col items-center gap-3">
                <span class="c-pill">${minigameData.versusLabels[1]}</span>
                <div class="flex items-center gap-3">
                    <img class="c-player-img" src="/img/game/${twoP[0].name.toLowerCase()}-piece.png" alt="" />
                    <img class="c-player-img" src="/img/game/${twoP[1].name.toLowerCase()}-piece.png" alt="" />
                </div>
            </div>
        </div>
    </div>
    ${htmlContent ?? minigameData.description}
    <button class="c-btn js-minigame__start" data-variant="active">${buttonText ?? 'Start Game'}</button>
`;

export const htmlMinigameChooseQuizQuestionsContent = (questionArr) => `
    <div class="c-minigame__question-bank-container">
        <ul class="c-minigame__question-bank">
            ${
                questionArr.map((question, idx) => `
                    <li>
                        <button class="c-minigame__question js-minigame__question" data-idx="${idx}">
                            ${question.imageURL ? `<img src="${question.imageURL}" />` : ''}
                            <span>${question.question}</span>
                        </button>
                    </li>
                `).join('')
            }
        </ul>
    </div>
    <button class="c-btn js-btn__continue" data-variant="active" data-disabled>Start Quiz</button>
`;

export const htmlMinigame1v1v1ResultsContent = (minigameResults, buttonText, withEffectText, minigameType, money) => `
    <ul class="c-minigame__results-list">
        ${minigameResults.map(({ player, turns, score, timeMS, effectText, rank }) => `
            <li class="c-minigame__results-item">
                <span class="c-minigame__results-item-rank">${rank}.</span>
                <div class="flex flex-col space-y-2">
                    <div class="flex items-center space-x-2">
                        <img class="c-player-img" src="/img/game/${player.name.toLowerCase()}-piece.png" alt="" />
                        <div class="c-minigame__results-item-content">
                            ${minigameType !== 'number-guesser' ? `<span><strong class="text-black">Score:</strong> ${score}</span>` : `<span><strong class="text-black">How Close:</strong> ${score}</span>`}
                            ${minigameType === 'wordle' || minigameType === 'number-guesser' ? `<span><strong class="text-black">Turns:</strong> ${turns}</span>` : ''}
                            <span><strong class="text-black">Time Remaining:</strong> ${Stopwatch.format(timeMS, true)}</span>
                        </div>
                    </div>
                    ${withEffectText && effectText ? `<span class="text-accent"><strong class="text-accent">Effect:</strong> ${effectText}</span>` : ''}
                </div>
            </li>
        `).join('')}
    </ul>
    <div class="flex flex-col items-center gap-3">
        <div class="text-accent"><strong class="text-accent">Total Money Earned:</strong> $${money}</div>
        <button class="c-btn js-btn__minigame-result" data-variant="active">${buttonText}</button>
    </div>
`;

export const htmlMinigame1v2ResultsContent = ({ minigameResult, buttonText, oneP, twoP, effectTextMap, versusLabels, money, type }) => `
    <div class="flex flex-col items-center gap-6">
        <div class="flex flex-col items-start gap-4">
            <div class="flex flex-col items-start gap-3">
                <span class="c-pill">${versusLabels[0]}</span>
                <div class="flex items-center gap-3">
                    <img class="c-player-img" src="${oneP.imageURL}" />
                    <div class="flex flex-col items-start gap-2">
                        <span class="text-black"><strong class="text-black">${type === 'number-guesser' ? 'How Close:' : 'Score:'}</strong> ${minigameResult.score}</span>
                        <span class="text-black"><strong class="text-black">Effect:</strong> ${effectTextMap[oneP.name]}</span>
                    </div>
                </div>
            </div>
            <div class="flex flex-col items-start gap-3">
                <span class="c-pill">${versusLabels[1]}</span>
                ${twoP.map((player) => `
                    <div class="flex items-center gap-3">
                        <img class="c-player-img" src="${player.imageURL}" />
                        <span class="text-black"><strong class="text-black">Effect:</strong> ${effectTextMap[player.name]}</span>
                    </div>
                `).join('')}
            </div>
        </div>
        <div class="flex flex-col items-center gap-3">
            <div class="text-accent"><strong class="text-accent">Total Money Earned:</strong> $${money}</div>
            <button class="c-btn js-btn__minigame-result" data-variant="active">${buttonText}</button>
        </div>
    </div>
`;

export const htmlPlayerAnimator = () => `
    <div class="c-number-animator">
        <img class="c-player-img js-player-animator__img" />
    </div>
`;

export const htmlModalQuiz = (htmlTitleContainer, htmlContent) => `
    <div class="c-quiz js-modal">
        <header class="c-quiz__header c-modal__header">
            <span class="c-quiz__tag">Quiz</span>
            ${htmlTitleContainer}
        </header>
        <div class="c-quiz__content js-quiz__content">
            ${htmlContent}
        </div>
    </div>
`;

export const htmlErrorWithHeader = (headerText, errorText) => `
    <div class="c-error-block">
        <p class="text-black font-bold">${headerText}</p>
        <p class="text-black text-sm">${errorText}</p>
    </div>
`;

export const htmlWordError = (error) => `
    <div class="c-error-block">
        <p class="text-black font-bold">Wordle Temporarily Unavailable</p>
        <p class="text-black text-sm">${error}</p>
    </div>
`;

export const htmlModalQuizBaseHeader = (quiz) => `
    <div class="c-quiz__title-container js-quiz__title-container">
        <img class="c-quiz__thumbnail-img" src="${quiz.thumbnailURL}" alt="${quiz.topic}" />
        <h2 class="c-quiz__title js-quiz__title">${quiz.topic}</h2>
    </div>
`;

export const htmlModalQuizBaseContent = (quiz) => `
    <div class="c-quiz__question-section">
        <div class="c-quiz__status">
            <img class="c-player-img" src="/img/game/${quiz.player.name.toLowerCase()}-piece.png" alt="${quiz.player.name} piece" />
            <span class="c-pill js-quiz-question-num">Question ${quiz.currentQuestionIdx + 1} of ${quiz.questionArr.length}</span>
            <span class="c-pill js-quiz-score">Score: ${quiz.score}</span>
            <div class="c-stopwatch ml-auto js-quiz__stopwatch" data-invisible></div>
        </div>
        <div class="c-quiz__question-outer-container js-quiz__question-outer-container">

        </div>
    </div>
`;

export const htmlModalQuizQuestion = (quizQuestion) => `
    <div class="c-quiz__question-container">
        ${quizQuestion.imageURL ? `<img class="c-quiz__question-img" src="${quizQuestion.imageURL}" alt="${quizQuestion.answer}" />` : ''}
        <p class="c-quiz__question">${quizQuestion.question}</p>
    </div>
    <ul class="c-quiz__choices">
        ${quizQuestion.choices.map((choice, idx) => (
            `<li class="c-quiz__choice">
                <button class="c-quiz__choice-btn js-quiz__choice-btn" data-idx="${idx}">
                    ${['A', 'B', 'C', 'D'][idx]}. ${choice}
                </button>
            </li>`
        )).join('')}
    </ul>
`;

export const htmlBasePlayerRoll = `
    <header class="c-player-roll__header js-player-roll__header">
        <h2 class="js-player-roll-slot text-xl"></h2>
        <span class="js-player-roll-header-subtitle-slot text-sm"></span>
        <button class="c-player-roll__minus js-player-roll__minus">
            <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class=""><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        </button>
        <button class="c-player-roll__plus js-player-roll__plus" data-hidden>
            <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-plus"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        </button>
    </header>
    <div class="c-player-roll__content js-player-roll__content flex flex-col justify-center items-center p-2 flex-1">
        <div class="c-player-roll__description text-black mb-3 js-player-roll__trigger-effect"></div>
        <button class="c-btn c-roll-button js-roll-button" data-variant="active">Roll</button>
        <!-- 
        <div class="js-roll-TEST-wrapper flex items-center space-x-3 p-3">
            <input class="js-roll-TEST" type="number" placeholder="Enter roll" style="width: 100px;">
            <button class="c-btn js-roll-btn-TEST" data-variant="active">Roll TEST</button>
        </div> -->
        <div class="c-number-animator js-number-animator" data-hidden><span class="c-number-animator__number js-number-animator__number"></span></div>
        <div class="c-player-selector js-player-selector-slot" data-hidden>
        </div>
        <div class="c-number-selector js-number-selector-slot" data-hidden></div>
        <button class="c-btn c-roll-button js-number-selector-button mt-4" data-hidden data-variant="active" data-disabled>Confirm</button>
    </div>
    <div class="c-card-timer-progress js-card-timer-progress" data-invisible>
        <div class="c-card-timer-progress-inner js-player-roll-timer-progress-inner"></div>
    </div>
`;

export const htmlPlayerSelector = (currPlayerName) => {
    const otherPlayers = PLAYER_NAMES.filter((name) => name !== currPlayerName);

    return otherPlayers.reduce((acc, val) => `${acc}<button class="c-player-selector-btn js-player-selector" data-name="${val}"><img class="c-player-img" src="/img/game/${val.toLowerCase()}-piece.png" alt=""></button>`, '');
}

export const htmlNumberSelector = (numberArr) => `
    ${numberArr.map((number) => `
        <button class="c-number-selector__number js-number-selector__number" data-number="${number}">${number}</button>
    `).join('')}
`;

export const htmlPlayerStateTooltip = ({
    numProtection,
    numSkip,
    numJail,
    tileCountMap,
    rollBuff,
    rollDebuff
}) => `
    ${numProtection ? `<li class="c-player-state"><img src="/img/game/status-effects/Protection.png" alt="Protection icon" /><span>: ${numProtection}</span></li>` : ''}
    ${numSkip ? `<li class="c-player-state"><img src="/img/game/status-effects/Skip.png" alt="Skip icon" /><span>: ${numSkip}</span></li>` : ''}
    ${numJail ? `<li class="c-player-state"><img src="/img/game/status-effects/Jail.png" alt="Jail icon" /><span>: ${numJail}</span></li>` : ''}
    ${Object.keys(tileCountMap).map((tileName) => `
        <li class="c-player-state">
            <img src="${tileCountMap[tileName].tile.effectImageURL ?? tileCountMap[tileName].tile.imageURL}" alt="${tileCountMap[tileName].tile.name}" />
            <span>: ${tileCountMap[tileName].count}</span>
        </li>
    `).join('')}
    ${rollBuff ? `<li class="c-player-state"><img src="/img/game/status-effects/DiceUp.png" alt="Dice up icon" /><span>: ${rollBuff}</span></li>` : ''}
    ${rollDebuff ? `<li class="c-player-state"><img src="/img/game/status-effects/DiceDown.png" alt="Dice down icon" /><span>: ${rollDebuff}</span></li>` : ''}
`;

export const htmlPlayerRollState = ({
    rollBuff,
    rollDebuff,
    buffTiles,
    debuffTiles
}) => `
    <ul class="c-player-roll-tiles-list">
    ${rollBuff ? `
        <li class="c-player-roll-tiles-wrapper">
            <div class="flex items-center w-max space-x-3">
                <img src="/img/game/status-effects/DiceUp.png" alt="Dice up icon" /><span>: ${rollBuff}</span>
            </div>
            ${buffTiles ? `
                <ul class="c-player-roll-tiles">
                    ${buffTiles.map((tile) => (`
                        <li class="c-player-roll-tile-tooltip-wrapper">
                            <div class="c-player-roll-tile-tooltip">
                                <h3>${tile.name}</h3>
                                <p>${tile.effectText}</p>
                            </div>
                            <img src="${tile.effectImageURL ?? tile.imageURL}" alt="${tile.name}" />
                        </li>
                    `)).join('')}
                </ul>
            ` : ''}
        </li>` : 
        ''
    }
    ${rollDebuff ? `
        <li class="c-player-roll-tiles-wrapper">
            <div class="flex items-center w-max space-x-3">
                <img src="/img/game/status-effects/DiceDown.png" alt="Dice down icon" /><span>: ${rollDebuff}</span>
            </div>
            ${debuffTiles ? `
                <ul class="c-player-roll-tiles">
                    ${debuffTiles.map((tile) => (`
                        <li class="c-player-roll-tile-tooltip-wrapper">
                            <div class="c-player-roll-tile-tooltip">
                                <h3>${tile.name}</h3>
                                <p>${tile.effectText}</p>
                            </div>
                            <img src="${tile.effectImageURL ?? tile.imageURL}" alt="${tile.name}" />
                        </li>
                    `)).join('')}
                </ul>
            ` : ''}
        </li>` : 
        ''
    }
    </ul>
`;

export const htmlPlayerTileConsume = (url) => `<img class="c-player__tile-to-consume js-player__tile-to-consume" src="${url}" alt="" />`;

export const htmlWordle = (player, score, withEndEarly) => `
    <div class="c-wordle js-wordle">
        <div class="c-wordle-wrapper">
            <div class="c-wordle-board-wrapper">
                <div class="c-wordle__status">
                    <img class="c-player-img" src="${player.imageURL}" />
                    <span class="c-pill"><strong>Score:</strong> <span class="js-wordle__score">${score}</span></span>
                    <div class="c-stopwatch ml-auto js-stopwatch" data-invisible></div>
                </div>
                <div class="c-wordle-game-board">
                    ${Array(Wordle.MAX_STORED_WORDS).fill(null).map((_, idx) => `
                        <div class="c-wordle-game-board__row js-wordle-game-board__row" data-idx="${idx}">
                            ${Array(Wordle.WORD_LENGTH).fill(null).map((_, idx) => 
                                `<div class="c-wordle-game-board__tile js-wordle-game-board__tile" data-idx="${idx}"></div>`
                            ).join('')}
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="c-wordle-keyboard-wrapper">
                <div class="c-wordle-keyboard">
                    <div class="c-wordle-keyboard__row">
                        ${['q','w','e','r','t','y','u','i','o','p'].map((letter) => `
                            <div class="c-wordle-keyboard__letter js-wordle-keyboard__letter" data-letter="${letter}">${letter}</div>    
                        `).join('')}
                    </div>
                    <div class="c-wordle-keyboard__row">
                        <div class="c-wordle-keyboard__spacer"></div>
                        ${['a','s','d','f','g','h','j','k','l'].map((letter) => `
                            <div class="c-wordle-keyboard__letter js-wordle-keyboard__letter" data-letter="${letter}">${letter}</div>    
                        `).join('')}
                        <div class="c-wordle-keyboard__spacer"></div>
                    </div>
                    <div class="c-wordle-keyboard__row">
                        <div class="c-wordle-keyboard__enter js-wordle-keyboard__enter">enter</div>
                        ${['z','x','c','v','b','n','m'].map((letter) => `
                            <div class="c-wordle-keyboard__letter js-wordle-keyboard__letter" data-letter="${letter}">${letter}</div>    
                        `).join('')}
                        <div class="c-wordle-keyboard__back js-wordle-keyboard__back">back</div>
                    </div>
                </div>
                ${withEndEarly ? `<button class="c-btn js-wordle__end-early" data-variant="active" data-disabled>Forfeit</button>` : ''}
            </div>
        </div>
    </div>
`;

export const htmlMinigameChooseWordContent = () => `
    <div class="flex flex-col items-center gap-3">
        <div class="c-choose-word-container">
            <div class="c-wordle-game-board__row js-wordle-game-board__row">
                ${Array(Wordle.WORD_LENGTH).fill(null).map((_, idx) => 
                    `<div class="c-choose-word__tile c-wordle-game-board__tile js-choose-word__tile" data-idx="${idx}"></div>`
                ).join('')}
            </div>
        </div>
        <div class="c-wordle-keyboard">
            <div class="c-wordle-keyboard__row">
                ${['q','w','e','r','t','y','u','i','o','p'].map((letter) => `
                    <div class="c-wordle-keyboard__letter js-wordle-keyboard__letter" data-letter="${letter}">${letter}</div>    
                `).join('')}
            </div>
            <div class="c-wordle-keyboard__row">
                <div class="c-wordle-keyboard__spacer"></div>
                ${['a','s','d','f','g','h','j','k','l'].map((letter) => `
                    <div class="c-wordle-keyboard__letter js-wordle-keyboard__letter" data-letter="${letter}">${letter}</div>    
                `).join('')}
                <div class="c-wordle-keyboard__spacer"></div>
            </div>
            <div class="c-wordle-keyboard__row">
                <div class="c-wordle-keyboard__enter js-wordle-keyboard__enter">enter</div>
                ${['z','x','c','v','b','n','m'].map((letter) => `
                    <div class="c-wordle-keyboard__letter js-wordle-keyboard__letter" data-letter="${letter}">${letter}</div>    
                `).join('')}
                <div class="c-wordle-keyboard__back js-wordle-keyboard__back">back</div>
            </div>
        </div>
    </div>
`

export const htmlMinigameResultContent = ({
    player,
    heading,
    effectText
}) => `
    <div class="c-game-result-section">
        <div class="c-game-result-section__header">
            <img class="c-player-img" src="${player.imageURL}" />
            <h3 class="c-game-result-section__heading">${heading}</h3>
        </div>
        ${
            effectText ? `
                <p class="c-game-result-section__effect"><strong class="text-accent">Effect:</strong> ${effectText}</p>
            ` : ''
        }
        <button class="c-btn js-game-continue" data-variant="active">Continue</button>
    </div>
`;

export const htmlGameResultContent = (playerRankArr, buttonText) => `
    <ul class="c-minigame__results-list">
        ${playerRankArr.map(({ player, rank }) => `
            <li class="c-minigame__results-item">
                <span class="c-minigame__results-item-rank">${rank}.</span>
                <div class="flex flex-col space-y-2">
                    <div class="flex items-center space-x-2">
                        <img class="c-player-img" src="/img/game/${player.name.toLowerCase()}-piece.png" alt="" />
                        <div class="c-minigame__results-item-content">
                            <span><strong class="text-black">Tile:</strong> ${player.tileNum}</span>
                        </div>
                    </div>
                </div>
            </li>
        `).join('')}
    </ul>
    <button class="c-btn js-btn__game-result" data-variant="active">${buttonText}</button>
`;

export const htmlPlayerProtectionTooltip = (protectedTileImgURL) => `
    <img src="/img/game/status-effects/Protection.png" alt="Protection icon" />
    <span class="text-black">Protected</span>
    <img src="${protectedTileImgURL}" alt="" />
`;

export const htmlNumberGuesserHigher = (triesLeft) => `
    <div class="c-number-guesser__higher js-number-guesser__higher" data-tries="${triesLeft}">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-up"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
        <span class="text-accent">Higher</span>
    </div>
`;

export const htmlNumberGuesserLower = (triesLeft) => `
    <div class="c-number-guesser__lower js-number-guesser__lower" data-tries="${triesLeft}">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-arrow-down"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>
        <span class="text-accent">Lower</span>
    </div>
`;

export const htmlNumberGuesserCorrect = (triesLeft) => `
    <div class="c-number-guesser__higher js-number-guesser__correct" data-tries="${triesLeft}">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-check"><polyline points="20 6 9 17 4 12"></polyline></svg>
        <span class="text-accent">Correct!</span>
    </div>
`;

export const htmlNumberGuesser = (player, triesLeft, withEndEarly) => `
    <div class="c-number-guesser js-number-guesser">

        
        <div class="c-number-guesser__content-wrapper">
            <div class="c-number-guesser__number-section">
                <div class="flex items-center gap-3 w-max">
                    <img class="c-player-img" src="${player.imageURL}" />
                    <div class="c-stopwatch ml-auto js-stopwatch" data-invisible></div>
                </div>
                <h3 class="c-modal__content-header">Tries Left: <span class="text-black js-number-guesser__tries-left">${triesLeft}</span></h3>
                <div class="c-number-guesser__number-wrapper">
                    <div class="c-number-guesser__number-wrapper-inner js-number-guesser__number-wrapper">
                        <div class="c-number-guesser__number-tile js-number-guesser__number-tile"></div>
                    </div>
                </div>
            </div>
            <div class="c-number-guesser__keyboard">
                <div class="c-number-guesser__keyboard-row">
                    ${[0, 1, 2, 3, 4].map((number, idx) => `
                        <div class="c-number-guesser__keyboard-number js-number-guesser__keyboard-number" data-number="${number}"${idx === 0 ? ' data-disabled' : ''}>${number}</div>    
                    `).join('')}
                </div>
                <div class="c-number-guesser__keyboard-row">
                    ${[5, 6, 7, 8, 9].map((number) => `
                        <div class="c-number-guesser__keyboard-number js-number-guesser__keyboard-number" data-number="${number}">${number}</div>    
                    `).join('')}
                </div>
                <div class="c-number-guesser__keyboard-row">
                    <div class="c-number-guesser__keyboard-enter js-number-guesser__keyboard-enter">enter</div>
                    <div class="c-number-guesser__keyboard-back js-number-guesser__keyboard-back">back</div>
                </div>
            </div>
        </div>
        
        ${withEndEarly ? `<button class="c-btn js-number-guesser__end-early" data-variant="active" data-disabled>Forfeit</button>` : ''}
    </div>
`;

export const htmlMinigameChooseNumberContent = () => `
    <div class="c-number-guesser">
        <div class="c-number-guesser__number-wrapper">
            <div class="c-number-guesser__number-wrapper-inner js-number-guesser__number-wrapper">
                <div class="c-number-guesser__number-tile js-number-guesser__number-tile"></div>
            </div>
            
        </div>
        <div class="c-number-guesser__keyboard">
            <div class="c-number-guesser__keyboard-row">
                ${[0, 1, 2, 3, 4].map((number, idx) => `
                    <div class="c-number-guesser__keyboard-number js-number-guesser__keyboard-number" data-number="${number}"${idx === 0 ? ' data-disabled' : ''}>${number}</div>    
                `).join('')}
            </div>
            <div class="c-number-guesser__keyboard-row">
                ${[5, 6, 7, 8, 9].map((number) => `
                    <div class="c-number-guesser__keyboard-number js-number-guesser__keyboard-number" data-number="${number}">${number}</div>    
                `).join('')}
            </div>
            <div class="c-number-guesser__keyboard-row">
                <div class="c-number-guesser__keyboard-enter js-number-guesser__keyboard-enter">enter</div>
                <div class="c-number-guesser__keyboard-back js-number-guesser__keyboard-back">back</div>
            </div>
        </div>
    </div>
`;

export const htmlPlayerDecorations = (decorations) => `
    ${decorations.map(({ imgURL, size, top, left }) => `
        <img class="c-player-decoration" src="${imgURL}" style="${size ? `--size: ${size};` : ''}${top ? `--top: ${top};` : ''}${left ? `--left: ${left};` : ''}" />
    `).join('')}
`;

export const htmlRules = () => `
    <ul class="c-rules c-minigame__description">
        ${[
            "This is a 3-player game. Every player can choose whether they want to play as Andy (red), David (green), or Derek (blue.) Bot mode is coming soon, if you want to play single-player. Online mode possibly in the future.",
            "The goal of the game is to be the first person to reach the tile labelled \"Finish\".",
            "Players will take turns rolling a die whose values are 1-7, and 67.  This moves them forward on the board that many tiles. There is a very low chance of hitting 67 and possibly insta-winning the game.",
            "Every tile any player passes, will add $1 to the total winnings for the game. If you move backwards, it will decrease by $1. There are tiles in the game that can also affect yourself total winnings, as well as minigames.",
            "When players land on a tile after a roll, a unique effect will apply, that will typically affect yourself or other players. There are roughly 80 unique tiles to discover.",
            "Every 3 rounds of turns, there will be a random minigame: quiz, wordle, of number guess. They will be played either 1v1v1 or 1v2. Minigame rules will display when it starts.",
            "Certain tiles and scenarios will put you in jail. You are in jail for 3 turns, but are able to roll a die each of those turns, and if you hit a 6,7 or 67, you get out of jail. Other than that, there is 1 tile in the game that can break you out of jail."
        ].map((rule) => `
            <li class="c-rule">${rule}</li>
        `).join('')}
    </ul>
    <button class="c-btn js-rules-close" data-variant="active" data-enter-target>Close</button>
`;

export const textPlayerRollHeader = (playerName) => `${playerName}'s turn`;
export const textPlayerTriggerRollHeader = (tile) => `Trigger roll: ${tile.name}`;
export const textPlayerNumberSelectHeader = (tile) => `Number select: ${tile.name}`;
export const textPlayerSelectHeader = (tile) => `Player select: ${tile.name}`;
export const textJailRollSubheader = (turnsLeftInJail) => `Get out of jail roll. Turns left in jail after this roll: ${turnsLeftInJail}`;