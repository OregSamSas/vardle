/**
 * @jest-environment node
 */

var dataLoading = require('../../main/javascript/data.js');
// Mock localStorage
const localStorageMock = (() => {
    let store = {};
    let Language = "";
    return {
        getItem: jest.fn((key) => store[key] || null),
        setItem: jest.fn((key, value) => {
            store[key] = value.toString();
        }),
        removeItem: jest.fn((key) => {
            delete store[key];
        }),
        clear: jest.fn(() => {
            store = {};
        }),
    };
})();

// Improved Mock Cookies
const documentMock = (() => {
    let cookieString = "";
    return {
        get cookie() {
            return cookieString;
        },
        set cookie(value) {
            const newCookies = value.split("; ");
            let [cookieName, cookieValue] = ["", ""]
            let cookies = cookieString.split("; ");
            for (let i = 0; i < newCookies.length; i++) {
                [cookieName, cookieValue] = newCookies[i].split("=");
                if (cookieName === "") return; // Invalid cookie (no name)
                if (cookieName === "expires") {
                    const expires = new Date(cookieValue);
                    const currentDate = new Date();
                    if (expires < currentDate) {
                        cookies.pop(); // Delete the last cookie from the cookies array, if it already expired
                    }
                } else {
                    // Check if the cookie already exists and remove it before setting
                    // (expires is not considered here, because there can be more of them)
                    cookies = cookies.filter(cookie => !cookie.startsWith(cookieName + "="));
                }
                cookies.push(`${cookieName}=${cookieValue}`); // Add new cookie
            }
            cookieString = cookies.join("; ");
        },
        // Utility function to get a specific cookie value by name
        getCookieValue(name) {
            const nameEQ = name + "=";
            const ca = cookieString.split(';');
            for(let i=0;i < ca.length;i++) {
                let c = ca[i];
                while (c.charAt(0)==' ') c = c.substring(1,c.length);
                if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length,c.length);
            }
            return null;
        },
        // Utility function to clear all cookies (for testing purposes)
        clearCookies() {
            cookieString = "";
        }
    };
})();

// Set the mock to replace the localStorage and document global variables before tests
beforeAll(() => {
    global.localStorage = localStorageMock;
    global.document = documentMock;
});

// Optionally, clear the mock store and reset functions after each test
afterAll(() => {
    localStorage.clear();
    document.clearCookies();
    jest.resetAllMocks();
});

test('saves piece of data (string) and loads it (the same value)', () => {
     let item = "test";
     let value = "value"

     dataLoading.saveToLoc(item, value);
     let loadedValue = dataLoading.loadLoc(item);

     expect(loadedValue).toBe(value);
 });

test('saves piece of data (number) and loads it (the same value)', () => {
    let item = "test";
    let value = 123;

    dataLoading.saveToLoc(item, value);
    let loadedValue = dataLoading.loadLoc(item);

    expect(loadedValue).toBe(value);
});

test('saves piece of data (boolean) and loads it (the same value)', () => {
    let itemTrue = "test";
    let valueTrue = true;
    let itemFalse = "test2";
    let valueFalse = false;

    dataLoading.saveToLoc(itemTrue, valueTrue);
    let loadedValueTrue = dataLoading.loadLoc(itemTrue);
    dataLoading.saveToLoc(itemFalse, valueFalse);
    let loadedValueFalse = dataLoading.loadLoc(itemFalse);

    expect(loadedValueTrue).toBe(valueTrue);
    expect(loadedValueFalse).toBe(valueFalse);
});

test('clears local storage', () => {
    let item = "test";
    let value = "value";

    dataLoading.saveToLoc(item, value);
    dataLoading.clearLocalStorage();
    let loadedValue = dataLoading.loadLoc(item);

    expect(loadedValue).toBe(null);
});

test('try load all data from Local Storage, when there is nothing stored', () => {
    let Language = "test";

    dataLoading.loadFromLocal();

    expect(Language).toBe("test");
});

test('try load all data from Local Storage, when there is something stored', () => {
    Language = "test"
    globalThis.mainTheme = "light";
    globalThis.numberOfTries = 2;
    globalThis.distanceUnit = "m";
    globalThis.mapTheme = "";
    globalThis.mapLabelsDefault = "";
    globalThis.hideShape = false;
    globalThis.rotateShape = false;
    globalThis.sizePercent = true;
    globalThis.arabicInSuggestions = false;
    globalThis.computingMethod = "borders";
    globalThis.swapCoasAndShapes = true;
    let item = "lang";
    let value = 2;

    dataLoading.saveToLoc(item, value);
    dataLoading.saveToLoc("theme", "test");
    dataLoading.saveToLoc("tries", 3);
    dataLoading.saveToLoc("unit", "test");
    dataLoading.saveToLoc("map", "test");
    dataLoading.saveToLoc("labels", false);
    dataLoading.saveToLoc("hide", true);
    dataLoading.saveToLoc("rotate", false);
    dataLoading.saveToLoc("size", true);
    dataLoading.saveToLoc("usearabicnums", true);
    dataLoading.saveToLoc("borders", "test");
    dataLoading.saveToLoc("coasinstead", false);
    dataLoading.loadFromLocal();

    expect(Language).toBe(value);
});

test('saves list of data to cookies and loads it', () => {
    let items = { "test": "value", "test2": "value2" };

    dataLoading.saveToCookie(items);
    let loadedValue = dataLoading.loadFromCookie("test");
    let loadedValue2 = dataLoading.loadFromCookie("test2");

    expect(loadedValue).toBe(items["test"]);
    expect(loadedValue2).toBe(items["test2"]);
});

test('deletes a cookie and checks if it is deleted', () => {
    let item = "test";
    let value = "value";

    dataLoading.saveToCookie({ item: value });
    dataLoading.deleteCookie(item);
    let loadedValue = dataLoading.loadFromCookie(item);

    expect(loadedValue).toBe(null);
});
