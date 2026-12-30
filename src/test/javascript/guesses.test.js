/**
 * @jest-environment jsdom
*/

var { replaceSpecialCharacters } = require('../../main/javascript/utilities.js');
var { arabicToRoman } = require('../../main/javascript/utilities.js');
var guesses = require('../../main/javascript/guesses.js');

var lang = "en";
// Mock function to translate the piece of the link
function translationPiece(piece) {
    if (piece === "unknown") {
        return ((lang === "en") ? "Unknown" : ((lang === "hu") ? "Ismeretlen" : "Unbekannt"));
    }
    if (piece === "already") {
        return ((lang === "en") ? "Already guessed" : ((lang === "hu") ? "Már volt" : "Schon geraten"));
    }
}

// Set the mock to replace the original functions before tests
beforeAll(() => {
    global.translationPiece = translationPiece;
    global.replaceSpecialCharacters = replaceSpecialCharacters;
    global.arabicToRoman = arabicToRoman;
    global.Language = lang;
});

// Optionally, clear the mock store and reset functions after each test
afterAll(() => {
    jest.resetAllMocks();
});

test('manage guessed value in original game', () => {
    globalThis.gameMap = "Original";
    globalThis.Round = 0;
    globalThis.Guesses = [];
    globalThis.OtherGuesses = [];
    globalThis.CountyList = ["Pest-Pilis-Solt-Kiskun", "Balaton", "Zala", "Alsó-Fehér"];
    let guess1 = "Pest-Pilis-Solt-Kiskun";
    let guess2 = "Balaton";
    let guess3 = "Zala";
    let guess4 = "Alsó-Fehér";
    let guess5 = "";
    let guess6 = "Zala";
    let guess8 = "Majóm!";
    let input1 = document.createElement('input');
    input1.value = guess1;
    let input2 = document.createElement('input');
    input2.value = guess2;
    let input3 = document.createElement('input');
    input3.value = guess3;
    let input4 = document.createElement('input');
    input4.value = guess4;
    let input5 = document.createElement('input');
    input5.value = guess5;
    let input6 = document.createElement('input');
    input6.value = guess6;
    let input8 = document.createElement('input');
    input8.value = guess8;

    let guessReturn1 = guesses.handleGuess(input1, true);
    let guessReturn2 = guesses.handleGuess(input2, true);
    let guessReturn3 = guesses.handleGuess(input3, true);
    let guessReturn4 = guesses.handleGuess(input4, true);
    let guessReturn5 = guesses.handleGuess(input5, true);
    let guessReturn6 = guesses.handleGuess(input6, true);
    lang = "de";
    let guessReturn7 = guesses.handleGuess(input6, true);
    let guessReturn8 = guesses.handleGuess(input8, true);

    expect(guessReturn1).toBe(true);
    expect(input1.value).toBe("");
    expect(guessReturn2).toBe(true);
    expect(input2.value).toBe("");
    expect(guessReturn3).toBe(true);
    expect(input3.value).toBe("");
    expect(guessReturn4).toBe(true);
    expect(input4.value).toBe("");
    expect(guessReturn5).toBe(undefined);
    expect(input5.value).toBe("");
    expect(guessReturn6).toBe("Already guessed");
    expect(input6.value).toBe("Zala");
    expect(guessReturn7).toBe("Schon geraten");
    expect(guessReturn8).toBe("Unbekannt");
    expect(input8.value).toBe("Majóm!");
});

test('manage guessed value in Budapest game', () => {
    lang = "en";
    globalThis.gameMap = "Budapest";
    globalThis.arabicInSuggestions = true;
    globalThis.Round = 0;
    globalThis.Guesses = ["Ii°"];
    globalThis.OtherGuesses = [];
    globalThis.CountyList = ["Ii°", "Iii°", "Iv°", "Xv°"];
    let guess1 = "III.";
    let guess2 = "IV°";
    let guess3 = "II°";
    let guess4 = "2";
    let guess5 = "15";
    let guess6 = "";
    let guess7 = "Majóm!";
    let input1 = document.createElement('input');
    input1.value = guess1;
    let input2 = document.createElement('input');
    input2.value = guess2;
    let input3 = document.createElement('input');
    input3.value = guess3;
    let input4 = document.createElement('input');
    input4.value = guess4;
    let input5 = document.createElement('input');
    input5.value = guess5;
    let input6 = document.createElement('input');
    input6.value = guess6;
    let input7 = document.createElement('input');
    input7.value = guess7;

    let guessReturn1 = guesses.handleGuess(input1, true);
    let guessReturn2 = guesses.handleGuess(input2, true);
    let guessReturn3 = guesses.handleGuess(input3, true);
    let guessReturn4 = guesses.handleGuess(input4, true);
    let guessReturn5 = guesses.handleGuess(input5, true);
    let guessReturn6 = guesses.handleGuess(input6, true);
    let guessReturn7 = guesses.handleGuess(input7, true);

    expect(guessReturn1).toBe(true);
    expect(input1.value).toBe("");
    expect(guessReturn2).toBe(true);
    expect(input2.value).toBe("");
    expect(guessReturn3).toBe("Already guessed");
    expect(input3.value).toBe("II°");
    expect(guessReturn4).toBe("Already guessed");
    expect(input4.value).toBe("2");
    expect(guessReturn5).toBe(true);
    expect(input5.value).toBe("");
    expect(guessReturn6).toBe(undefined);
    expect(input6.value).toBe("");
    expect(guessReturn7).toBe("Unknown");
    expect(input7.value).toBe("Majóm!");
});

