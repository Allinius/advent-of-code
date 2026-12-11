const fs = require('fs');
const assert = require('assert');
const { getSurrounding } = require('../../common/array-2d-util');
const { drawImage } = require('../../common/image-utils');
const { MinPriorityQueue } = require('@datastructures-js/priority-queue');

const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n\n')
        .map((region) => region.split('\n').map((line) => line.split('')));
};

const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

const findRobotsShelters = (region) => {
    const robots = [];
    const shelters = [];
    region.forEach((line, y) =>
        line.forEach((tile, x) => {
            if (tile === '@') {
                robots.push({ x, y });
            }
            if (tile === 'S') {
                shelters.push({ x, y });
            }
        }),
    );
    return { robots, shelters };
};

const solveRegion = (region, fromShelters = false) => {
    const distances = Array(region.length)
        .fill()
        .map(() => Array(region[0].length).fill(Infinity));
    let { robots, shelters } = findRobotsShelters(region);
    let endTile = 'S';
    if (fromShelters) {
        [robots, shelters] = [shelters, robots];
        endTile = '@';
    }
    robots.forEach((robot) => (distances[robot.y][robot.x] = 0));
    const queue = [...robots.map(({ x, y }) => ({ x, y, steps: 0 }))];

    while (queue.length) {
        const { x, y, steps } = queue.shift();
        const possibleMoves = getSurrounding(region, x, y).filter(
            (neighbor) =>
                ['.', endTile].includes(region[neighbor.y][neighbor.x]) &&
                distances[neighbor.y][neighbor.x] > steps + 1,
        );

        possibleMoves.forEach((neighbor) => {
            distances[neighbor.y][neighbor.x] = steps + 1;
            if (region[neighbor.y][neighbor.x] !== '#') {
                queue.push({ x: neighbor.x, y: neighbor.y, steps: steps + 1 });
            }
        });
    }

    return {
        distances,
        shelterDistanceSum: shelters.reduce(
            (acc, { x, y }) => acc + distances[y][x],
            0,
        ),
    };
};

const partOne = (regions) => {
    return regions.reduce(
        (res, region) => res * solveRegion(region).shelterDistanceSum,
        1,
    );
};

const solveRegionBroadcastMode = (region) => {
    const { robots } = findRobotsShelters(region);
    const { distances } = solveRegion(region, true);
    const queue = new MinPriorityQueue(
        (state) => state.steps + state.maxDistance,
    );
    queue.enqueue({
        robots,
        maxDistance: Math.max(
            ...robots.map((robot) => distances[robot.y][robot.x]),
        ),
        steps: 0,
    });
    const visited = new Map();

    while (!queue.isEmpty()) {
        const currState = queue.dequeue();

        if (currState.maxDistance === 0) {
            return currState;
        }

        const offsets = [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
        ];
        offsets
            .map((offset, i) => {
                const newRobots = currState.robots.map((robot) => {
                    const newPos = {
                        x: robot.x + offset[0],
                        y: robot.y + offset[1],
                    };
                    return region[newPos.y][newPos.x] !== '#'
                        ? newPos
                        : { ...robot };
                });
                return {
                    robots: newRobots,
                    maxDistance: Math.max(
                        ...newRobots.map((r) => distances[r.y][r.x]),
                    ),
                    steps: currState.steps + 1,
                };
            })
            .forEach((state) => {
                const stateKey = state.robots
                    .map((robot) => `${robot.x},${robot.y}`)
                    .join(';');

                if (visited.get(stateKey) <= state.steps) {
                    return;
                }
                visited.set(stateKey, state.steps);
                queue.enqueue(state);
            });
    }

    return null;
};

const partTwo = (regions) => {
    return regions.reduce(
        (res, region) => res * solveRegionBroadcastMode(region).steps,
        1,
    );
};

assert.equal(partOne(inputSmall), 48384);
console.log(partOne(input));
assert.equal(partTwo(inputSmall), 21 * 16 * 34);
console.log(partTwo(input));
