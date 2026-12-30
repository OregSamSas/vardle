/**
 * @jest-environment jsdom
 */

var allUtilities = require('../../main/javascript/utilities');

var lang = "en";
// Mock function to translate the piece of the link
function translationPiece(piece) {
    if (piece === "geography") {
        return ((lang === "en") ? "Geography" : ((lang === "hu") ? "Földrajz" : "Geographie"));
    }
}

// Mock the guessinput placing
function placeGuessInput() {
    return true;
}

// Mock input event listeners
function inputEventListeners() {
    return true;
}

// Set the mock to replace the original functions before tests
beforeAll(() => {
    global.translationPiece = translationPiece;
    global.placeGuessInput = placeGuessInput;
    global.inputEventListeners = inputEventListeners;
});

// Optionally, clear the mock store and reset functions after each test
afterAll(() => {
    jest.resetAllMocks();
});

test('confetti effect', () => {
    expect(allUtilities.addAnimatedConfetti()).toBe(false);
});

test('keeps a value between bottom and top limits', () => {
    expect(allUtilities.forceNumIntoRange(0, 5, 10)).toBe(5);
    expect(allUtilities.forceNumIntoRange(0, -5, 10)).toBe(0);
    expect(allUtilities.forceNumIntoRange(null, 5, 10)).toBe(5);
    expect(allUtilities.forceNumIntoRange(-2, 0, 0)).toBe(0);
    expect(allUtilities.forceNumIntoRange(0, 0, 0)).toBe(0);
    expect(allUtilities.forceNumIntoRange(1, 0, -1)).toBe(-1);
    expect(allUtilities.forceNumIntoRange(6, 0, 5)).toBe(5);
});

test('find first childnode by type when there are children with same types', () => {
    let parent = document.createElement('div');
    let child1 = document.createElement('p');
    let child2 = document.createElement('p');
    let child3 = document.createElement('p');
    parent.appendChild(child1);
    parent.appendChild(child2);
    parent.appendChild(child3);

    expect(allUtilities.findFirstChildOfType(parent, 'P')).toBe(child1);
});

test('find first childnode by type when there are multiple types', () => {
    let parent = document.createElement('div');
    let child1 = document.createElement('p');
    let child2 = document.createElement('div');
    let child3 = document.createElement('p');
    parent.appendChild(child1);
    parent.appendChild(child2);
    parent.appendChild(child3);

    expect(allUtilities.findFirstChildOfType(parent, 'div')).toBe(child2);
});

test('find first childnode by type when there are no children', () => {
    let parent = document.createElement('div');

    expect(allUtilities.findFirstChildOfType(parent, 'p')).toBe(null);
});

test('find first childnode by type when there are no children of that type', () => {
    let parent = document.createElement('div');
    let child1 = document.createElement('p');
    let child2 = document.createElement('p');
    parent.appendChild(child1);
    parent.appendChild(child2);

    expect(allUtilities.findFirstChildOfType(parent, 'div')).toBe(null);
});

test('find first parent node by type', () => {
    let parent1 = document.createElement('div');
    let child1 = document.createElement('p');
    let parent2 = document.createElement('div');
    parent1.after(parent2);
    let parent3 = document.createElement('span');
    parent1.appendChild(child1);
    parent3.appendChild(parent1);

    expect(allUtilities.findFirstParentOfType(child1, 'div')).toBe(parent1);
    expect(allUtilities.findFirstParentOfType(child1, 'span')).toBe(parent3);
});

test('sort a list of strings (which includes no romanic numerals) alphabetically, in an advanced way', () => {
    let list = ["apric°", "3", "banana", "vár", "var", "vär", "cherry_and_stuff", "_12"];
    let sortedList = [ "3", "_12", "apric°", "banana", "cherry_and_stuff", "vár", "var", "vär" ];
    expect(allUtilities.advancedSort(list)).toEqual(sortedList);
});

test('sort a list of roman numerals alphabetically, in an advanced way', () => {
    let list = ["X°", "V°", "I°", "IV°", "IX°", "II°", "III°", "VI°", "VII°", "VIII°"];
    let sortedList = ["I°", "II°", "III°", "IV°", "V°", "VI°", "VII°", "VIII°", "IX°", "X°"];
    expect(allUtilities.advancedSort(list)).toEqual(sortedList);
});

test('convert a roman numeral to an arabic number', () => {
    let roman1 = "X";
    let roman2 = "VIII";
    let roman3 = "XCIX";
    let roman4 = "DCCCLXXXVIII";
    let roman5 = "MCMXCIV";
    let roman6 = "MMXXI";
    let roman7 = "MDCCCXCIX";

    let arabic1 = allUtilities.romanToArabic(roman1);
    let arabic2 = allUtilities.romanToArabic(roman2);
    let arabic3 = allUtilities.romanToArabic(roman3);
    let arabic4 = allUtilities.romanToArabic(roman4);
    let arabic5 = allUtilities.romanToArabic(roman5);
    let arabic6 = allUtilities.romanToArabic(roman6);
    let arabic7 = allUtilities.romanToArabic(roman7);

    expect(arabic1).toBe(10);
    expect(arabic2).toBe(8);
    expect(arabic3).toBe(99);
    expect(arabic4).toBe(888);
    expect(arabic5).toBe(1994);
    expect(arabic6).toBe(2021);
    expect(arabic7).toBe(1899);
});

