const fs = require('fs');
const assert = require('assert');
const { getSurrounding } = require('../../common/array-2d-util');

const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => line.split(''));
};

const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

const connections = (tile) => {
    return Object.fromEntries(
        {
            '.': [],
            '#': [],
            '|': ['top', 'bottom'],
            '-': ['left', 'right'],
            L: ['top', 'right'],
            7: ['left', 'bottom'],
            F: ['right', 'bottom'],
            J: ['top', 'left'],
        }[tile].map((dir) => [dir, true]),
    );
};

const getTile = (connectable) => {
    const key = connectable.sort().join('-');
    return (
        {
            'bottom-left': '7',
            'right-top': 'L',
            'bottom-top': '|',
            'left-right': '-',
            'bottom-right': 'F',
            'left-top': 'J',
        }[key] || '.'
    );
};

const calculateCost = (board) => {
    const costs = {
        '.': 0,
        '#': 0,
        '|': 2,
        '-': 3,
        F: 5,
        7: 7,
        L: 11,
        J: 13,
    };
    return board.reduce(
        (total, line, y) =>
            total +
            line.reduce(
                (lineSum, tile, x) =>
                    lineSum + costs[tile] * (1 + y + 1000 * x),
                0,
            ),
        0,
    );
};

const partOne = (input) => {
    const board = structuredClone(input);
    const dir = ['top', 'right', 'bottom', 'left'];
    const dirOpposite = (dirIndex) => dir[(dirIndex + 2) % 4];
    let didAdd = true;
    while (didAdd) {
        didAdd = false;
        for (let y = 0; y < board.length; y++) {
            for (let x = 0; x < board.length; x++) {
                if (board[y][x] !== '.') {
                    continue;
                }
                const surrounding = getSurrounding(board, x, y);
                const damaged = surrounding
                    .filter((neighbor) => neighbor.value === '.')
                    .map((neighbor) => dir[neighbor.dirIndex]);
                const directConnectable = surrounding
                    .filter(
                        (neighbor) =>
                            connections(neighbor.value)[
                                dirOpposite(neighbor.dirIndex)
                            ],
                    )
                    .map((neighbor) => dir[neighbor.dirIndex]);
                if (
                    directConnectable.length === 2 ||
                    directConnectable.length + damaged.length === 2
                ) {
                    board[y][x] = getTile(
                        [...directConnectable, ...damaged].slice(0, 2),
                    );
                    didAdd = true;
                }
            }
        }
    }
    return calculateCost(board);
};

assert.equal(partOne(inputSmall), 1853455);
console.log(partOne(input));
