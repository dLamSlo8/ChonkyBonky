// Initial Roll

import { PLAYER_NAMES, TILE_FULL_IMG_PATH, TILE_IMG_PATH } from "./util.js";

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

export const htmlCard = (tile) => `
    <div 
    class="c-card js-card" 
    style="--card-bg: url('${tile.fullImageURL}'); 
        ${tile.fullImageData?.aspectRatio ? `--aspect-ratio: ${tile.fullImageData.aspectRatio};` : ''}
        ${tile.fullImageData?.padding ? `--padding: ${tile.fullImageData.padding};` : ''}">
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
        <span class="c-card-discovered__tag">Card Discovered!</span>
        ${htmlCard(tile)}
        <button class="c-btn js-card-discovered__close" data-variant="active">Continue</button>
    </div>
`;

export const htmlMinigame = (htmlContent) => `
    <div class="c-minigame">
        <header class="c-minigame__header c-modal__header">
            <h2>Minigame Round</h2>
        </header>
        <div class="c-minigame__content c-visible js-minigame__content">
            ${htmlContent}
        </div>
    </div>
`;

export const htmlMinigameRollContent = (minigameItems) => `
    <div class="c-minigame__roll-section">
        <h3 class="c-minigame__roll-header">Rolling for Minigame</h3>
        <ul class="c-minigame__roll-container">${
            minigameItems.map((minigame) => `
                <li class="c-minigame__roll-option js-minigame__roll-option">${minigame.visualType} - ${minigame.versusType === 1 ? '1v1v1' : '2v1'}</li>
            `).join('')
        }</ul>
    </div>
`;

export const htmlMinigameQuizRollContent = (quizTopics) => `
    <div class="c-minigame__quiz-roll-section">
        <h3 class="c-minigame__roll-header">Rolling for Quiz Topic</h3>
        <ul class="c-minigame__quiz-roll-container">${
            quizTopics.map((topic) => `
                <li class="c-minigame__roll-option js-minigame__roll-option">${topic}</li>
            `).join('')
        }</ul>
    </div>
`;

export const htmlMinigameDescriptionContent = ({
    minigameData,
    quizTopic,
    buttonText
}) => `
    <div class="c-minigame__description-section">
        <h3 class="c-minigame__roll-header">Details</h3>
        <div class="c-minigame__description-status">
            <span class="c-pill">Type: ${minigameData.visualType}</span>
            ${quizTopic ? `<span class="c-pill">Quiz Topic: ${quizTopic}</span>` : ''}
            <span class="c-pill">Versus: ${minigameData.versusType === 1 ? '1v1v1' : '2v1'}</span>
        </div>
        ${minigameData.description}
        <button class="c-btn js-minigame__start" data-variant="active">${buttonText ?? 'Start Game'}</button>
    </div>
`;

export const htmlModalQuiz = (htmlTitleContainer, htmlContent) => `
    <div class="c-quiz">
        <header class="c-quiz__header c-modal__header">
            <span class="c-quiz__tag">Quiz</span>
            ${htmlTitleContainer}
        </header>
        <div class="c-quiz__content js-quiz__content">
            ${htmlContent}
        </div>
    </div>
`;

export const htmlModalQuizResultContent = (quiz, resultFlavorText, stopwatchTime) => `
    <div class="c-quiz__result-section">
        <div class="c-quiz__result-header-section">
            <img class="c-player-img" src="/img/game/${quiz.player.name.toLowerCase()}-piece.png" alt="${quiz.player.name} piece" />
            <h3 class="c-quiz__result-header">You answered ${quiz.score} out of ${quiz.questionArr.length} questions correctly${stopwatchTime ? `, in ${stopwatchTime}` : ''}. ${resultFlavorText ?? ''}</h3>
        </div>
        ${
            quiz.scoreTriggers?.[quiz.score] ? `
                <p class="c-quiz__result-effect">Effect: ${quiz.scoreTriggers[quiz.score].effectText}</p>
            ` : ''
        }
        <button class="c-btn js-quiz__continue" data-variant="active">Continue</button>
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
            <div class="c-quiz__stopwatch js-quiz__stopwatch" data-invisible></div>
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
    <header class="c-player-roll__header">
        <h2 class="js-player-roll-slot text-xl"></h2>
        <span class="js-player-roll-header-subtitle-slot text-sm"></span>
    </header>
    <div class="flex flex-col justify-center items-center p-2 flex-1">
        <div class="c-player-roll__description text-black mb-3 js-player-roll__trigger-effect"></div>
        <button class="c-btn c-roll-button js-roll-button" data-variant="active">Roll</button>
        <div class="js-roll-TEST-wrapper flex items-center space-x-3 p-3">
            <input class="js-roll-TEST" type="number" placeholder="Enter roll" style="width: 100px;">
            <button class="c-btn js-roll-btn-TEST" data-variant="active">Roll TEST</button>
        </div>
        <div class="c-number-animator js-number-animator" data-hidden><span class="c-number-animator__number js-number-animator__number"></span></div>
        <div class="c-player-selector js-player-selector-slot" data-hidden>
        </div>
    </div>
    <div class="c-card-timer-progress js-card-timer-progress" data-invisible>
        <div class="c-card-timer-progress-inner js-player-roll-timer-progress-inner"></div>
    </div>
`;

export const htmlPlayerSelector = (currPlayerName) => {
    const otherPlayers = PLAYER_NAMES.filter((name) => name !== currPlayerName);

    return otherPlayers.reduce((acc, val) => `${acc}<button class="c-player-selector-btn js-player-selector" data-name="${val}"><img class="c-player-img" src="/img/game/${val.toLowerCase()}-piece.png" alt=""></button>`, '');
}

export const htmlPlayerStateTooltip = ({
    numSkip,
    numJail,
    tileCountMap,
    rollBuff,
    rollDebuff
}) => `
    ${numSkip ? `<li class="c-player-state"><img src="/img/game/Jail.png" alt="Jail icon" /><span>: ${numSkip ?? 0}</span></li>` : ''}
    ${numJail ? `<li class="c-player-state"><img src="/img/game/Jail.png" alt="Jail icon" /><span>: ${numJail ?? 0}</span></li>` : ''}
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
        </li>` : 
        ''
    }
    ${rollDebuff ? `
        <li class="c-player-roll-tiles-wrapper">
            <div class="flex items-center w-max space-x-3">
                <img src="/img/game/status-effects/DiceDown.png" alt="Dice down icon" /><span>: ${rollDebuff}</span>
            </div>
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
        </li>` : 
        ''
    }
    </ul>
`;

export const htmlPlayerTileConsume = (tile) => `<img class="c-player__tile-to-consume js-player__tile-to-consume" src="${tile.effectImageURL ?? tile.imageURL}" alt="${tile.name}" />`;

export const textPlayerRollHeader = (playerName) => `${playerName}'s turn`;
export const textPlayerTriggerRollHeader = (tile) => `Trigger roll: ${tile.name}`;
export const textJailRollSubheader = (turnsLeftInJail) => `Get out of jail roll. Turns left in jail after this roll: ${turnsLeftInJail}`;
