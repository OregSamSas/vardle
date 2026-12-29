const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const { wikilinks, imglinks } = require('../data/data.json');

// The browser scripts declare their functions in a shared global scope.
const game = { gameMap: 'Original', Round: 0, wikiLinks: wikilinks };
for (const file of ['utilities', 'suggestions']) {
    runInNewContext(readFileSync(require.resolve('../src/main/javascript/' + file), 'utf8'), game);
}

test('capitalises alternate names inside parentheses, including encoded city IDs', () => {
    assert.equal(game.titleCase('KASSA (KOŠICE)'), 'Kassa (Košice)');
    assert.equal(game.replaceSpecialCharacters('Alsókubin–§Dolný–Kubín§', true), 'Alsókubin (Dolný Kubín)');
    assert.equal(game.replaceSpecialCharacters('Kassa–§Košice§'), 'Kassa–§Košice§');
});

test('treats encoded spaces as word boundaries but leaves hyphenated words intact', () => {
    assert.equal(game.titleCase('ÎLE-DE-FRANCE'), 'Île-de-france');
    assert.equal(game.replaceSpecialCharacters('St°–Peter-Ording', true), 'St. Peter-ording');
    assert.equal(game.titleCase('TOWN (NORTH-EAST)'), 'Town (North-east)');
});

test('preserves small words, apostrophes and the no-case-change option', () => {
    assert.equal(game.titleCase('FRANKFURT AN DER ODER'), 'Frankfurt an der Oder');
    assert.equal(game.replaceSpecialCharacters('Valle–d_Aosta', true), "Valle d'Aosta");
    assert.equal(game.replaceSpecialCharacters("Valle d'Aosta"), 'Valle–d_Aosta');
    assert.equal(game.replaceSpecialCharacters('SOME–§ID§', true, true), 'SOME (ID)');
});

test('map names and typed guesses use the same ID with hyphens and apostrophes', () => {
    assert.equal(game.replaceSpecialCharacters('gömör-és-kishont'), 'Gömör-és-Kishont');
    const id = game.replaceSpecialCharacters('Provence-alpes-côte-d_azur');
    assert.equal(game.replaceSpecialCharacters("PROVENCE-ALPES-CÔTE-D'AZUR"), id);
});

test('display names still resolve to the map, image and Wikipedia keys', () => {
    const id = 'Abaúj-Torna';
    const label = game.replaceSpecialCharacters(id, true);
    assert.equal(label, 'Abaúj-torna');
    assert.equal(game.replaceSpecialCharacters(label.toUpperCase()), id);
    assert.ok(imglinks.original[game.replaceSpecialCharacters(label)]);
    assert.equal(game.getWikipediaLink(id, 'en', true), wikilinks[id].en);
    assert.equal(game.getWikipediaLink(label, 'en', true), wikilinks[id].en);
    const item = { firstChild: { innerHTML: label } };
    game.document = { getElementById: () => ({ id: 'list' }), querySelectorAll: () => [item] };
    assert.equal(game.selectCountyItem({ getAttribute: () => 'list' }, id), item);
    assert.equal(game.selectCountyItem({ getAttribute: () => 'list' }, id.toUpperCase()), item);
});
