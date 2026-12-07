const fs = require('fs');
const assert = require('assert');

const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => {
            if (line.split(' is at ').length === 2) {
                [id, coords] = line.split(' is at ');
                return { id, coords: coords.split(',').map(Number) };
            } else if (line.split(' is between ').length === 2) {
                [id, betweenIds] = line.split(' is between ');
                return { id, between: betweenIds.split(' and ') };
            } else {
                [id, distance, from] = line
                    .replace('is', 'from')
                    .split(' from ');
                return { id, distance: distance.split(',').map(Number), from };
            }
        });
};

const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

const calculatePositions = (instructions) => {
    const queue = [...instructions];
    const positions = {};
    const xRelated = new Set(['X']);

    let skipCounter = 0;

    while (queue.length) {
        const instruction = queue.shift();
        const mentionedIds = [
            instruction.id,
            instruction.between?.[0],
            instruction.between?.[1],
            instruction.from,
        ].filter((id) => !!id);
        instruction.mentionedIds = mentionedIds;
        if (mentionedIds.some((id) => xRelated.has(id))) {
            mentionedIds.forEach((id) => xRelated.add(id));
        }

        if (instruction.coords) {
            positions[instruction.id] = {
                x: instruction.coords[0],
                y: instruction.coords[1],
            };
            skipCounter = 0;
            continue;
        }

        if (instruction.from && positions[instruction.from]) {
            const from = positions[instruction.from];
            positions[instruction.id] = {
                x: from.x + instruction.distance[0],
                y: from.y + instruction.distance[1],
            };
            skipCounter = 0;
            continue;
        }
        if (instruction.from && positions[instruction.id]) {
            const first = positions[instruction.id];
            positions[instruction.from] = {
                x: first.x - instruction.distance[0],
                y: first.y - instruction.distance[1],
            };
            skipCounter = 0;
            continue;
        }

        if (
            instruction.between &&
            positions[instruction.between[0]] &&
            positions[instruction.between[1]]
        ) {
            const first = positions[instruction.between[0]];
            const second = positions[instruction.between[1]];
            const diff = {
                x: (second.x - first.x) / 2,
                y: (second.y - first.y) / 2,
            };
            positions[instruction.id] = {
                x: first.x + diff.x,
                y: first.y + diff.y,
            };
            skipCounter = 0;
            continue;
        }
        if (
            instruction.between &&
            positions[instruction.id] &&
            (positions[instruction.between[0]] ||
                positions[instruction.between[1]])
        ) {
            const center = positions[instruction.id];
            const outer =
                positions[instruction.between[0]] ||
                positions[instruction.between[1]];
            const resultId = instruction.between.find((id) => !positions[id]);

            const diff = {
                x: center.x - outer.x,
                y: center.y - outer.y,
            };
            positions[resultId] = {
                x: center.x + diff.x,
                y: center.y + diff.y,
            };
            skipCounter = 0;
            continue;
        }

        queue.push(instruction);
        if (++skipCounter >= queue.length) {
            break;
        }
    }
    return { positions, xRelated, unresolved: queue };
};

const partOne = (instructions) => {
    const positions = calculatePositions(instructions).positions;
    return `${positions['SHOVEL'].x},${positions['SHOVEL'].y}`;
};

assert.equal(partOne(inputSmall), '10185,13797');
console.log(partOne(input));