test('convert big roman number to arabic', () => {
    let roman = "MMMMMMMMMMMMMMMMMMMCMXCIX";
    let arabic = allUtilities.romanToArabic(roman);

    expect(arabic).toBe(19999);
});

test('convert roman number with unusual notation to arabic', () => {
    let roman1 = "IC";
    let roman2 = "IIX";
    let roman3 = "VIIII";
    let roman4 = "IXX";

    let arabic1 = allUtilities.romanToArabic(roman1);
    let arabic2 = allUtilities.romanToArabic(roman2);
    let arabic3 = allUtilities.romanToArabic(roman3);
    let arabic4 = allUtilities.romanToArabic(roman4);

    expect(arabic1).toBe(99);
    expect(arabic2).toBe(8);
    expect(arabic3).toBe(9);
    expect(arabic4).toBe(19);
});

test('convert an arabic number to a roman numeral', () => {
    let arabic1 = 10;
    let arabic2 = 8;
    let arabic3 = 99;
    let arabic4 = 359;
    let arabic5 = 3255;
    let arabic6 = 2424;
    let arabic7 = 1245;
    let arabic8 = 0;

    let roman1 = allUtilities.arabicToRoman(arabic1);
    let roman2 = allUtilities.arabicToRoman(arabic2);
    let roman3 = allUtilities.arabicToRoman(arabic3);
    let roman4 = allUtilities.arabicToRoman(arabic4);
    let roman5 = allUtilities.arabicToRoman(arabic5);
    let roman6 = allUtilities.arabicToRoman(arabic6);
    let roman7 = allUtilities.arabicToRoman(arabic7);
    let roman8 = allUtilities.arabicToRoman(arabic8);

    expect(roman1).toBe("X");
    expect(roman2).toBe("VIII");
    expect(roman3).toBe("XCIX");
    expect(roman4).toBe("CCCLIX");
    expect(roman5).toBe("MMMCCLV");
    expect(roman6).toBe("MMCDXXIV");
    expect(roman7).toBe("MCCXLV");
    expect(roman8).toBe("");
});

test('try to convert a big arabic number to roman', () => {
    let arabic = 19999;

    let roman = allUtilities.arabicToRoman(arabic);

    expect(roman).toBe("⚠");
});

test('decode string which include special characters a a workaround', () => {
    let string1 = "1°–feladat";
    let replacedString1 = "1. feladat";
    let string2 = "doctor_s–office";
    let replacedString2 = "doctor's office";

    let decodedString1 = allUtilities.replaceSpecialCharacters(string1, true,  true);
    let decodedString2 = allUtilities.replaceSpecialCharacters(string2, true, true);

    expect(decodedString1).toBe(replacedString1);
    expect(decodedString2).toBe(replacedString2);
});

test('encode strings with special characters for a workaround', () => {
    let string1 = "1. feladat";
    let correctString1 = "1°–feladat";
    let string2 = "doctor's office";
    let correctString2 = "doctor_s–office";

    let encodedString1 = allUtilities.replaceSpecialCharacters(string1, false, true);
    let encodedString2 = allUtilities.replaceSpecialCharacters(string2, false, true);

    expect(encodedString1).toBe(correctString1);
    expect(encodedString2).toBe(correctString2);
});

test('decode strings with converting it to title case', () => {
    let string1 = "1°–feladat";
    let replacedString1 = "1. Feladat";
    let string2 = "doctor_s–office";
    let replacedString2 = "Doctor's Office";

    let decodedString1 = allUtilities.replaceSpecialCharacters(string1, true, false);
    let decodedString2 = allUtilities.replaceSpecialCharacters(string2, true, false);

    expect(decodedString1).toBe(replacedString1);
    expect(decodedString2).toBe(replacedString2);
});

test('encode strings with converting it to title case', () => {
    let string1 = "1. feladat";
    let correctString1 = "1°–Feladat";
    let string2 = "doctor's office";
    let correctString2 = "Doctor_s–Office";

    let encodedString1 = allUtilities.replaceSpecialCharacters(string1, false, false);
    let encodedString2 = allUtilities.replaceSpecialCharacters(string2, false, false);

    expect(encodedString1).toBe(correctString1);
    expect(encodedString2).toBe(correctString2);
});

