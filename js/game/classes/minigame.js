import { htmlMinigame, htmlMinigameDescriptionContent, htmlMinigameQuizRollContent, htmlMinigameRollContent } from "../html-blocks.js";
import minigameData from "../minigame-data.js";
import { allQuizTopics } from "../quiz-data/index.js";
import { waitForDOMUpdate, sleep } from "../util.js";

export default class Minigame {
    constructor({
        type,
        versusType,
    }) {
        this
    }


    static async init({
        uiEngine
    }) {
        uiEngine.dialogSlotEle.innerHTML = htmlMinigame(htmlMinigameRollContent(minigameData));

        await waitForDOMUpdate();

        uiEngine.dialogAPI.show();

        await sleep(300);

        const minigameContentContainerEle = uiEngine.dialogSlotEle.querySelector('.js-minigame__content');
        const rollOptions = Array.from(uiEngine.dialogSlotEle.querySelectorAll('.js-minigame__roll-option'));
        const rollResult = 1; //Math.floor(Math.random() * rollOptions.length);

        function spin(rollOptions, rollResult) {
            return new Promise((resolve) => {
                let i = 0;
                let delay = 40;

                function tick() {
                    const rollOptionEle = rollOptions.at(i);
                    const prevRollOptionEle = rollOptions.at(i - 1);

                    
                    rollOptionEle.setAttribute('data-active', '');
                    prevRollOptionEle.removeAttribute('data-active');

                    if (delay > 300 && i === rollResult) {
                        return resolve();
                    }

                    i = (i + 1) % rollOptions.length;
                    delay *= 1.1; // each step is 10% slower
                    setTimeout(tick, delay);
                }

                tick();
            });
        }

        await spin(rollOptions, rollResult);
        await sleep(1000);

        const minigame = minigameData[rollResult];

        if (minigame.type === 'quiz') {
            minigameContentContainerEle.setAttribute('data-invisible', '');
            await sleep(500);
            minigameContentContainerEle.innerHTML = htmlMinigameQuizRollContent(allQuizTopics);
            minigameContentContainerEle.removeAttribute('data-invisible');
            await sleep(500);

            const rollOptions = Array.from(uiEngine.dialogSlotEle.querySelectorAll('.js-minigame__roll-option'));
            const rollResult = Math.floor(Math.random() * rollOptions.length);

            await spin(rollOptions, rollResult);
            await sleep(1000);

            minigameContentContainerEle.setAttribute('data-invisible', '');
            await sleep(500);
            minigameContentContainerEle.innerHTML = htmlMinigameDescriptionContent({
                minigameData: minigame,
                quizTopic: allQuizTopics[rollResult],
                buttonText: `Start - ${uiEngine.game.playerOrder[0]}`
            });
            minigameContentContainerEle.removeAttribute('data-invisible');
        }
    }
}