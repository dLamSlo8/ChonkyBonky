import breakingBadQuizQuestions from "./breaking-bad.js"
import invincibleQuizQuestions from "./invincible.js"
import kingOfTheHillQuizQuestions from "./king-of-the-hill.js"
import umamusumeQuizQuestions from "./umamusume.js";


export const allQuizTopics = ["Umamusume", "Invincible", "King of the Hill", "Breaking Bad"];

export default {
    "breaking-bad": {
        resultText: {
            positive: [

            ],
            neutral: [

            ],
            negative: [
                "Truly a Gold Ship performance. Try harder next time."
            ]
        },
        questions: breakingBadQuizQuestions
    },
    invincible: {
        resultText: {
            positive: [

            ],
            neutral: [

            ],
            negative: [
                "Truly a Gold Ship performance. Try harder next time."
            ]
        },
        questions: invincibleQuizQuestions
    },
    "king-of-the-hill": {
        resultText: {
            positive: [

            ],
            neutral: [

            ],
            negative: [
                "Truly a Gold Ship performance. Try harder next time."
            ]
        },
        questions: kingOfTheHillQuizQuestions
    },
    umamusume: {
        resultText: {
            positive: [

            ],
            neutral: [

            ],
            negative: [
                "Truly a Gold Ship performance. Try harder next time."
            ]
        },
        questions: umamusumeQuizQuestions
    }
}