test('find first list item not taking into account the accent marks', () => {
    let list = ["bálna", "möbelstücke", "niño", "café", "egalité", "hôtel", "például", "tête-à-tête", "caşcaval", "şarjör"];
    let searchedItem1 = "cascaval";
    let searchedItem2 = "sarjor";
    let searchedItem3 = "niño";
    let searchedItem4 = "hotel";
    let searchedItem5 = "tété-á-tété";
    let searchedItem6 = "bälña";
    let searchedItem7 = "pelđaul";
    let searchedItem8 = "moebelstuecke";

    let foundItem1 = allUtilities.findItemWithoutAccentmarks(list, searchedItem1);
    let foundItem2 = allUtilities.findItemWithoutAccentmarks(list, searchedItem2);
    let foundItem3 = allUtilities.findItemWithoutAccentmarks(list, searchedItem3)
    let foundItem4 = allUtilities.findItemWithoutAccentmarks(list, searchedItem4);
    let foundItem5 = allUtilities.findItemWithoutAccentmarks(list, searchedItem5);
    let foundItem6 = allUtilities.findItemWithoutAccentmarks(list, searchedItem6);
    let foundItem7 = allUtilities.findItemWithoutAccentmarks(list, searchedItem7);
    let foundItem8 = allUtilities.findItemWithoutAccentmarks(list, searchedItem8);

    expect(foundItem1).toBe(8);
    expect(foundItem2).toBe(9);
    expect(foundItem3).toBe(2);
    expect(foundItem4).toBe(5);
    expect(foundItem5).toBe(7);
    expect(foundItem6).toBe(0);
    expect(foundItem7).toBe(-1);
    expect(foundItem8).toBe(-1);
});

test('check if a data is a character', () => {
    let char1 = "a";
    let char2 = "A";
    let char3 = "1";
    let char4 = "!";
    let char5 = " ";
    let char6 = "á";
    let char7 = "Á";
    let char8 = "öl";
    let char9 = {"ÖL": "ÖL"};
    let char10 = ["ÖL", "öl"];
    let char11 = 1;
    let char12 = true;
    let char13 = null;
    let char14 = undefined;

    expect(allUtilities.isChar(char1)).toBe(true);
    expect(allUtilities.isChar(char2)).toBe(true);
    expect(allUtilities.isChar(char3)).toBe(true);
    expect(allUtilities.isChar(char4)).toBe(true);
    expect(allUtilities.isChar(char5)).toBe(true);
    expect(allUtilities.isChar(char6)).toBe(true);
    expect(allUtilities.isChar(char7)).toBe(true);
    expect(allUtilities.isChar(char8)).toBe(false);
    expect(allUtilities.isChar(char9)).toBe(false);
    expect(allUtilities.isChar(char10)).toBe(false);
    expect(allUtilities.isChar(char11)).toBe(false);
    expect(allUtilities.isChar(char12)).toBe(false);
    expect(allUtilities.isChar(char13)).toBe(false);
    expect(allUtilities.isChar(char14)).toBe(false);
});

test('check if a piece of data is a digit', () => {
    let char0 = "0";
    let char1 = "a";
    let char2 = "A";
    let char3 = "1";
    let char4 = "!";
    let char5 = " ";
    let char6 = "á";
    let char7 = "Á";
    let char8 = "öl";
    let char9 = {"ÖL": "ÖL"};
    let char10 = ["ÖL", "öl"];
    let char11 = 1;
    let char12 = true;
    let char13 = null;
    let char14 = undefined;
    let char15 = "10";
    let char16 = "1.0";
    let char17 = 20;

    expect(allUtilities.isCharNumber(char0)).toBe(true);
    expect(allUtilities.isCharNumber(char1)).toBe(false);
    expect(allUtilities.isCharNumber(char2)).toBe(false);
    expect(allUtilities.isCharNumber(char3)).toBe(true);
    expect(allUtilities.isCharNumber(char4)).toBe(false);
    expect(allUtilities.isCharNumber(char5)).toBe(false);
    expect(allUtilities.isCharNumber(char6)).toBe(false);
    expect(allUtilities.isCharNumber(char7)).toBe(false);
    expect(allUtilities.isCharNumber(char8)).toBe(false);
    expect(allUtilities.isCharNumber(char9)).toBe(false);
    expect(allUtilities.isCharNumber(char10)).toBe(false);
    expect(allUtilities.isCharNumber(char11)).toBe(false);
    expect(allUtilities.isCharNumber(char12)).toBe(false);
    expect(allUtilities.isCharNumber(char13)).toBe(false);
    expect(allUtilities.isCharNumber(char14)).toBe(false);
    expect(allUtilities.isCharNumber(char15)).toBe(false);
    expect(allUtilities.isCharNumber(char16)).toBe(false);
    expect(allUtilities.isCharNumber(char17)).toBe(false);
});

test('beatufy number with inserting space to every third digit', () => {
    let number1 = 123456789;
    let number2 = 1234567890;
    let number3 = '12';
    let number4 = 123;
    let number5 = 123213.234;
    let number6 = 78632.1349426213;
    let number7 = '0.149999999';
    let number8 = "alma";
    let number9 = null;

    let beautifiedNumber1 = allUtilities.insertSpacesToNum(number1);
    let beautifiedNumber2 = allUtilities.insertSpacesToNum(number2);
    let beautifiedNumber3 = allUtilities.insertSpacesToNum(number3);
    let beautifiedNumber4 = allUtilities.insertSpacesToNum(number4);
    let beautifiedNumber5 = allUtilities.insertSpacesToNum(number5);
    let beautifiedNumber6 = allUtilities.insertSpacesToNum(number6);
    let beautifiedNumber7 = allUtilities.insertSpacesToNum(number7);
    let beautifiedNumber8 = allUtilities.insertSpacesToNum(number8);
    let beautifiedNumber9 = allUtilities.insertSpacesToNum(number9);

    expect(beautifiedNumber1).toBe("123&nbsp;456&nbsp;789");
    expect(beautifiedNumber2).toBe("1&nbsp;234&nbsp;567&nbsp;890");
    expect(beautifiedNumber3).toBe("12");
    expect(beautifiedNumber4).toBe("123");
    expect(beautifiedNumber5).toBe("123&nbsp;213.234");
    expect(beautifiedNumber6).toBe("78&nbsp;632.1349");
    expect(beautifiedNumber7).toBe("0.15");
    expect(beautifiedNumber8).toBe("NaN");
    expect(beautifiedNumber9).toBe("NaN");
});

