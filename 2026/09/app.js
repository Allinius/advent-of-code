const fs = require('fs');
const assert = require('assert');
const { getSurrounding } = require('../../common/array-2d-util');
const { drawImage } = require('../../common/image-utils');

const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n')
        .map((line) => line.split(''));
};

const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

const dir = ['top', 'right', 'bottom', 'left'];
const dirOpposite = (dirIndex) => dir[(dirIndex + 2) % 4];
const offsets = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
];
const shapes = ['|', '-', 'F', '7', 'L', 'J'];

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

const checkSurrounding = (board, x, y) => {
    const surrounding = getSurrounding(board, x, y);
    const damaged = getSurrounding(board, x, y).filter(
        (neighbor) => neighbor.value === '.',
    );
    const connectable = surrounding.filter(
        (neighbor) =>
            connections(neighbor.value)[dirOpposite(neighbor.dirIndex)],
    );
    return { connectable, damaged };
};

const solveSimple = (input) => {
    const board = structuredClone(input);
    let didAdd = true;
    while (didAdd) {
        didAdd = false;
        for (let y = 0; y < board.length; y++) {
            for (let x = 0; x < board[0].length; x++) {
                if (board[y][x] !== '.') {
                    continue;
                }
                const { connectable, damaged } = checkSurrounding(board, x, y);
                if (
                    connectable.length === 2 ||
                    connectable.length + damaged.length === 2
                ) {
                    board[y][x] = getTile(
                        [...connectable, ...damaged]
                            .slice(0, 2)
                            .map((neighbor) => dir[neighbor.dirIndex]),
                    );
                    didAdd = true;
                }
            }
        }
    }
    return board;
};

const partOne = (input) => {
    const board = solveSimple(input);
    return calculateCost(board);
};

const fillPath = (board, paths, startX, startY, pathId) => {
    const stack = [[startX, startY]];
    while (stack.length) {
        const [x, y] = stack.pop();
        paths[y][x] = pathId;
        const { connectable } = checkSurrounding(board, x, y);
        connectable
            .filter((neighbor) => paths[neighbor.y][neighbor.x] === null)
            .forEach((neighbor) => stack.push([neighbor.x, neighbor.y]));
    }
};

const fillGap = (board, gaps, startX, startY, gapId) => {
    const stack = [[startX, startY]];
    let minX = startX;
    let maxX = startX;
    let minY = startY;
    let maxY = startY;
    while (stack.length) {
        const [x, y] = stack.pop();
        gaps[y][x] = gapId;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
        const { damaged } = checkSurrounding(board, x, y);
        damaged
            .filter((neighbor) => gaps[neighbor.y][neighbor.x] === null)
            .forEach((neighbor) => stack.push([neighbor.x, neighbor.y]));
    }
    return {
        gapId,
        minX,
        maxX,
        minY,
        maxY,
    };
};

const annotateBoard = (board) => {
    const paths = Array(board.length)
        .fill()
        .map(() => Array(board[0].length).fill(null));
    const gaps = Array(board.length)
        .fill()
        .map(() => Array(board[0].length).fill(null));

    const gapList = [];

    let nextPathId = 0;
    let nextGapId = 0;
    for (let y = 0; y < board.length; y++) {
        for (let x = 0; x < board[0].length; x++) {
            if (board[y][x] === '#') {
                paths[y][x] = board[y][x];
                continue;
            }
            if (board[y][x] === '.' && gaps[y][x] === null) {
                gapList.push(fillGap(board, gaps, x, y, nextGapId++));
                continue;
            } else if (board[y][x] === '.') {
                paths[y][x] = board[y][x];
                continue;
            }
            if (paths[y][x] === null) {
                fillPath(board, paths, x, y, nextPathId++);
            }
        }
    }
    return { paths, pathCount: nextPathId, gaps, gapList };
};

const checkPathConnections = (
    tiles,
    gapPositions,
    gapIndexes,
    board,
    paths,
) => {
    const visited = new Set();
    const pairs = [];

    for (let k = 0; k < gapPositions.length; k++) {
        if (visited.has(k)) {
            continue;
        }
        const { x, y } = gapPositions[k];

        for (let d = 0; d < 4; d++) {
            if (!connections(tiles[k])[dir[d]]) {
                continue;
            }
            const dx = x + offsets[d][0];
            const dy = y + offsets[d][1];
            if (board[dy]?.[dx] === '.') {
                continue;
            }
            const startId = paths[dy][dx];

            // walk the strand
            let cur = k;
            let enterDir = d;
            let endId;
            visited.add(cur);
            while (true) {
                const tile = tiles[cur];
                const out = [0, 1, 2, 3].find(
                    (e) => e !== enterDir && connections(tile)[dir[e]],
                );
                const cx = gapPositions[cur].x + offsets[out][0];
                const cy = gapPositions[cur].y + offsets[out][1];
                if (board[cy][cx] !== '.') {
                    endId = paths[cy][cx];
                    break;
                }
                cur = gapIndexes.get(`${cx},${cy}`);
                enterDir = (out + 2) % 4;
                visited.add(cur);
            }

            pairs.push([startId, endId]);
            break;
        }
    }

    if (visited.size < gapPositions.length) {
        return null; // internal loop
    }
    return pairs;
};

