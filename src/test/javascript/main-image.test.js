/**
 * @jest-environment jsdom
 */

const { createCoaImg, getCoaImages } = require('../../main/javascript/main-image.js');
const { deleteCookie, loadFromCookie } = require('../../main/javascript/data.js');
const { wikiMediaImageSearch } = require('../../main/javascript/utilities.js');

const cacheName = (territory) => `vardle-coa-original-${encodeURIComponent(territory)}`;
let availableImages;

beforeEach(() => {
    availableImages = new Set([
        'https://coa.example/known.png',
        'https://coa.example/missing.png',
        'https://coa.example/broken.png'
    ]);

    global.Image = class {
        set src(url) {
            Promise.resolve().then(() => {
                this.naturalWidth = availableImages.has(url) ? 1 : 0;
                if (this.naturalWidth > 0) this.onload();
                else this.onerror();
            });
        }
    };
    global.gameMap = 'Original';
    global.numberOfRounds = 6;
    global.CountyList = ['Known', 'Missing', 'Broken', 'Unused'];
    global.coaImages = [
        {name: 'Known', src: ''},
        {name: 'Missing', src: ''},
        {name: 'Broken', src: ''}
    ];
    global.data = {
        imglinks: {
            original: {
                Known: 'https://coa.example/known.png',
                Missing: '',
                Broken: 'https://coa.example/broken-old.png'
            }
        }
    };
    global.getWikipediaLink = jest.fn((territory) => territory);
    global.wikiMediaImageSearch = jest.fn((territory) => `https://coa.example/${territory.toLowerCase()}.png`);
    global.loadFromCookie = loadFromCookie;
    global.deleteCookie = deleteCookie;
});

afterEach(() => {
    for (const territory of CountyList) {
        deleteCookie(cacheName(territory));
    }
});

test('collects missing and failed links, caches them, and reuses the cache', async () => {
    await getCoaImages(true);

    expect(data.imglinks.original.Missing).toBe('https://coa.example/missing.png');
    expect(data.imglinks.original.Broken).toBe('https://coa.example/broken.png');
    expect(global.wikiMediaImageSearch).toHaveBeenCalledTimes(2);
    expect(global.getWikipediaLink.mock.calls.map(([name]) => name)).toEqual(['Missing', 'Broken']);
    expect(decodeURIComponent(loadFromCookie(cacheName('Missing')))).toBe(data.imglinks.original.Missing);
    expect(decodeURIComponent(loadFromCookie(cacheName('Broken')))).toBe(data.imglinks.original.Broken);

    data.imglinks.original.Missing = '';
    data.imglinks.original.Broken = '';
    global.wikiMediaImageSearch.mockClear();

    await getCoaImages(true);

    expect(data.imglinks.original.Missing).toBe('https://coa.example/missing.png');
    expect(data.imglinks.original.Broken).toBe('https://coa.example/broken.png');
    expect(global.wikiMediaImageSearch).not.toHaveBeenCalled();
});

test('does not collect Wikipedia links unless collection is allowed', async () => {
    global.numberOfRounds = 3;
    await getCoaImages();

    expect(global.wikiMediaImageSearch).not.toHaveBeenCalled();
});

test('shows a question mark when a COA link is missing or fails to load', () => {
    const missingContainer = document.createElement('div');
    const brokenContainer = document.createElement('div');

    createCoaImg(missingContainer, 'Missing');
    createCoaImg(brokenContainer, 'Broken');
    brokenContainer.firstElementChild.onerror();

    for (const [container, territory] of [
        [missingContainer, 'Missing'],
        [brokenContainer, 'Broken']
    ]) {
        expect(container.textContent).toBe('?');
        expect(container.firstElementChild.getAttribute('name')).toBe(territory);
    }
});

test('excludes capital coa for the Budapest map variant', async () => {
    global.gameMap = 'Budapest';
    global.CountyList = ['District'];
    global.coaImages = [{name: 'District', src: ''}];
    global.data.imglinks = {budapest: {}};

    await getCoaImages(true);

    expect(global.wikiMediaImageSearch).toHaveBeenCalledWith(
        'District',
        undefined,
        undefined,
        new Set(["file:coa hungary town budapest big.svg"]),
        new Set([["flag", "District"]]),
        new Set(["District"])
    );
});

test('does not use an unrelated article image when no coat-of-arms image matches', () => {
    const originalXMLHttpRequest = global.XMLHttpRequest;
    const requests = [];
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    global.XMLHttpRequest = class {
        open(method, url) {
            requests.push(url);
        }

        send() {
            this.response = JSON.stringify({
                query: {
                    pages: {
                        1: {
                            images: [{title: 'File:Unrelated_image.jpg'}]
                        }
                    }
                }
            });
            this.onload();
        }
    };

    try {
        expect(wikiMediaImageSearch('County')).toBeNull();
        expect(requests).toHaveLength(1);
    } finally {
        global.XMLHttpRequest = originalXMLHttpRequest;
        log.mockRestore();
    }
});

