const fs = require('fs');
const assert = require('assert');

const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n')
        .map(Number);
};

const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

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

const partOne = (ids) => {
    const counts = getCounts(ids);
    const topThree = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id, count]) => Number(id));
    return topThree.reduce((res, id) => res * id, 1);
};

const partTwo = (ids) => {
    const counts = getCounts(ids);
    const bottomThree = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .reverse()
        .slice(0, 3)
        .map(([id, count]) => Number(id));
    return bottomThree.reduce((res, id) => res * id, 1);
};

assert.equal(partOne(inputSmall), 186276);
console.log(partOne(input));
assert.equal(partTwo(inputSmall), 193050);
console.log(partTwo(input));