const findGapSolutions = (board, paths, gaps, gapInfo) => {
    const { gapId, minX, maxX, minY, maxY } = gapInfo;
    const gapPositions = [];
    for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
            if (gaps[y][x] === gapId) {
                gapPositions.push({ x, y });
            }
        }
    }
    const gapIndexes = new Map(
        gapPositions.map((p, k) => [`${p.x},${p.y}`, k]),
    );

    const tileFits = (tile, i, determined) => {
        const { x, y } = gapPositions[i];
        for (let d = 0; d < 4; d++) {
            const nx = x + offsets[d][0];
            const ny = y + offsets[d][1];
            let neighbour = board[ny]?.[nx] ?? '#';
            if (neighbour === '.') {
                const k = gapIndexes.get(`${nx},${ny}`);
                if (k >= i) {
                    continue;
                }
                neighbour = determined[k];
            }
            const wants = !!connections(tile)[dir[d]];
            const has = !!connections(neighbour)[dirOpposite(d)];
            if (wants !== has) {
                return false;
            }
        }
        return true;
    };

    const stack = [
        {
            determined: [],
            i: 0,
        },
    ];
    const solutions = [];
    while (stack.length) {
        const { i, determined } = stack.pop();
        if (i === gapPositions.length) {
            solutions.push(determined);
            continue;
        }
        for (const tile of shapes) {
            if (tileFits(tile, i, determined)) {
                stack.push({ i: i + 1, determined: [...determined, tile] });
            }
        }
    }

    return solutions
        .map((tiles) => ({
            tiles,
            pairs: checkPathConnections(
                tiles,
                gapPositions,
                gapIndexes,
                board,
                paths,
            ),
        }))
        .filter((s) => s.pairs);
};

const createUnionFind = (size) => ({
    parent: Array.from({ length: size }, (_, i) => i),
    comps: size,
});
const cloneUnionFind = (uf) => ({ parent: [...uf.parent], comps: uf.comps });
const find = (uf, a) => {
    while (uf.parent[a] !== a) {
        uf.parent[a] = uf.parent[uf.parent[a]];
        a = uf.parent[a];
    }
    return a;
};

// Mutates union-find. Returns false if a pair would close a loop too early.
const tryJoin = (uf, pairs) => {
    for (const [a, b] of pairs) {
        const ra = find(uf, a);
        const rb = find(uf, b);
        if (ra === rb) {
            if (uf.comps > 1) {
                return false;
            }
            continue; // closing the final loop
        }
        uf.parent[ra] = rb;
        uf.comps--;
    }
    return true;
};

const resolveGaps = (uf, gapSolutions, chosen = []) => {
    remaining = [...gapSolutions];
    chosen = [...chosen];

    let changed = true;
    while (changed) {
        changed = false;
        for (let i = remaining.length - 1; i >= 0; i--) {
            const viable = remaining[i].solutions.filter((s) =>
                tryJoin(cloneUnionFind(uf), s.pairs),
            );
            if (viable.length === 0) {
                return null;
            }
            remaining[i] = { ...remaining[i], solutions: viable };
            if (viable.length === 1) {
                tryJoin(uf, viable[0].pairs);
                chosen.push({
                    gapInfo: remaining[i].gapInfo,
                    tiles: viable[0].tiles,
                });
                remaining.splice(i, 1);
                changed = true;
            }
        }
    }

    if (remaining.length === 0) {
        return uf.comps === 1 ? chosen : null;
    }

    // find the undetermined combination (not needed thankfully)
    // remaining.sort((a, b) => a.solutions.length - b.solutions.length);
    // const [gap, ...rest] = remaining;
    // for (const solution of gap.solutions) {
    //     const next = cloneUnionFind(uf);
    //     if (!tryJoin(next, solution.pairs)) {
    //         continue;
    //     }
    //     const result = resolveGaps(next, rest, [
    //         ...chosen,
    //         { gapInfo: gap.gapInfo, tiles: solution.tiles },
    //     ]);
    //     if (result) {
    //         return result;
    //     }
    // }
    return null;
};

const applyTiles = (board, gaps, gapInfo, tiles) => {
    let i = 0;
    for (let y = gapInfo.minY; y <= gapInfo.maxY; y++) {
        for (let x = gapInfo.minX; x <= gapInfo.maxX; x++) {
            if (gaps[y][x] === gapInfo.gapId) {
                board[y][x] = tiles[i++];
            }
        }
    }
};

const partTwo = (input) => {
    const board = solveSimple(input);
    const { paths, pathCount, gaps, gapList } = annotateBoard(board);

    const gapSolutions = gapList.map((gapInfo) => ({
        gapInfo,
        solutions: findGapSolutions(board, paths, gaps, gapInfo),
    }));

    const result = resolveGaps(createUnionFind(pathCount), gapSolutions);
    if (!result) {
        throw new Error('No consistent combination found');
    }
    result.forEach(({ gapInfo, tiles }) =>
        applyTiles(board, gaps, gapInfo, tiles),
    );
    return calculateCost(board);

    // drawImage(
    //     board,
    //     12,
    //     {
    //         drawText: true,
    //         '.': 'rgb(218, 218, 218)',
    //         '#': 'rgb(22, 22, 22)',
    //     },
    //     `out-${Math.random()}.png`,
    // );
};

assert.equal(partOne(inputSmall), 1853455);
console.log(partOne(input));
assert.equal(partTwo(inputSmall), 2663193);
console.log(partTwo(input));
