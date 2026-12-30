/**
 * @jest-environment jsdom
 */

var SVGscripts = require('../../main/javascript/handleSVG.js');
var { replaceSpecialCharacters } = require('../../main/javascript/utilities.js');
var { titleCase, compressNum, distanceOf, getDirOfVector, removeFromArray } = require('../../main/javascript/utilities.js');

beforeAll(() => {
    global.replaceSpecialCharacters = replaceSpecialCharacters;
    global.titleCase = titleCase;
    global.compressNum = compressNum;
    global.distanceOf = distanceOf;
    global.getDirOfVector = getDirOfVector;
    globalThis.removeFromArray = removeFromArray;
});

test('convert titles into ids', () => {
    let parent = document.createElement('div');
    parent.id = "testParent";
    let SVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    let g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    let path1  = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    let path2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    let path3 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    g.appendChild(path1);
    g.appendChild(path2);
    g.appendChild(path3);
    SVG.appendChild(g);
    parent.appendChild(SVG);
    document.body.appendChild(parent);

    path1.id = "testPath1";
    path1.setAttribute('title', 'Test Path 1');
    path2.id = "testPath2";
    path2.setAttribute('title', 'test path 2');
    path3.id = "testPath3";
    path3.setAttribute('name', 'test–path–3');

    SVGscripts.titleToId('testParent');

    expect(path1.id).toBe('Test–Path–1');
    expect(path2.id).toBe('Test–Path–2');
    expect(path3.id).toBe('Test–Path–3');
});

test('make the SVG image standardised', () => {
    let parent = document.createElement('div');
    parent.id = "testParent";
    let SVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    let group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    SVG.appendChild(group);
    parent.appendChild(SVG);
    document.body.appendChild(parent);

    SVGscripts.rectifyImage('testParent');

    expect(document.querySelector(`#testParent > svg > g#textgroup`)).not.toBeNull();
});

test('compress SVG file', () => {
    let parent = document.createElement('div');
    let SVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    SVG.innerHTML = `
        <g id="textgroup">
            <text x="100" y="100">Test</text>
        </g>


    `;
    parent.appendChild(SVG);
    document.body.appendChild(parent);
    let oldLength = SVG.innerHTML.length;

    SVGscripts.makeSpaceInSVG(SVG);

    expect(SVG.innerHTML.length).toBeLessThan(oldLength);
});

test('bring paths under a group', () => {
    let parent = document.createElement('div');
    parent.id = "testParent";
    let SVG = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    let path1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    let path2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    SVG.appendChild(path1);
    SVG.appendChild(path2);
    parent.appendChild(SVG);
    document.body.appendChild(parent);

    console.log(SVG.children[0].childNodes.length);

    SVGscripts.pathUnderGroup('testParent');

    expect(SVG.children.length).toBe(1);
    expect(SVG.children[0].children.length).toBe(2);
});

test('change data by ratio', () => {
    let data = [23, 34, "test"]

    let newData = SVGscripts.adjustMetaData(data, 2);

    expect(newData).toStrictEqual([11.5, 17, NaN]);
});

test('check if a point is on a path', () => {
    let svg  = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    let path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.appendChild(path)
    path.setAttribute('d', 'M 0 0 L 0 100 L 100 100 L -100 0 z');
    let point1 = {x: 50, y: 50};
    let point2 = {x: 50, y: 150};

    let isOnPath1 = SVGscripts.isPointInPath(point1.x, point1.y, path);
    let isOnPath2 = SVGscripts.isPointInPath(point2.x, point2.y, path);

    expect(isOnPath1).toBe("SVG Point is not supported.");
    expect(isOnPath2).toBe("SVG Point is not supported.");
});

test('move a path with relative commands', () => {
    let path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M 1,1 l 0,100 l 100,100 l -100,0 z');

    let newPath1 = SVGscripts.movePath(path.getAttribute('d'), 50, 50);
    let newPath2 = SVGscripts.movePath(path.getAttribute('d'), undefined, undefined, 50, 50);

    expect(newPath1).toBe('M 51,51 l 0,100 l 100,100 l -100,0 z');
    expect(newPath2).toBe('M 50,50 l 0,100 l 100,100 l -100,0 z');
});

