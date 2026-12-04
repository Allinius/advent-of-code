const fs = require('fs');
const assert = require('assert');

const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n')
        .map(line => line.split(''));
};

const inputSmall = parseInput('input-small.txt');
const inputSmall2 = parseInput('input-small2.txt');
const input = parseInput('input.txt');

const checkInstructionLength = (barcode, length) => {
    const instruction = barcode.slice(0, length);
    for (let i = 0; i < barcode.length; i++) {
        const barcodeCell = barcode[i];
        const instructionCell = instruction[i % length];
        if (barcodeCell !== '?' && instructionCell !== '?' && barcodeCell !== instructionCell) {
            return false;
        }
        if (instructionCell === '?' && barcodeCell !== '?') {
            instruction[i % length] = barcodeCell;
        }
    }
    return true;
}

const minInstructionLength = (barcode) => {
    for (let length = 1; length <= barcode.length; length++) {
        if (checkInstructionLength(barcode, length)) {
            return length;
        }
    }
    return barcode.length;
}

const partOne = (barcodes) => {
    return barcodes.reduce((count, barcode) => count + minInstructionLength(barcode), 0);
};

const partTwo = (barcodes) => {
    const longCode = barcodes.reduce((longCode, barcode) => longCode.concat(barcode), []);
    return minInstructionLength(longCode);
}

assert.equal(partOne(inputSmall), 16);
console.log(partOne(input));
assert.equal(partTwo(inputSmall2), 16);
console.log(partTwo(input));