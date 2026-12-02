const fs = require('fs');
const assert = require('assert');

const parseInput = (fileName) => {
    return fs.readFileSync(fileName, 'utf-8').replace(/\r/g, '');
};

const input = parseInput('input.txt');

const getIndex = (letter) => {
    return 'roygbv'.indexOf(letter);
};

const getIndices = (input) => {
    return input.split('').map(getIndex);
};

const getDistance = (currIndex, newIndex) => {
    if (newIndex > currIndex) {
        return newIndex - currIndex;
    } else {
        return 6 - currIndex + newIndex;
    }
};

const partOne = (input) => {
    const indices = getIndices(input);
    let currPos = 0;
    let currIndex = 0;
    for (const newIndex of indices) {
        currPos = currPos + getDistance(currIndex, newIndex);
        currIndex = newIndex;
    }
    return currPos;
};

const getCounts = (ids) => {
    return ids.reduce((counts, id) => {
        if (counts[id] === undefined) {
            counts[id] = 1;
        } else {
            counts[id]++;
        }
        return counts;
    }, {});
};

const findBiggestMove = (counts, currIndex) => {
    let biggestMove = 0;
    let biggestId = '';
    for (const [id, count] of Object.entries(counts)) {
        if (count === 0) {
            continue;
        }
        const newIndex = Number(id);
        const distance = getDistance(currIndex, newIndex);
        if (distance > biggestMove) {
            biggestMove = distance;
            biggestId = id;
        }
    }
    return { id: Number(biggestId), move: biggestMove };
};

const partTwo = (input) => {
    const indices = getIndices(input);
    const counts = getCounts(indices);
    let currPos = 0;
    let currIndex = 0;
    for (const _ of indices) {
        const { id, move } = findBiggestMove(counts, currIndex);
        currPos = currPos + move;
        currIndex = id;
        counts[id]--;
    }
    return currPos;
};

assert.equal(partOne('obbvb'), 16);
assert.equal(partOne('roygbv'), 11);
assert.equal(partOne('vbgyor'), 30);
assert.equal(partOne('vvvvvv'), 35);
console.log(partOne(input));
assert.equal(partTwo('rybryb'), 32);
console.log(partTwo(input));