test('make path data relative', () => {
    let path1data = 'M 1,1 L 1,101 L 101,101 L 1,1 l -2,4 z';
    let path2data = 'M 301.193,107.049 C 302.593,108.309 304.303,109.309 305.713,110.599 C 306.883,110.299 307.983,109.729 309.243,109.969 C 310.763,110.539 311.343,112.129 311.373,113.629 C 313.723,114.649 316.623,114.769 319.333,114.879 C 318.863,118.079 322.893,119.069 322.413,122.279 C 322.743,122.939 323.663,123.089 323.843,123.849 C 323.643,125.499 323.263,127.089 322.543,128.599 C 322.933,130.719 324.893,132.429 324.863,134.789 C 322.743,136.969 322.303,139.819 323.363,142.659 C 320.353,148.139 315.403,143.639 311.313,144.949 C 309.663,145.479 309.423,147.199 307.363,147.639 C 307.503,149.599 305.763,150.669 304.563,151.889 C 303.653,154.519 302.973,156.859 301.303,159.049 C 303.993,161.219 305.923,163.549 305.953,167.059 C 304.433,168.539 303.873,170.769 302.543,172.109 C 301.263,172.189 299.843,172.599 299.143,173.759 C 298.043,173.519 297.253,172.639 297.083,171.549 C 294.753,168.319 290.393,169.219 287.963,166.539 C 286.283,163.159 289.173,158.079 285.773,155.689 C 285.313,152.429 289.933,149.369 285.873,146.649 C 287.293,144.259 287.293,141.239 286.513,138.629 C 284.233,136.879 285.533,133.659 283.253,132.019 C 282.633,129.919 285.013,129.139 285.783,127.599 C 286.433,125.849 284.503,125.119 283.923,123.829 C 286.013,122.059 284.603,118.039 287.393,117.309 C 288.733,116.879 288.653,115.149 289.853,114.539 C 293.093,114.829 296.493,111.399 293.583,108.599 C 294.953,107.579 295.573,106.019 296.823,104.929 C 298.124,105.89 299.253,107.54 301.193,107.049 z';

    let newpathdata1 = SVGscripts.absToRel(path1data);
    let newpathdata2 = SVGscripts.absToRel(path2data);

    expect(newpathdata1).toBe('M 1,1 l 0,100 l 100,0 l -100,-100 l -2,4 z');
    expect(newpathdata2).toBe('M 301.193,107.049 c 1.4,1.26 3.11,2.26 4.52,3.55 c 1.17,-0.3 2.27,-0.87 3.53,-0.63 c 1.52,0.57 2.1,2.16 2.13,3.66 c 2.35,1.02 5.25,1.14 7.96,1.25 c -0.47,3.2 3.56,4.19 3.08,7.4 c 0.33,0.66 1.25,0.81 1.43,1.57 c -0.2,1.65 -0.58,3.24 -1.3,4.75 c 0.39,2.12 2.35,3.83 2.32,6.19 c -2.12,2.18 -2.56,5.03 -1.5,7.87 c -3.01,5.48 -7.96,0.98 -12.05,2.29 c -1.65,0.53 -1.89,2.25 -3.95,2.69 c 0.14,1.96 -1.6,3.03 -2.8,4.25 c -0.91,2.63 -1.59,4.97 -3.26,7.16 c 2.69,2.17 4.62,4.5 4.65,8.01 c -1.52,1.48 -2.08,3.71 -3.41,5.05 c -1.28,0.08 -2.7,0.49 -3.4,1.65 c -1.1,-0.24 -1.89,-1.12 -2.06,-2.21 c -2.33,-3.23 -6.69,-2.33 -9.12,-5.01 c -1.68,-3.38 1.21,-8.46 -2.19,-10.85 c -0.46,-3.26 4.16,-6.32 0.1,-9.04 c 1.42,-2.39 1.42,-5.41 0.64,-8.02 c -2.28,-1.75 -0.98,-4.97 -3.26,-6.61 c -0.62,-2.1 1.76,-2.88 2.53,-4.42 c 0.65,-1.75 -1.28,-2.48 -1.86,-3.77 c 2.09,-1.77 0.68,-5.79 3.47,-6.52 c 1.34,-0.43 1.26,-2.16 2.46,-2.77 c 3.24,0.29 6.64,-3.14 3.73,-5.94 c 1.37,-1.02 1.99,-2.58 3.24,-3.67 c 1.301,0.961 2.43,2.611 4.37,2.12 z');
});

