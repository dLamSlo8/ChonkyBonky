import Quiz from "./classes/quiz.js";

export default [
    {
        visualType: 'Quiz',
        type: 'quiz',
        versusType: 1, // 1v2 - 1 = 1v1v1
        description: `
            <ul class="c-minigame__description">
                <li>All players will take part in a 3-question quiz about a random topic, and their scores will be ranked.</li>
                <li>The quiz is timed, to help prevent a tie (e.g. if 2 players get 2 out of 3 questions correct, but one did it faster, they rank higher.)</li>
                <li>In the case of a 2-person tie, the players will compete in rock paper scissors for the edge.</li>
                <li>In the case of a 3-person tie, it will be decided by a random roll.</li>
                <li>
                    <span>Ranking effects are as follows:</span>
                    <ul>
                        <li>1st place: Move forward 3 tiles + random reward.</li>
                        <li>2nd place: Move forwards 2 tiles.</li>
                        <li>3rd place: Move backwards 2 tiles.</li>
                    </ul>
                </li>
            </ul>
        `,
        // Runs all steps for the minigame, except the post-game, when rewards are set. Maybe run just returns the results?
        async run({ playerOrder, uiEngine, quizTopic }) {
            const playerQuizzes = playerOrder.map((player) => Quiz.init({
                topic: quizTopic,
                player,
                uiEngine,
                numQuestions: 3
            }));

            let scoreTimeArr = [];

            for (const quiz of playerQuizzes) {
                const scoreTimeObj = await quiz.run(true);

                scoreTimeArr.push(scoreTimeObj);
            }

            resolve(scoreTimeArr);
        }

    },
    {
        visualType: 'Quiz',
        type: 'quiz',
        versusType: 0, // 1v2 - 1 = 1v1v1
        description: `
            <ul class="c-minigame__description">
                <li>All players will take part in a 3-question quiz about a random topic, and their scores will be ranked.</li>
                <li>The quiz is timed, to help prevent a tie (e.g. if 2 players get 2 out of 3 questions correct, but one did it faster, they rank higher.)</li>
                <li>In the case of a 2-person tie, the players will compete in rock paper scissors for the edge.</li>
                <li>In the case of a 3-person tie, it will be decided by a random roll.</li>
                <li>
                    <span>Ranking effects are as follows:</span>
                    <ul>
                        <li>1st place: Move forward 3 tiles + random reward.</li>
                        <li>2nd place: Move forwards 2 tiles.</li>
                        <li>3rd place: Move backwards 2 tiles.</li>
                    </ul>
                </li>
            </ul>
        `,
        // Runs all steps for the minigame, except the post-game, when rewards are set. Maybe run just returns the results?
        async run({ playerOrder, uiEngine, quizTopic }) {
            const playerQuizzes = playerOrder.map((player) => Quiz.init({
                topic: quizTopic,
                player,
                uiEngine,
                numQuestions: 3
            }));

            let scoreTimeArr = [];

            for (const quiz of playerQuizzes) {
                const scoreTimeObj = await quiz.run(true);

                scoreTimeArr.push(scoreTimeObj);
            }

            resolve(scoreTimeArr);
        }

    },
    {
        visualType: 'Wordle',
        type: 'wordle',
        versusType: 1, // 1v2 - 1 = 1v1v1
        description: `
            <ul class="c-minigame__description">
                <li>All players will take part in a 3-question quiz about a random topic, and their scores will be ranked.</li>
                <li>The quiz is timed, to help prevent a tie (e.g. if 2 players get 2 out of 3 questions correct, but one did it faster, they rank higher.)</li>
                <li>In the case of a 2-person tie, the players will compete in rock paper scissors for the edge.</li>
                <li>In the case of a 3-person tie, it will be decided by a random roll.</li>
                <li>
                    <span>Ranking effects are as follows:</span>
                    <ul>
                        <li>1st place: Move forward 3 tiles + random reward.</li>
                        <li>2nd place: Move forwards 2 tiles.</li>
                        <li>3rd place: Move backwards 2 tiles.</li>
                    </ul>
                </li>
            </ul>
        `,
        // Runs all steps for the minigame, except the post-game, when rewards are set. Maybe run just returns the results?
        async run({ playerOrder, uiEngine, quizTopic }) {
            const playerQuizzes = playerOrder.map((player) => Quiz.init({
                topic: quizTopic,
                player,
                uiEngine,
                numQuestions: 3
            }));

            let scoreTimeArr = [];

            for (const quiz of playerQuizzes) {
                const scoreTimeObj = await quiz.run(true);

                scoreTimeArr.push(scoreTimeObj);
            }

            resolve(scoreTimeArr);
        }

    }
]