// TITLE CASE
test('convert to title case', () => {
    let string1 = "alma";
    let string2 = "ALMA";
    let string3 = "aLmA";
    let string4 = "a";
    let string5 = "alma banán";
    let string6 = "alma_banán";
    let string7 = "alma-banán";
    let string8 = "alma banán cseresznye";
    let string9 = "bel'menve";
    let string10 = "l'ill";

    let titleCase1 = allUtilities.titleCase(string1);
    let titleCase2 = allUtilities.titleCase(string2);
    let titleCase3 = allUtilities.titleCase(string3);
    let titleCase4 = allUtilities.titleCase(string4);
    let titleCase5 = allUtilities.titleCase(string5);
    let titleCase6 = allUtilities.titleCase(string6);
    let titleCase7 = allUtilities.titleCase(string7);
    let titleCase8 = allUtilities.titleCase(string8);
    let titleCase9 = allUtilities.titleCase(string9);
    let titleCase10 = allUtilities.titleCase(string10);

    expect(titleCase1).toBe("Alma");
    expect(titleCase2).toBe("Alma");
    expect(titleCase3).toBe("Alma");
    expect(titleCase4).toBe("A");
    expect(titleCase5).toBe("Alma Banán");
    expect(titleCase6).toBe("Alma_banán");
    expect(titleCase7).toBe("Alma-Banán");
    expect(titleCase8).toBe("Alma Banán Cseresznye");
    expect(titleCase9).toBe("Bel'menve");
    expect(titleCase10).toBe("l'Ill");
});

test('convert to title case with special characters', () => {
    let string1 = "álmában";
    let string2 = "ÖSTERREICH";
    let string3 = "álmÁban";
    let string4 = "'ujj nekije!";
    let string5 = "öveges banán";
    let string6 = "öveges_banán";
    let string7 = "öveges-banán";
    let string8 = "öveges banán cseresznye";
    let string9 = "á'talmenve";

    let titleCase1 = allUtilities.titleCase(string1);
    let titleCase2 = allUtilities.titleCase(string2);
    let titleCase3 = allUtilities.titleCase(string3);
    let titleCase4 = allUtilities.titleCase(string4);
    let titleCase5 = allUtilities.titleCase(string5);
    let titleCase6 = allUtilities.titleCase(string6);
    let titleCase7 = allUtilities.titleCase(string7);
    let titleCase8 = allUtilities.titleCase(string8);
    let titleCase9 = allUtilities.titleCase(string9);

    expect(titleCase1).toBe("Álmában");
    expect(titleCase2).toBe("Österreich");
    expect(titleCase3).toBe("Álmában");
    expect(titleCase4).toBe("'Ujj Nekije!");
    expect(titleCase5).toBe("Öveges Banán");
    expect(titleCase6).toBe("Öveges_banán");
    expect(titleCase7).toBe("Öveges-Banán");
    expect(titleCase8).toBe("Öveges Banán Cseresznye");
    expect(titleCase9).toBe("Á'talmenve");
});

test('convert to title case when it has parentheses', () => {
    let string1 = "(alma-körte)";
    let string2 = "the quick-brown-fox (no-not that wolfy-wolf) jumps over the lazy dog";
    let string3 = "Fiume–(rijeka)";
    let string4 = "(alma)(alma)";

    let titleCase1 = allUtilities.titleCase(string1);
    let titleCase2 = allUtilities.titleCase(string2);
    let titleCase3 = allUtilities.titleCase(string3);
    let titleCase4 = allUtilities.titleCase(string4);

    expect(titleCase1).toBe("(Alma-Körte)");
    expect(titleCase2).toBe("The Quick-Brown-Fox (No-Not That Wolfy-Wolf) Jumps Over The Lazy Dog");
    expect(titleCase3).toBe("Fiume–(Rijeka)");
    expect(titleCase4).toBe("(Alma)(Alma)");
});

test('convert to title case when there is a mix of using the hyphens and the emdash', () => {
    let string1 = "alma–körte-alma";

    let titleCase1 = allUtilities.titleCase(string1);

    // It doesn't convert the hyphenated words to title case if ther's emdash in the string
    expect(titleCase1).toBe("Alma–Körte-alma");
});

// UNICODE
test('convert unicode code to character', () => {
    let unicode1 = "\u00C1";
    let unicode2 = "\u00E1";
    let unicode3 = "\u00DE";
    let unicode4 = "U+0035";
    let unicode5 = "U+003E23"
    let unicode6 = "2143\u1F43D";
    let unicode7 = "almabanan";

    let char1 = allUtilities.unicodeToChar(unicode1);
    let char2 = allUtilities.unicodeToChar(unicode2);
    let char3 = allUtilities.unicodeToChar(unicode3);
    let char4 = allUtilities.unicodeToChar(unicode4);
    let char5 = allUtilities.unicodeToChar(unicode5);
    let char6 = allUtilities.unicodeToChar(unicode6);
    let char7 = allUtilities.unicodeToChar(unicode7);

    expect(char1).toBe("Á");
    expect(char2).toBe("á");
    expect(char3).toBe("Þ");
    expect(char4).toBe("5");
    expect(char5).toBe(">23");
    expect(char6).toBe("2143ὃD");
    expect(char7).toBe("almabanan");
});