test('compute position data of a relative path', () => {
    let pathdata1 = 'M 1,1 l 0,100 l 100,0 l -100,-100 l -2,4 z';
    let pathdata2 = 'M 301.193,107.049 c 1.4,1.26 3.11,2.26 4.52,3.55 c 1.17,-0.3 2.27,-0.87 3.53,-0.63 c 1.52,0.57 2.1,2.16 2.13,3.66 c 2.35,1.02 5.25,1.14 7.96,1.25 c -0.47,3.2 3.56,4.19 3.08,7.4 c 0.33,0.66 1.25,0.81 1.43,1.57 c -0.2,1.65 -0.58,3.24 -1.3,4.75 c 0.39,2.12 2.35,3.83 2.32,6.19 c -2.12,2.18 -2.56,5.03 -1.5,7.87 c -3.01,5.48 -7.96,0.98 -12.05,2.29 c -1.65,0.53 -1.89,2.25 -3.95,2.69 c 0.14,1.96 -1.6,3.03 -2.8,4.25 c -0.91,2.63 -1.59,4.97 -3.26,7.16 c 2.69,2.17 4.62,4.5 4.65,8.01 c -1.52,1.48 -2.08,3.71 -3.41,5.05 c -1.28,0.08 -2.7,0.49 -3.4,1.65 c -1.1,-0.24 -1.89,-1.12 -2.06,-2.21 c -2.33,-3.23 -6.69,-2.33 -9.12,-5.01 c -1.68,-3.38 1.21,-8.46 -2.19,-10.85 c -0.46,-3.26 4.16,-6.32';
    let pathData3 = 'M 1,1 l 0,100 l 100,0 l -100,-100 z h 200 v 100';

    let posData1 = SVGscripts.trackPath(pathdata1);
    let posData2 = SVGscripts.trackPath(pathdata2);
    let posData3 = SVGscripts.trackPath(pathdata2, {}, "", true, false, true);
    let posData4 = SVGscripts.trackPath(pathdata2, {}, "", true, true, false);
    let posData5 = SVGscripts.trackPath(pathdata2, {}, "", true, false, false, 0.01);
    let posData6 = SVGscripts.trackPath(pathData3);

    expect(posData1).toStrictEqual({x: -1, y: 1, width: 102, height: 100, midx: 50, midy: 51});
    expect(posData2).toStrictEqual({x: 285.773, y: 109.914, width: 39.09, height: 63.845, midx: 305.318, midy: 141.836});
    expect(posData3).toStrictEqual({x: 285.773, y: 109.914, width: 39.09, height: 63.845, midx: 305.318, midy: 141.836});
    expect(posData4).toStrictEqual({x: 285.773, y: 109.914, width: 39.09, height: 63.845, midx: 305.318, midy: 141.836});
    expect(posData5).toStrictEqual({x: 285.873, y: 109.912, width: 38.99, height: 63.847, midx: 305.368, midy: 141.835});
    expect(posData6).toStrictEqual({x: 1, y: 1, width: 200, height: 100, midx: 101, midy: 51});
});

test('get dist and dir of two paths', () => {
    let pathdata1 = 'M 1,1 l 0,100 l 100,0 l -100,-100';
    let pathdata2 = 'M 200,1 v 100 z';
    let pathdata3 = 'M 68.47311,12.23341 c 0,0 -16.990845,-1.699085 -18.859838,-1.699085  c -1.868993,0 -9.854692,-22.597826 -16.990846,7.815789 c -7.136156,30.413615 10.194507,32.1127 19.029746,29.224257 c 8.835242,-2.888445 19.879291,-8.495424 19.879291,-8.495424 c 0,0 -11.723684,-1.868993 -6.116703,-10.024599 c 5.606978,-8.155607 16.48112,-9.854691 17.160753,-9.854691 c 0.679635,0 -1.699083,-2.718536 -1.699083,-2.718536 z';

    let distDir1 = SVGscripts.trackPath(pathdata1, {}, pathdata2);
    let distDir2 = SVGscripts.trackPath(pathdata1, {}, pathdata3);
    let distDir3 = SVGscripts.trackPath(pathdata2, {}, pathdata3);
    let distDir4 = SVGscripts.trackPath(pathdata3, {}, pathdata3);
    let distDir5 = SVGscripts.trackPath(pathdata1, {}, pathdata3, true);
    let distDir6 = SVGscripts.trackPath(pathdata1, {}, pathdata3, false, true);
    let distDir7 = SVGscripts.trackPath(pathdata1, {}, pathdata3, false, false, true);
    let distDir8 = SVGscripts.trackPath(pathdata1, {}, pathdata3, false, false, false, 0.01);
    let distDir9 = SVGscripts.trackPath(pathdata1, {}, pathdata3, false, false, true, 0.01);

    expect(distDir1).toStrictEqual({'closest-border': 99, dir: 315});
    expect(distDir2).toStrictEqual({'closest-border': 49.5, dir: 260});
    expect(distDir3).toStrictEqual({'closest-border': 100.8, dir: 95});
    expect(distDir4).toStrictEqual({'closest-border': 0, dir: NaN});
    expect(distDir5).toStrictEqual({'closest-border': 49.5, 'dir': 260, 'height': 100, 'midx': 51, 'midy': 51, 'width': 100, 'x': 1, 'y': 1});
    expect(distDir6).toStrictEqual({'closest-border': 49.5, dir: 260});
    expect(distDir7).toStrictEqual({'closest-border': 20.9, dir: 302});
    expect(distDir8).toStrictEqual({'closest-border': 49.5, dir: 260});
    expect(distDir9).toStrictEqual({'closest-border': 10.9, dir: 352});
});

