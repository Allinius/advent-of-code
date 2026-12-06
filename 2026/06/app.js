const fs = require('fs');
const assert = require('assert');


const parseInput = (fileName) => {
    return fs
        .readFileSync(fileName, 'utf-8')
        .replace(/\r/g, '')
        .split('\n')
        .map(line => {
            const [id, connections] = line.split('-');
            return { id, connections: connections.split(',') };
        });
};

const constructGraph = (input) => {
    const graph = {};
    for (const { id, connections } of input) {
        if (!graph[id]) {
            graph[id] = new Set();
        }
        connections.forEach(connection => {
            graph[id].add(connection);
            if (!graph[connection]) {
                graph[connection] = new Set();
            }
            graph[connection].add(id);
        });
    }
    return graph;
};

const findGridMiddle = (graph) => {
    const gridCornerIds = Object.keys(graph).filter(id => graph[id].size === 2);
    const queue = [...gridCornerIds.map(id => ({ id, distance: 0 }))];
    const distances = {};
    gridCornerIds.forEach(id => distances[id] = 0);
    while (queue.length > 0) {
        const { id, distance } = queue.shift();
        distances[id] = distance;
        for (const neighbor of graph[id]) {
            if (distances[neighbor] === undefined || distance + 1 < distances[neighbor]) {
                queue.push({ id: neighbor, distance: distance + 1 });
                distances[neighbor] = distance + 1;
            }
        }
    }

    let maxDistance = -1;
    let middleNodeId = null;
    for (const id in graph) {
        if (distances[id] > maxDistance) {
            maxDistance = distances[id];
            middleNodeId = id;
        }
    }
    return middleNodeId;
};

const partOne = (input) => {
    const graph = constructGraph(input);
    return findGridMiddle(graph); 
}

const to2DMap = (graph) => {
    const gridCornerIds = Object.keys(graph).filter(id => graph[id].size === 2);
    const map = [[gridCornerIds[0]]];
    
    // construct the "top" edge between first and any other corner
    let curr = Array.from(graph[gridCornerIds[0]])[0];
    let visited = [];
    while (true) {
        map[0].push(curr);
        visited.push(curr);
        if (gridCornerIds.slice(1).includes(curr)) {
            break;
        }

        const neighbors = Array.from(graph[curr]);
        const edgeNeighbor = neighbors.find(id => graph[id].size < 4 && !visited.includes(id));
        curr = edgeNeighbor;
    }

    // construct the "left" edge from the first corner in the other direction
    curr = Array.from(graph[gridCornerIds[0]])[1];
    visited = [map[0][0]];
    while (true) {
        map.push([curr])
        visited.push(curr);
        if (gridCornerIds.slice(1).includes(curr)) {
            break;
        }

        const neighbors = Array.from(graph[curr]);
        const edgeNeighbor = neighbors.find(id => graph[id].size < 4 && !visited.includes(id));
        curr = edgeNeighbor;
    }

    // draw the rest of the damned owl
    for (let y = 1; y < map.length; y++) {
        for (let x = 1; x < map[0].length; x++) {
            const leftNeighbors = Array.from(graph[map[y][x - 1]]);
            const curr = leftNeighbors.find(id => graph[map[y - 1][x]].has(id) && !map[y - 1].includes(id));
            map[y][x] = curr;
        }
    }

    return map;
}

const getPos = (map, id) => {
    for (let y = 0; y < map.length; y++) {
        for (let x = 0; x < map[0].length; x++) {
            if (map[y][x] === id) {
                return [x, y]
            }
        }
    }
}

const mapCoords = (coords, index1, index2, sign1, sign2) => {
    return [
        coords[index1] * sign1,
        coords[index2] * sign2
    ];
}

const checkOrientation = (map, pointCoords, index1, index2, sign1, sign2) => {
    for (let key1 of Object.keys(pointCoords)) {
        for (let key2 of Object.keys(pointCoords)) {
            if (key1 === key2) {
                continue;
            }
            const node1Pos = getPos(map, key1);
            const node2Pos = getPos(map, key2);

            const graphDiff = mapCoords(
                [node2Pos[0] - node1Pos[0], node2Pos[1] - node1Pos[1]],
                index1, index2, sign1, sign2
            )

            const realDiff = [
                pointCoords[key2][0] - pointCoords[key1][0],
                pointCoords[key2][1] - pointCoords[key1][1]
            ]

            if (graphDiff[0] !== realDiff[0] || graphDiff[1] !== realDiff[1]) {
                return false;
            }
        }
    }
    return true;
}

const partTwo = (input, pointCoords, target) => {
    const graph = constructGraph(input);
    const map = to2DMap(graph);
    
    for (let [index1, index2] of [[0,1], [1,0]]) {
        for (let [sign1, sign2] of [[1,1], [1,-1], [-1,1], [-1, -1]]) {
            if (!checkOrientation(map, pointCoords, index1, index2, sign1, sign2)) {
                continue
            }

            const sampleKey = Object.keys(pointCoords)[0];
            const realPos = pointCoords[sampleKey];
            const graphPos = mapCoords(getPos(map, sampleKey), index1, index2, sign1, sign2);
            const dx = realPos[0] - graphPos[0];
            const dy = realPos[1] - graphPos[1];

            const targetGraphPos = mapCoords(getPos(map, target), index1, index2, sign1, sign2);
            return `${targetGraphPos[0] + dx},${targetGraphPos[1] + dy}`
        }
    }
    return;
}


const inputSmall = parseInput('input-small.txt');
const input = parseInput('input.txt');

assert.equal(partOne(inputSmall), '6');
console.log(partOne(input));
assert.equal(partTwo(inputSmall, {1: [11, 20], 2: [10, 22], 3: [12, 20]}, '7'), '12,22');
console.log(partTwo(input, {1: [47, 30], 2: [29, 59], 3: [56, 35]}, '2026'));
