const fs = require('fs');
const assert = require('assert');
const {
    intervalUnion,
    intervalIntersection,
} = require('../../common/number-utils');

const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => {
            const [action, conditionPart] = line.slice(6).split(' if ');
            let value, operation, condition, conditionValue;
            if (action.includes(' + ')) {
                [_, value] = action.split(' + ');
                operation = '+';
            } else {
                [value] = action.split(' - ');
                operation = '-';
            }
            if (conditionPart) {
                if (conditionPart.includes(' > ')) {
                    [_, conditionValue] = conditionPart.split(' > ');
                    condition = '>';
                } else {
                    [_, conditionValue] = conditionPart.split(' < ');
                    condition = '<';
                }
            }
            return {
                value: Number(value),
                operation,
                condition,
                conditionValue:
                    conditionValue != null ? Number(conditionValue) : undefined,
            };
        });
};

const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

const runInstruction = (instruction, acc) => {
    if (instruction.condition === '>' && acc <= instruction.conditionValue) {
        return acc;
    }
    if (instruction.condition === '<' && acc >= instruction.conditionValue) {
        return acc;
    }

    if (instruction.operation === '+') {
        return instruction.value + acc;
    }
    return instruction.value - acc;
};

const partOne = (instructions, initialValue = 2026) => {
    let acc = initialValue;
    instructions.forEach((instruction) => {
        acc = runInstruction(instruction, acc);
    });
    return acc;
};

const inverseInstruction = (instruction, accRange) => {
    const solutions = [];
    const prevAccRange =
        instruction.operation === '+'
            ? {
                  start: accRange.start - instruction.value,
                  end: accRange.end - instruction.value,
              }
            : {
                  start: instruction.value - accRange.end + 1,
                  end: instruction.value - accRange.start + 1,
              };

    if (instruction.condition) {
        const satisfyInterval =
            instruction.condition === '>'
                ? {
                      start: instruction.conditionValue + 1,
                      end: Infinity,
                  }
                : {
                      start: -Infinity,
                      end: instruction.conditionValue,
                  };
        const satisfyIntersection = intervalIntersection([
            prevAccRange,
            satisfyInterval,
        ]);
        if (satisfyIntersection) {
            solutions.push(satisfyIntersection);
        }

        const rejectInterval =
            instruction.condition === '>'
                ? { start: -Infinity, end: instruction.conditionValue + 1 }
                : { start: instruction.conditionValue, end: Infinity };
        const rejectIntersection = intervalIntersection([
            accRange,
            rejectInterval,
        ]);
        if (rejectIntersection) {
            solutions.push(rejectIntersection);
        }
    } else {
        solutions.push(prevAccRange);
    }

    return solutions;
};

const partTwo = (instructions) => {
    let solutions = [{ start: 2026, end: 2027 }];
    for (let i = instructions.length - 1; i >= 0; i--) {
        solutions = intervalUnion(
            solutions.flatMap((accRange) =>
                inverseInstruction(instructions[i], accRange),
            ),
        );
    }
    return solutions.reduce(
        (acc, solution) => acc + solution.end - solution.start,
        0,
    );
};

assert.equal(partOne(inputSmall), 3545);
console.log(partOne(input));
assert.equal(partTwo(inputSmall), 40);
console.log(partTwo(input));
