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

const partTwo = (input) => {
    const biggestOrder = 'rvbgyo';
    const sorted = input
        .split('')
        .sort((a, b) => biggestOrder.indexOf(a) - biggestOrder.indexOf(b))
        .join('');
    return partOne(sorted);
};

assert.equal(partOne('obbvb'), 16);
assert.equal(partOne('roygbv'), 11);
assert.equal(partOne('vbgyor'), 30);
assert.equal(partOne('vvvvvv'), 35);
console.log(partOne(input));
assert.equal(partTwo('rybryb'), 32);
console.log(partTwo(input));