test('accepts a set of additional Wikipedia image key terms', () => {
    const originalXMLHttpRequest = global.XMLHttpRequest;
    const requests = [];
    const responses = [
        {
            query: {
                pages: {
                    1: {
                        images: [
                            {title: 'File:Town_Seal.png'},
                            {title: 'File:County_Seal.png'}
                        ]
                    }
                }
            }
        },
        {thumbnail: {url: 'https://upload.wikimedia.org/coa.png'}}
    ];
    global.XMLHttpRequest = class {
        open(method, url) {
            requests.push(url);
        }

        send() {
            this.response = JSON.stringify(responses.shift());
            this.onload();
        }
    };

    try {
        expect(wikiMediaImageSearch('County', new Set(['seal']), new Set(['town']))).toBe('https://upload.wikimedia.org/coa.png');
        expect(requests[1]).toContain('File:County_Seal.png');
    } finally {
        global.XMLHttpRequest = originalXMLHttpRequest;
    }
});

test('matches image keywords only as full words', () => {
    const originalXMLHttpRequest = global.XMLHttpRequest;
    const requests = [];
    const responses = [
        {
            query: {
                pages: {
                    1: {
                        images: [
                            {title: 'File:Flag_ó.png'},
                            {title: 'File:Sealing.png'},
                            {title: 'File:County_Seal.png'}
                        ]
                    }
                }
            }
        },
        {thumbnail: {url: 'https://upload.wikimedia.org/coa.png'}}
    ];
    global.XMLHttpRequest = class {
        open(method, url) {
            requests.push(url);
        }

        send() {
            this.response = JSON.stringify(responses.shift());
            this.onload();
        }
    };

    try {
        expect(wikiMediaImageSearch(
            'County',
            new Set(['seal']),
            new Set(),
            new Set(),
            new Set([['flag', 'ó']])
        )).toBe('https://upload.wikimedia.org/coa.png');
        expect(requests[1]).toContain('File:County_Seal.png');
    } finally {
        global.XMLHttpRequest = originalXMLHttpRequest;
    }
});

test('requires every word in an array fallback term to match', () => {
    const originalXMLHttpRequest = global.XMLHttpRequest;
    const requests = [];
    const responses = [
        {
            query: {
                pages: {
                    1: {
                        images: [
                            {title: 'File:Flag.svg'},
                            {title: 'File:County_Flag_ó.svg'}
                        ]
                    }
                }
            }
        },
        {thumbnail: {url: 'https://upload.wikimedia.org/coa.png'}}
    ];
    global.XMLHttpRequest = class {
        open(method, url) {
            requests.push(url);
        }

        send() {
            this.response = JSON.stringify(responses.shift());
            this.onload();
        }
    };

    try {
        expect(wikiMediaImageSearch(
            'County',
            new Set(['coat of arms']),
            new Set(),
            new Set(),
            new Set([['flag', 'ó']])
        )).toBe('https://upload.wikimedia.org/coa.png');
        expect(requests[1]).toContain('File:County_Flag_ó.svg');
    } finally {
        global.XMLHttpRequest = originalXMLHttpRequest;
    }
});

test('uses the secondary territory keyword to choose among candidates, otherwise keeps the first', () => {
    const originalXMLHttpRequest = global.XMLHttpRequest;
    const requests = [];
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    const responses = [
        {
            query: {
                pages: {
                    1: {
                        images: [
                            {title: 'File:Coa_Other.svg'},
                            {title: 'File:Coa_County.svg'}
                        ]
                    }
                }
            }
        },
        {thumbnail: {url: 'https://upload.wikimedia.org/coa.png'}},
        {
            query: {
                pages: {
                    1: {
                        images: [
                            {title: 'File:Coa_Other.svg'},
                            {title: 'File:Coa_Another.svg'}
                        ]
                    }
                }
            }
        },
        {thumbnail: {url: 'https://upload.wikimedia.org/coa.png'}}
    ];
    global.XMLHttpRequest = class {
        open(method, url) {
            requests.push(url);
        }

        send() {
            this.response = JSON.stringify(responses.shift());
            this.onload();
        }
    };

    try {
        const search = (secondaryTerms) => wikiMediaImageSearch(
            'County',
            new Set(['coa']),
            new Set(),
            new Set(),
            new Set(),
            secondaryTerms
        );

        expect(search(new Set(['County']))).toBe('https://upload.wikimedia.org/coa.png');
        expect(search(new Set(['County']))).toBe('https://upload.wikimedia.org/coa.png');

        expect(requests[1]).toContain('File:Coa_County.svg');
        expect(requests[3]).toContain('File:Coa_Other.svg');
    } finally {
        global.XMLHttpRequest = originalXMLHttpRequest;
        log.mockRestore();
    }
});
