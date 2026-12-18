import breakingBadQuizQuestions from "./breaking-bad.js"
import invincibleQuizQuestions from "./invincible.js"
import kingOfTheHillQuizQuestions from "./king-of-the-hill.js"
import umamusumeQuizQuestions from "./umamusume.js";


export const allQuizTopics = ["Umamusume", "Invincible", "King of the Hill", "Breaking Bad"];

export default {
    "breaking-bad": {
        resultText: {
            positive: [
                "TIGHT TIGHT TIGHT. You're as good as that blue stuff.",
                "YEA, SCIENCE. Now that's how it's done."
            ],
            neutral: [
                "Just another day at school am I right?",
                "I think any lawyer can help. You don't need a Saul Goodman"
            ],
            negative: [
                "You're no Walter White. Stay in school kid.",
                "We told you to use a plastic bucket. Now you've made a mess..."
            ]
        },
        questions: breakingBadQuizQuestions,
        songVolume: 0.22
    },
    invincible: {
        resultText: {
            positive: [
                "You are **Invincible theme plays** (get it? Invincible?)",
                "You're the atom to my eve. Good scores all around"
            ],
            neutral: [
                "Sounds like you're going through a crisis kid. You might want to hold on to your suit for later.",
            ],
            negative: [
                "Sounds like the viltrimites really did a number to you to get this low",
                "Do you have Eve's parents or something? You might want to study up a bit more in a better place"
            ]
        },
        questions: invincibleQuizQuestions,
        songVolume: 0.25
    },
    "king-of-the-hill": {
        resultText: {
            positive: [
                "Whoa-oa-oa. Now you're grilling with propane. That's why you got these high marks",
            ],
            neutral: [
                "Not quite the king of the hill, but maybe a pawn of the hill."
            ],
            negative: [
                "Bobby. That there's charcoal, you're being a disgrace to the family."
            ]
        },
        questions: kingOfTheHillQuizQuestions,
        songVolume: 0.45
    },
    umamusume: {
        resultText: {
            positive: [
                "OOOO UMAPYOI. Get ready for your victory dance because you had that in the bag.",
                "KANPAIII. Dig in to today's food. It's all on the trainer today.",
                "You must be Oguri Cap because you're the peak."
            ],
            neutral: [
                "3rd place isn't that bad. Maybe we just need some more training. Or maybe you need the visit your family arc.",
                "You remember White Heroine? You're just like her. You'll get there with enough training."
            ],
            negative: [
                "Truly a Gold Ship performance. Try harder next time.",
                "Have you passed your peak? Might want to ask Nature Sensei for some advice",
                "Special Week? I don't think you're even having a special day. Might want to get some luck on your side."
            ]
        },
        questions: umamusumeQuizQuestions,
        songVolume: 0.24
    }
}