test('replace abbreviations with their meanings in a string', () => {
    let string1 = "fr. Army";
    let string2 = "Bundesrep.";
    let string3 = "rep. China";
    let string4 = "U.S.A.";
    let string5 = "U.A.E.";
    let string6 = "U.K.";
    let string7 = "U.S.S.R.";
    let string8 = "Bosnia & Herz.";
    let string9 = "Eq. Climate";
    let string10 = "St. Petersburg";
    let string11 = "Easter Is.";
    let string12 = "dem. rep. Congo";
    let string13 = "pdr. Korea";
    let string14 = "st. vin. & gren.";
    let string15 = "Antigua & barb.";
    let string16 = "am. Samoa";
    let string17 = "br. Virgin Is.";

    let replaced1 = allUtilities.replaceAbbreviations(string1);
    let replaced2 = allUtilities.replaceAbbreviations(string2);
    let replaced3 = allUtilities.replaceAbbreviations(string3);
    let replaced4 = allUtilities.replaceAbbreviations(string4);
    let replaced5 = allUtilities.replaceAbbreviations(string5);
    let replaced6 = allUtilities.replaceAbbreviations(string6);
    let replaced7 = allUtilities.replaceAbbreviations(string7);
    let replaced8 = allUtilities.replaceAbbreviations(string8);
    let replaced9 = allUtilities.replaceAbbreviations(string9);
    let replaced10 = allUtilities.replaceAbbreviations(string10);
    let replaced11 = allUtilities.replaceAbbreviations(string11);
    let replaced12 = allUtilities.replaceAbbreviations(string12);
    let replaced13 = allUtilities.replaceAbbreviations(string13);
    let replaced14 = allUtilities.replaceAbbreviations(string14);
    let replaced15 = allUtilities.replaceAbbreviations(string15);
    let replaced16 = allUtilities.replaceAbbreviations(string16);
    let replaced17 = allUtilities.replaceAbbreviations(string17);

    expect(replaced1).toBe("French Army");
    expect(replaced2).toBe("Bundesrepublic");
    expect(replaced3).toBe("Republic of China");
    expect(replaced4).toBe("United States of America");
    expect(replaced5).toBe("United Arab Emirates");
    expect(replaced6).toBe("United Kingdom");
    expect(replaced7).toBe("Soviet Union");
    expect(replaced8).toBe("Bosnia & Herzegovina");
    expect(replaced9).toBe("Equatorial Climate");
    expect(replaced10).toBe("Saint Petersburg");
    expect(replaced11).toBe("Easter Islands");
    expect(replaced12).toBe("Democratic Republic of Congo");
    expect(replaced13).toBe("People's Democratic Republic of Korea");
    expect(replaced14).toBe("Saint Vincent & the Grenadines");
    expect(replaced15).toBe("Antigua & Barbuda");
    expect(replaced16).toBe("American Samoa");
    expect(replaced17).toBe("British Virgin Islands");
});

test("add two list's corresponding items together", () => {
    let list1 = [1, 2, 3, 4, 5];
    let list2 = [5, 4, 3, 2, 1];

    let sumList = allUtilities.mergeNumberArrays(list1, list2);

    expect(sumList).toEqual([6, 6, 6, 6, 6]);
});

test("add two list's corresponding items together, when one of the lists is shorter", () => {
    let list1 = [1, 2, 3, 4, 5];
    let list2 = [5, 4, 3];
    let list3 = [5, 4, 3, 2, 1, 100];

    let sumList = allUtilities.mergeNumberArrays(list1, list2);
    let sumList2 = allUtilities.mergeNumberArrays(list1, list3);

    expect(sumList).toEqual([6, 6, 6, 4, 5]);
    expect(sumList2).toEqual([6, 6, 6, 6, 6, 100]);
});

test("add two list's corresponding items together, when one of the lists is empty", () => {
    let list1 = [1, 2, 3, 4, 5];
    let list2 = [];

    let sumList = allUtilities.mergeNumberArrays(list1, list2);

    expect(sumList).toEqual([1, 2, 3, 4, 5]);
});

test("calculate distance of to points", () => {
    let point1 = {x: 0, y: 0};
    let point2 = {x: 3, y: 4};

    let distance = allUtilities.distanceOf(point1.x, point1.y, point2.x, point2.y);

    expect(distance).toBe(5);
});

test("calculate distance of to points, when one of the points is negative", () => {
    let point1 = {x: -3, y: -4};
    let point2 = {x: 3, y: 4};

    let distance = allUtilities.distanceOf(point1.x, point1.y, point2.x, point2.y);

    expect(distance).toBe(10);
});