test('get the furthest territory from solution and neighbours', () => {
    let template = document.createElement('template');
    document.body.appendChild(template);
    template.id = 'mapTemplate';
    let SVGimage = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    SVGimage.id = 'mapSVG';
    SVGimage.innerHTML = `
        xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd"
        xmlns="http://www.w3.org/2000/svg"
        xmlns:svg="http://www.w3.org/2000/svg">
        <g>
            <path
            d="M 1,1 l 0,100 l 100,0 l -100,-100 z"
            id="path1" />
            <path
            d="M 101,101 V 1 H 1 Z"
            id="path2" />
            <path
            d="M 101,1 V 101 H 201 Z"
            id="path3" />
            <path
            d="M 201,101 V 1 h -100 z"
            id="path4" />
            <path
            d="m 87,101 h 32 l 3,28 -50,-0 z"
            id="path10" />
            <path
            d="M 0,129 V 229 H 100 Z"
            id="path11" />
            <path
            d="M 100,229 V 129 H 0 Z"
            id="path12" />
            <path
            d="m 100,129 v 100 h 100 z"
            id="path13" />
            <path
            d="M 200,229 V 129 h -100 z"
            id="path14" />
        </g>
    `;
    template.appendChild(SVGimage);
    globalThis.solutionPath = SVGscripts.absToRel("M 101,101 V 1 H 1 Z");
    globalThis.Solution = "path2";
    globalThis.closestTerritories = [];
    globalThis.metaData = SVGscripts.trackPath(solutionPath)

    let furthestPath = SVGscripts.getFurthest('mapTemplate', solutionPath);

    expect(furthestPath).toStrictEqual({"dist": 235.46761985462035, "name": "path13"});
    expect(closestTerritories).toStrictEqual([{"dist": 60, "name": "path1"}, {"dist": 127.27922061357856, "name": "path3"}]);

    SVGscripts.getNeighbours();

    expect(closestTerritories).toStrictEqual([{"dist": 50, "name": "path1"}, {"dist": 141.4213562373095, "name": "path3"}, {"dist": 100, "name": "path4"}]);
});

test('get metadata from SVG when there is a full metadata available', () => {
    let mapMeta = document.createElement('div');
    document.body.appendChild(mapMeta);
    mapMeta.id = 'mapMetadata';
    mapMeta.setAttribute('placeholder', 'ph1');
    mapMeta.setAttribute('scale', 1.3);
    let ph1 = document.createElement('div'), ph2 = document.createElement('div');
    ph1.id = 'ph-1';
    ph2.id = 'ph-2';
    document.body.appendChild(ph1);
    document.body.appendChild(ph2);
    ph1.setAttribute('placeholder', 'a');
    ph2.setAttribute('placeholder', 'b');
    globalThis.Scale = 1;

    SVGscripts.getImageMetadata();

    expect(Scale).toBe(1.3);
    expect(ph1.getAttribute('lnph')).toBe('ph1');
    expect(ph2.getAttribute('lnph')).toBe('ph1');
});

test('get metadata from SVG when there is no full metadata available', () => {
    document.body.innerHTML = '';
    let mapMeta = document.createElement('div');
    document.body.appendChild(mapMeta);
    mapMeta.id = 'mapMetadata';
    let ph1 = document.createElement('div'), ph2 = document.createElement('div'), ph3 = document.createElement('div');
    ph1.id = 'ph-1';
    ph2.id = 'ph-2';
    ph3.id = 'ph-3';
    ph1.setAttribute('placeholder', 'a');
    ph2.setAttribute('placeholder', 'b');
    ph3.setAttribute('placeholder', 'c')
    document.body.appendChild(ph1);
    document.body.appendChild(ph2);
    document.body.appendChild(ph3);
    globalThis.Scale = 1;

    SVGscripts.getImageMetadata();

    expect(Scale).toBe(1);
    expect(ph1.getAttribute('lnph')).toBe('ph2');
    expect(ph2.getAttribute('lnph')).toBe('ph2');
});