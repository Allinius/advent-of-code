const fs = require('fs');
const assert = require('assert');
const { combinate } = require('../../common/array-utils');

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

const getXTrees = (map) => {
    return map.reduce((xTrees, row, y) => {
        xTrees.push(
            row.reduce((rowTrees, cell, x) => {
                if (cell === '#') {
                    rowTrees.push(x);
                }
                return rowTrees;
            }, [])
        );
        return xTrees;
    }, []);
};

const checkSquareSimple = (map, y, x1, x2) => {
    const edgeLength = x2 - x1;
    if (map[y + edgeLength] == null || map[y + edgeLength][x1] != '#' || map[y + edgeLength][x2] != '#') {
        return false;
    }
    return true;
};

const partOne = (map) => {
    const xTrees = getXTrees(map);
    let count = 0;
    xTrees.forEach((row, y) => {
        const topEdges = combinate(row, 2);
        topEdges.forEach(([x1, x2]) => {
            if (checkSquareSimple(map, y, x1, x2)) {
                count++;
            }
        });
    });
    return count;
};

const getVertices = (map) => {
    const vertices = [];
    map.forEach((row, y) => {
        row.forEach((cell, x) => {
            if (cell === '#') {
                vertices.push({ x, y });
            }
        });
    });
    return vertices;
}

const checkSquare = (map, v1, v2) => {
    const diffVector = { x: v2.x - v1.x, y: v2.y - v1.y };
    const rotatedVector = { x: -diffVector.y, y: diffVector.x };
    const v3 = { x: v1.x + rotatedVector.x, y: v1.y + rotatedVector.y };
    const v4 = { x: v2.x + rotatedVector.x, y: v2.y + rotatedVector.y };
    if (map[v3.y] == null || map[v3.y][v3.x] != '#' ||
        map[v4.y] == null || map[v4.y][v4.x] != '#') {
        return false;
    }
    return true;
}

const partTwo = (map) => {
    const vertices = getVertices(map);
    let count = 0;
    const vertexPairs = combinate(vertices, 2);
    vertexPairs.forEach(([v1, v2]) => {
        if (checkSquare(map, v1, v2)) {
            count++;
        }
    });
    return count / 2; // each square is counted from two sides
}


assert.equal(partOne(inputSmall), 2);
console.log(partOne(input));
assert.equal(partTwo(inputSmall2), 6);
console.log(partTwo(input));
