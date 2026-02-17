
import { parseCommand } from './client/src/utils/nlpProcessor.js';

const tests = [
    "Add milk",
    "दूध डालो",
    "नमक चाहिए",
    "सेब हटाओ",
    "लिस्ट खाली करो",
    "टमाटर ढूंढो",
    "एक किलो चीनी जोडो",
    "पानी की बोतल 2 add"
];

console.log("--- NLP Test Results ---");
tests.forEach(t => {
    const result = parseCommand(t);
    console.log(`"${t}" =>`, result ? `${result.intent}: ${result.item} (qty: ${result.quantity})` : "NULL");
});