test('restores the guess input and its value after popup rerender', () => {
    globalThis.Round = 0;
    global.inputEventListeners = jest.fn();
    global.localisation = jest.fn();
    document.body.innerHTML = `
        <div id="guessInput"><div class="my-2"></div></div>
        <template id="tmpl-guessinput">
            <div class="my-2">
                <input id="input1" aria-autocomplete="list" value="">
            </div>
        </template>
    `;

    guesses.restoreGuessInput('Balaton');

    expect(document.querySelector('input[aria-autocomplete="list"]').value).toBe('Balaton');
    expect(global.inputEventListeners).toHaveBeenCalledTimes(1);
    document.body.innerHTML = '';
});

test('manage values in further rounds', () => {
    lang = "en";
    globalThis.gameMap = "Original";
    globalThis.Round = 1;
    globalThis.numberOfRounds = 4;
    globalThis.OtherGuesses = [["Pest-Pilis-Solt-Kiskun"], []];
    globalThis.CountyList = ["Pest-Pilis-Solt-Kiskun", "Balaton", "Zala", "Alsó-Fehér"];
    let guess1 = "Pest-Pilis-Solt-Kiskun";
    let guess2 = "Balaton";
    let guess3 = "Zala";
    let guess4 = "";
    let guess5 = "Majóm!";
    let input1 = document.createElement('input');
    input1.value = guess1;
    let input2 = document.createElement('input');
    input2.value = guess2;
    let input3 = document.createElement('input');
    input3.value = guess3;
    let input4 = document.createElement('input');
    input4.value = guess4;
    let input5 = document.createElement('input');
    input5.value = guess5;

    let guessReturn1 = guesses.handleGuess(input1, true);
    let guessReturn2 = guesses.handleGuess(input2, true);
    let guessReturn3 = guesses.handleGuess(input3, true);
    let guessReturn4 = guesses.handleGuess(input4, true);
    let guessReturn5 = guesses.handleGuess(input5, true);

    expect(guessReturn1).toBe("Already guessed");
    expect(input1.value).toBe("Pest-Pilis-Solt-Kiskun");
    expect(guessReturn2).toBe(true);
    expect(input2.value).toBe("");
    expect(guessReturn3).toBe(true);
    expect(input3.value).toBe("");
    expect(guessReturn4).toBe(undefined);
    expect(input4.value).toBe("");
    expect(guessReturn5).toBe("Unknown");
    expect(input5.value).toBe("Majóm!");
    expect(OtherGuesses[Round - 1]).toStrictEqual(["Pest-Pilis-Solt-Kiskun", "Balaton", "Zala"]);
});

test('place an input field for guessing', () => {
    // Test first that it ignores the elements if not placed on the DOC
    guesses.placeGuessInput();

    // Mock guessarea
    let guessArea = document.createElement('div');
    guessArea.id = 'guessInput';
    guessArea.innerHTML = `
        <div id="toBeDeleted" class="my-2"></div>
    `;
    globalThis.Round = 0;
    inputTemplate = document.createElement('template');
    inputTemplate.id = 'tmpl-guessinput';
    inputTemplate.appendChild(document.createElement('div'));
    let seconddiv = document.createElement('div');
    seconddiv.appendChild(document.createElement('input'));
    seconddiv.firstElementChild.id="successfully-appended-input";
    inputTemplate.firstElementChild.appendChild(seconddiv);
    console.log(inputTemplate.childNodes[0].childNodes[0].childNodes[0].id);
    document.body.appendChild(guessArea);
    document.body.appendChild(inputTemplate);

    guesses.placeGuessInput();

    expect(document.getElementById('toBeDeleted')).toBe(null);
    expect(document.getElementById('successfully-appended-input').nodeName.toLowerCase()).toBe('input');
});