test("get direction of a vector in degrees", () => {
    let point1_1 = {x: 0, y: 0};
    let point1_2 = {x: 1, y: 1};
    let point2_1 = {x: 0, y: 0};
    let point2_2 = {x: 0, y: 1};
    let point3_1 = {x: -10, y: 0};
    let point3_2 = {x: 10, y: 0};

    let direction1 = allUtilities.getDirOfVector(point1_1.x, point1_1.y, point1_2.x, point1_2.y);
    let direction2 = allUtilities.getDirOfVector(point2_1.x, point2_1.y, point2_2.x, point2_2.y);
    let direction3 = allUtilities.getDirOfVector(point3_1.x, point3_1.y, point3_2.x, point3_2.y);

    expect(direction1).toBe(45);
    expect(direction2).toBe(0);
    expect(direction3).toBe(90);
});

test('get absolute modolus of division', () => {
    let number1_1 = 10;
    let number1_2 = 3;
    let number2_1 = 0;
    let number2_2 = 16;
    let number3_1 = -20;
    let number3_2 = 7;

    let modolus1 = allUtilities.normalModulus(number1_1, number1_2);
    let modolus2 = allUtilities.normalModulus(number2_1, number2_2);
    let modolus3 = allUtilities.normalModulus(number3_1, number3_2);

    expect(modolus1).toBe(1);
    expect(modolus2).toBe(0);
    expect(modolus3).toBe(1);
});

test('get a random county', () => {
    globalThis.CountyList = ["a", "b", "c", "d", "e", "f", "g", "h", "Balaton", "i", "j"];
    globalThis.Solution = "a";

    let randomCounty = allUtilities.getRandomCounty();

    expect(CountyList.length).toBeGreaterThan(randomCounty);
    expect(CountyList[randomCounty]).not.toBe(Solution);
    expect(CountyList[randomCounty]).not.toBe("Balaton");
});

test('get a random county, when the list is empty', () => {
    globalThis.CountyList = [];
    globalThis.Solution = "a";

    let randomCounty = allUtilities.getRandomCounty();

    expect(randomCounty).toBe(-1);
});

test('get a random county, when there is only one county in the list', () => {
    globalThis.CountyList = ["a"];
    globalThis.Solution = "a";

    let randomCounty = allUtilities.getRandomCounty();

    expect(randomCounty).toBe(0);
});

test('get a random county, when there is only the solution and the balaton in the list', () => {
    globalThis.CountyList = ["Balaton", "a"];
    globalThis.Solution = "a";

    let randomCounty = allUtilities.getRandomCounty();

    expect(randomCounty).toBe(1);
});

test('round to specific decimal places', () => {
    let num1 = 1.23456789, places1 = 2;
    let num2 = 0.12345678901, places2 = 4;
    let num3 = 10332.12, places3 = 6;
    let num4 = 123.44, places4 = 8;
    let num5 = -3553.2345232130236789, places5 = 10;

    let rounded1 = allUtilities.compressNum(num1, places1);
    let rounded2 = allUtilities.compressNum(num2, places2);
    let rounded3 = allUtilities.compressNum(num3, places3);
    let rounded4 = allUtilities.compressNum(num4, places4);
    let rounded5 = allUtilities.compressNum(num5, places5);

    expect(rounded1).toBe(1.23);
    expect(rounded2).toBe(0.1235);
    expect(rounded3).toBe(10332.12);
    expect(rounded4).toBe(123.44);
    expect(rounded5).toBe(-3553.234523213);
});

test('find object item in an object list with specified property name and value', () => {
    let objectList = [{"a": 1}, {"b": 2}, {"c": 3}, {"d": 4}, {"e": 5}];
    let property1 = "c";
    let value1 = 3;
    let property2 = "b";
    let value2 = undefined;
    let property3 = undefined;
    let value3 = 5;
    let property4 = undefined;
    let value4 = 6;
    let property5 = undefined;
    let value5 = undefined;

    let foundObject1 = allUtilities.getIndexByProperty(objectList, property1, value1);
    let foundObject2 = allUtilities.getIndexByProperty(objectList, property2, value2);
    let foundObject3 = allUtilities.getIndexByProperty(objectList, property3, value3);
    let foundObject4 = allUtilities.getIndexByProperty(objectList, property4, value4);
    let foundObject5 = allUtilities.getIndexByProperty(objectList, property5, value5);

    expect(foundObject1).toBe(2);
    expect(foundObject2).toBe(1);
    expect(foundObject3).toBe(4);
    expect(foundObject4).toBe(-1);
    expect(foundObject5).toBe(-1);
});

test('find object item in a list, when the list is empty', () => {
    let objectList1 = [];
    let property = "a";
    let value = 1;
    let objectList2 = undefined;

    let foundObject1 = allUtilities.getIndexByProperty(objectList1, property, value);
    let foundObject2 = allUtilities.getIndexByProperty(objectList2, property, value);

    expect(foundObject1).toBe(-1);
    expect(foundObject2).toBe(-1);
});

