import { describe, it, expect } from 'vitest';

import { Matrix, DistanceMatrix } from '../../index';

describe('DistanceMatrix mutation', () => {
  it.each([
    Float64Array.of(4, 5, 6),
    Matrix.columnVector([4, 5, 6]),
    { 0: 4, 1: 5, 2: 6, length: 3 },
  ])('inserts an array-like or matrix vector without changing it', (input) => {
    const matrix = DistanceMatrix.zeros(2);
    matrix.addCross(1, input);
    expect(matrix.to2DArray()).toStrictEqual([
      [0, 4, 0],
      [4, 0, 6],
      [0, 6, 0],
    ]);
    expect(
      Matrix.isMatrix(input) ? input.to1DArray() : Array.from(input),
    ).toStrictEqual([4, 5, 6]);
  });

  it('addSide', () => {
    const matrix = new DistanceMatrix([
      [0, 1, 2],
      [1, 0, 3],
      [2, 3, 0],
    ]);

    matrix.addCross([3, 4, 5, 6]);
    expect(matrix.to2DArray()).toStrictEqual([
      [0, 1, 2, 3],
      [1, 0, 3, 4],
      [2, 3, 0, 5],
      [3, 4, 5, 0],
    ]);

    matrix.addCross(2, [9, 9, 9, 9, 9]);
    expect(matrix.to2DArray()).toStrictEqual([
      [0, 1, 9, 2, 3],
      [1, 0, 9, 3, 4],
      [9, 9, 0, 9, 9],
      [2, 3, 9, 0, 5],
      [3, 4, 9, 5, 0],
    ]);
  });

  it('set', () => {
    const matrix = DistanceMatrix.zeros(3);

    matrix.set(0, 2, 9);
    expect(matrix.get(2, 0)).toBe(9);

    matrix.set(1, 1, 9);
    expect(matrix.get(1, 1)).toBe(0);
  });
});
