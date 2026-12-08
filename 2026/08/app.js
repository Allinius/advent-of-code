const fs = require('fs');
const assert = require('assert');

const parseInput = (fileName) => {
    const parts = fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => line.split(': ')[1]);
    return {
        seed: parts[0],
        start: Number(parts[1]),
        length: Number(parts[2]),
    };
};

const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

const expandedLength = (seed, step) => {
    return seed.length + (step * (step + 1)) / 2;
};

const getStep = (seed, index) => {
    let step = 0;
    let stringLength = seed.length;

    while (stringLength <= index) {
        stringLength = expandedLength(seed, ++step);
    }

    return { step, stringLength };
};

const decodeChar = (seed, index) => {
    let i = index;
    while (i >= seed.length) {
        const { step, stringLength } = getStep(seed, i);
        const chunkPos = stringLength - i - 1;
        i = step + chunkPos - 1;
    }
    return seed[i];
};

const partOne = ({ seed, start, length }) => {
    let password = '';
    for (let i = 0; i < length; i++) {
        password += decodeChar(seed, start + i - 1);
    }
    return password;
};

const partTwo = ({ seed, start, length }) => {
    let password = '';
    const d = 100000000000000;
    for (let i = 0; i < length; i++) {
        password += decodeChar(seed, d + start + i - 1);
    }
    return password;
};

assert.equal(partOne(inputSmall), 'dceacbed');
console.log(partOne(input));
assert.equal(partTwo(inputSmall), 'edebcaac');
console.log(partTwo(input));
