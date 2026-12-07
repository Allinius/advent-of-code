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

    let skipCounter = 0;
    while (queue.length) {
        const instruction = queue.shift();
        if (!instruction.mentionedIds) {
            const mentionedIds = [
                instruction.id,
                instruction.between?.[0],
                instruction.between?.[1],
                instruction.from,
            ].filter((id) => !!id);
            instruction.mentionedIds = mentionedIds;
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
    return { positions, unresolved: queue };
};

const partOne = (instructions) => {
    const positions = calculatePositions(instructions).positions;
    return `${positions['SHOVEL'].x},${positions['SHOVEL'].y}`;
};

const solveRemaining = (positions, instructions) => {
    const NEARZERO = 1e-9;

    // column for each unknown point
    const ids = new Set();
    for (const ins of instructions) {
        ins.mentionedIds.forEach((id) => {
            if (!positions[id]) {
                ids.add(id);
            }
        });
    }
    const unknowns = [...ids];
    const colMap = new Map(unknowns.map((id, i) => [id, i]));
    const n = unknowns.length;

    // construct a matrix [ n coefficients | resX | resY ]
    const rows = instructions.map((ins) => {
        const row = new Array(n + 2).fill(0);
        const addTerm = (id, coef) => {
            if (positions[id]) {
                // move known value to the right hand side
                row[n] -= coef * positions[id].x;
                row[n + 1] -= coef * positions[id].y;
            } else {
                row[colMap.get(id)] += coef;
            }
        };

        if (ins.coords) {
            // A = x | y
            addTerm(ins.id, 1);
            row[n] += ins.coords[0];
            row[n + 1] += ins.coords[1];
        } else if (ins.between) {
            // 2A - B - C = 0 | 0
            addTerm(ins.id, 2);
            addTerm(ins.between[0], -1);
            addTerm(ins.between[1], -1);
        } else {
            // A - B = dx | dy
            addTerm(ins.id, 1);
            addTerm(ins.from, -1);
            row[n] += ins.distance[0];
            row[n + 1] += ins.distance[1];
        }
        return row;
    });

    // Gauss-Jordan elimination
    let currRow = 0;
    const pivots = [];
    for (let col = 0; col < n && currRow < rows.length; col++) {
        let best = currRow;
        for (let i = currRow + 1; i < rows.length; i++) {
            if (Math.abs(rows[i][col]) > Math.abs(rows[best][col])) {
                best = i;
            }
        }
        if (Math.abs(rows[best][col]) < NEARZERO) {
            continue; // free variable
        }

        [rows[currRow], rows[best]] = [rows[best], rows[currRow]];
        const p = rows[currRow][col];
        for (let j = 0; j < n + 2; j++) {
            rows[currRow][j] /= p;
        }
        for (let i = 0; i < rows.length; i++) {
            if (i === currRow) {
                continue;
            }
            const f = rows[i][col];
            if (Math.abs(f) < NEARZERO) {
                continue;
            }
            for (let j = 0; j < n + 2; j++) {
                rows[i][j] -= f * rows[currRow][j];
            }
        }
        pivots[currRow] = col;
        currRow++;
    }

    // Contradiction check
    for (let i = currRow; i < rows.length; i++) {
        if (
            Math.abs(rows[i][n]) > NEARZERO ||
            Math.abs(rows[i][n + 1]) > NEARZERO
        ) {
            throw new Error('Contradiction found');
        }
    }

    for (let i = 0; i < currRow; i++) {
        const col = pivots[i];
        let determined = true;
        for (let j = 0; j < n; j++) {
            if (j !== col && Math.abs(rows[i][j] > NEARZERO)) {
                determined = false;
                break;
            }
        }
        if (determined) {
            positions[unknowns[col]] = {
                x: Math.round(rows[i][n]),
                y: Math.round(rows[i][n + 1]),
            };
        }
    }
    return positions;
};

const partTwo = (instructions) => {
    const { positions, unresolved } = calculatePositions(instructions);
    solveRemaining(positions, unresolved);
    return `${positions['X'].x},${positions['X'].y}`;
};

assert.equal(partOne(inputSmall), '10185,13797');
console.log(partOne(input));
console.log(partTwo(input));
