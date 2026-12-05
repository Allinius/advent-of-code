const fs = require('fs');
const assert = require('assert');


const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split(' ')
        .map(part => {
            const inst = part.slice(1, -1);
            if (inst === 'oct') {
                return { type: 'oct' }
            }
            if (inst === 'bksp') {
                return { type: 'bksp' }
            }
            if (inst.split('->').length === 2) {
                const [from, to] = inst.split('->');
                return { type: 'replace', from, to };
            }
            if (inst[0] === '*') {
                return { type: 'multiply', value: parseInt(inst.slice(1)) };
            }
            if (inst[0] === '/') {
                return { type: 'divide', value: parseInt(inst.slice(1)) };
            }
            return { type: 'append', value: inst };
        });
};


const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

const applyInstruction = (current, instruction, maxDigits = Infinity) => {
    let newCurrent = current;
    if (instruction.type === 'append') {
        newCurrent = (current === '0' ? '' : current) + instruction.value;
    } else if (instruction.type === 'replace') {
        newCurrent = current.replaceAll(instruction.from, instruction.to);
    } else if (instruction.type === 'multiply') {
        newCurrent = (parseInt(current) * instruction.value).toString();
    } else if (instruction.type === 'divide') {
        newCurrent = Math.floor(parseInt(current) / instruction.value).toString();
    } else if (instruction.type === 'oct') {
        newCurrent = parseInt(current).toString(8);
    } else if (instruction.type === 'bksp') {
        newCurrent = current.length > 1 ? current.slice(0, -1) : '0';
    }
    return newCurrent.length > maxDigits ? current : newCurrent;
}

const getPossibleOutputs = (possibleInstructions, maxPresses, current = '0', pressed = []) => {
    if (pressed.length === maxPresses) {
        return new Set([current]);
    }
    
    const outputs = new Set();
    for (const instruction of possibleInstructions) {
        const newCurrent = applyInstruction(current, instruction);
        const newPressed = [...pressed, instruction];
        const newOutputs = getPossibleOutputs(possibleInstructions, maxPresses, newCurrent, newPressed);

        for (const output of newOutputs) {
            outputs.add(output);
        }
    }
    
    return outputs;
};

const partOne = (instructions) => {
    const possibleOutputs = getPossibleOutputs(instructions, 3);
    return Array.from(possibleOutputs).reduce((sum, output) => sum + parseInt(output), 0);
};

const getPossibleOutputsMaxDigits = (possibleInstructions, maxDigits) => {
    const outputs = new Set(['0']);
    const visited = new Set(['0']);
    const stack = ['0'];

    while (stack.length > 0) {
        const current = stack.pop();
        for (const instruction of possibleInstructions) {
            const newCurrent = applyInstruction(current, instruction, maxDigits);

            if (visited.has(newCurrent)) {
                continue;
            }

            visited.add(newCurrent);
            outputs.add(newCurrent);
            stack.push(newCurrent);
        }
    }
    return outputs;
};

const partTwo = (instructions) => {
    const possibleOutputs = getPossibleOutputsMaxDigits(instructions, 4);
    return Array.from(possibleOutputs).reduce((sum, output) => sum + parseInt(output), 0);
};

assert.equal(partOne(inputSmall), 4268);
console.log(partOne(input));
assert.equal(partTwo(inputSmall), 35332647);
console.log(partTwo(input));