test('get wikipedia link on default game for first round', () => {
    globalThis.wikiLinks = {
        "Budapest": {"en": "Budapest", "hu": "Budapest", "de": "Budapest"},
        "Baranya": {},
        "Borsod-Abaúj-Zemplén": {}
    };
    globalThis.Round = 0;
    let county1 = "Budapest";
    let county2 = "Baranya";
    let county3 = "Borsod-Abaúj-Zemplén";

    globalThis.gameMap = "Original";
    let link1 = allUtilities.getWikipediaLink(county1, "en");
    let link2 = allUtilities.getWikipediaLink(county2, "hu");
    let link3 = allUtilities.getWikipediaLink(county3, "de");

    expect(link1).toBe("https://en.wikipedia.org/wiki/Budapest");
    expect(link2).toBe("https://hu.wikipedia.org/wiki/Baranya_vármegye");
    expect(link3).toBe("https://de.wikipedia.org/wiki/Komitat_Borsod-Abaúj-Zemplén");
});

test('get wikipedia link on default game for second round', () => {
    globalThis.wikiLinks = {
        "Budapest": {"en": "Budapest", "hu": "Budapest", "de": "Budapest"},
        "Baranya": {},
        "Borsod-Abaúj-Zemplén": {}
    };
    globalThis.Round = 1;
    let county1 = "Budapest";
    let county2 = "Baranya";
    let county3 = "Borsod-Abaúj-Zemplén";

    globalThis.gameMap = "Original";
    lang = "en";
    let link1 = allUtilities.getWikipediaLink(county1, "en");
    lang = "hu";
    let link2 = allUtilities.getWikipediaLink(county2, "hu");
    lang = "de";
    let link3 = allUtilities.getWikipediaLink(county3, "de");

    expect(link1).toBe("https://en.wikipedia.org/wiki/Budapest#Geography");
    expect(link2).toBe("https://hu.wikipedia.org/wiki/Baranya_vármegye#Földrajz");
    expect(link3).toBe("https://de.wikipedia.org/wiki/Komitat_Borsod-Abaúj-Zemplén#Geographie");
});

test('get wikipedia link on Poland game', () => {
    globalThis.wikiLinks = {
        "Warsaw": {"en": "Warsaw", "pl": "Warszawa"},
        "Krakow": {"en": "Krakow", "pl": "Kraków"},
        "Gdansk": {"en": "Gdansk", "pl": "Gdańsk"},
        "Lubusz": {"en": undefined, "pl": "Lubusz"}
    };
    globalThis.Round = 0;
    let county1 = "Warsaw";
    let county2 = "Krakow";
    let county3 = "Gdansk";
    let county4 = "Lubusz";
    globalThis.gameMap = "Poland";

    let link1 = allUtilities.getWikipediaLink(county1, "en");
    let link2 = allUtilities.getWikipediaLink(county1, "pl");
    let link3 = allUtilities.getWikipediaLink(county2, "en");
    let link4 = allUtilities.getWikipediaLink(county2, "pl");
    let link5 = allUtilities.getWikipediaLink(county3, "en");
    let link6 = allUtilities.getWikipediaLink(county3, "pl");
    let link7 = allUtilities.getWikipediaLink(county4, "en");
    let link8 = allUtilities.getWikipediaLink(county4, "pl");

    expect(link1).toBe("https://en.wikipedia.org/wiki/Warsaw");
    expect(link2).toBe("https://pl.wikipedia.org/wiki/Warszawa");
    expect(link3).toBe("https://en.wikipedia.org/wiki/Krakow");
    expect(link4).toBe("https://pl.wikipedia.org/wiki/Kraków");
    expect(link5).toBe("https://en.wikipedia.org/wiki/Gdansk");
    expect(link6).toBe("https://pl.wikipedia.org/wiki/Gdańsk");
    expect(link7).toBe("https://en.wikipedia.org/wiki/Lubusz_Voivodeship");
    expect(link8).toBe("https://pl.wikipedia.org/wiki/Lubusz");
});

test('get wikipedia link on Budapest game', () => {
    globalThis.wikiLinks = {
        "II.": {"en": "II._district_of_Budapest", "hu": "II._kerület"},
        "XVIII.": {"en": "XVIII._district_of_Budapest"},
        "XV.": {},
        "XVIII.": {"en": "XVIII."}
    }
    globalThis.Round = 0;
    let county1 = "II°";
    let county2 = "XVIII°";
    let county3 = "XVII°";
    let county4 = "XV°";
    globalThis.gameMap = "Budapest";

    let link1 = allUtilities.getWikipediaLink(county1, "en");
    let link2 = allUtilities.getWikipediaLink(county1, "de");
    let link3 = allUtilities.getWikipediaLink(county2, "hu");
    let link4 = allUtilities.getWikipediaLink(county3, "en");
    let link5 = allUtilities.getWikipediaLink(county4, "hu");

    expect(link1).toBe("https://en.wikipedia.org/wiki/II._district_of_Budapest");
    expect(link2).toBe("https://de.wikipedia.org/wiki/II._Budapester_Bezirk");
    expect(link3).toBe("https://hu.wikipedia.org/wiki/XVIII._kerület");
    expect(link4).toBe("https://en.wikipedia.org/wiki/XVII.");
    expect(link5).toBe("https://hu.wikipedia.org/wiki/XV._kerület");
});

test("insert new item to a list in a specific position", () => {
    let list1 = [1, 2, 3, 4, 5];
    let item1 = {newitem: 6};
    let position1 = 2;
    let list2 = [1, 2, 3, 4, 5];
    let item2 = {newitem: 6};
    let position2 = 0;
    let list3 = [1, 2, 3, 4, 5];
    let item3 = {newitem: 6};
    let position3 = 5;
    let list4 = [1, 2, 3, 4, 5];
    let item4 = {newitem: 6};
    let position4 = 6;

    let newList1 = allUtilities.insertToArray(list1, item1, position1);
    let newList2 = allUtilities.insertToArray(list2, item2, position2);
    let newList3 = allUtilities.insertToArray(list3, item3, position3);
    let newList4 = allUtilities.insertToArray(list4, item4, position4);

    expect(newList1).toEqual([1, 2, {newitem: 6}, 3, 4, 5]);
    expect(newList2).toEqual([{newitem: 6}, 1, 2, 3, 4, 5]);
    expect(newList3).toEqual([1, 2, 3, 4, 5, {newitem: 6}]);
    expect(newList4).toEqual([1, 2, 3, 4, 5, {newitem: 6}]);
});

test("insert new item to a list in a specific position, when the list is empty", () => {
    let list1 = [];
    let item1 = {newitem: 6};
    let position1 = 0;

    let newList1 = allUtilities.insertToArray(list1, item1, position1);

    expect(newList1).toEqual([{newitem: 6}]);
});

test("remove a specific item from list", () => {
    let list1 = [1, "two", true, {name: "John"}, [1, 2, 3]];
    let item1 = "two";
    let list2 = [1, "two", true, {name: "John"}, [1, 2, 3]];
    let item2 = {name: "John"};
    let list3 = [1, "two", true, {name: "John"}, [1, 2, 3]];
    let item3 = [1, 2, 3];
    let list4 = [1, "two", true, {name: "John"}, [1, 2, 3]];
    let item4 = false;
    let index1 = 1;
    let index2 = 8;

    let newList1 = allUtilities.removeFromArray(list1, item1);
    let newList2 = allUtilities.removeFromArray(list2, item2);
    let newList3 = allUtilities.removeFromArray(list3, item3);
    let newList4 = allUtilities.removeFromArray(list4, item4);
    let newList5 = allUtilities.removeFromArray(list1, index1);
    let newList6 = allUtilities.removeFromArray(list1, index2);

    expect(newList1).toEqual([1, true, {name: "John"}, [1, 2, 3]]);
    expect(newList2).toEqual([1, "two", true, [1, 2, 3]]);
    expect(newList3).toEqual([1, "two", true, {name: "John"}]);
    expect(newList4).toEqual([1, "two", true, {name: "John"}, [1, 2, 3]]);
    expect(newList5).toEqual([1, true, {name: "John"}, [1, 2, 3]]);
    expect(newList6).toEqual([1, "two", true, {name: "John"}, [1, 2, 3]]);
});

test("remove item from an empty list", () => {
    let emptyList = [];
    let item = 1;

    let newList = allUtilities.removeFromArray(emptyList, item);

    expect(newList).toEqual([]);
});

test('remove letter from string', () => {
    let string1 = "apple";
    let string2 = "pine apple";
    let string3 = "apple pie";
    let string4 = "";

    let newString1 = allUtilities.removeLetter(0, string1);
    let newString2 = allUtilities.removeLetter(4, string2);
    let newString3 = allUtilities.removeLetter(5, string3);
    let newString4 = allUtilities.removeLetter(0, string4);
    let newString5 = allUtilities.removeLetter(1, string4);
    let newString6 = allUtilities.removeLetter(20, string3);

    expect(newString1).toBe("pple");
    expect(newString2).toBe("pineapple");
    expect(newString3).toBe("applepie");
    expect(newString4).toBe("");
    expect(newString5).toBe("");
    expect(newString6).toBe("apple pie");
});

test('copy list values instead of assign by reference', () => {
    let array1 = [1, 2, 20, 14, 52, 14314, 45]
    let array2 = array1;

    array1.pop();

    expect(array2).toEqual([1, 2, 20, 14, 52, 14314]);

    array2 = allUtilities.getIndependentValue(array1);

    array1.pop();

    expect(array2).toEqual([1, 2, 20, 14, 52, 14314]);
});

test('get the coat of arms image of a county', () => {
    let countyArticleName1 = "Bihar_County";

    let image1 = allUtilities.wikiMediaImageSearch(countyArticleName1);

    expect(image1).toBe("https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Coa_Hungary_County_Bihar.svg/500px-Coa_Hungary_County_Bihar.svg.png");
});

test('place the guess input and the give up button', () => {
    let guessArea = document.createElement('div');
    guessArea.id = 'guessInput';
    guessArea.innerHTML = `
        <div id="appendHere" class="my-2"></div>
    `;
    let giveUpButtonTemplate = document.createElement('template');
    giveUpButtonTemplate.id = "tmpl-giveup";
    let giveUpButton = document.createElement('button');
    giveUpButton.id = "giveUp";
    giveUpButtonTemplate.appendChild(giveUpButton);
    document.body.appendChild(guessArea);
    document.body.appendChild(giveUpButtonTemplate);

    allUtilities.guessInpAndGiveUpBtn();

    expect(document.getElementById('giveUp').id).toBe("giveUp");
});
