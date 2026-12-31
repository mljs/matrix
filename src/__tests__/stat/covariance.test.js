import { describe, it, expect, vi } from 'vitest';

import { Matrix, covariance } from '../..';

describe('multivariate linear regression', () => {
  it('reads the input only once for covariance with itself', () => {
    const x = new Matrix([
      [1, 3],
      [2, 6],
      [4, 2],
    ]);
    const reference = covariance(x, x.clone());
    const entries = vi.spyOn(x, 'entries');
    expect(covariance(x).to2DArray()).toStrictEqual(reference.to2DArray());
    expect(entries).toHaveBeenCalledTimes(1);
    entries.mockClear();
    expect(covariance(x, x).to2DArray()).toStrictEqual(reference.to2DArray());
    expect(entries).toHaveBeenCalledTimes(1);
  });

  it('covariance should work with 1 or 2 matrix inputs', () => {
    let x = new Matrix([
      [1, 2, 3, 4, 5],
      [6, 7, 8, 9, 10],
      [11, 12, 13, 14, 15],
    ]);
    let y = new Matrix([
      [2, 4, 6, 8, 10],
      [4, 8, 120, 16, 20],
      [8, 16, 24, 32, 40],
    ]);
    expect(Array.from(covariance(y).data[2].map(Math.round))).toStrictEqual([
      -8, -16, 3756, -32, -40,
    ]);
    expect(Array.from(covariance(y, x).data[2].map(Math.round))).toStrictEqual([
      45, 45, 45, 45, 45,
    ]);
    expect(Array.from(covariance(x, y).data[2].map(Math.round))).toStrictEqual([
      15, 30, 45, 60, 75,
    ]);
    expect(Array.from(covariance(x).data[2].map(Math.round))).toStrictEqual([
      25, 25, 25, 25, 25,
    ]);
  });
  it(`covariance doesn't change input matrices`, () => {
    const x = new Matrix([
      [1, 2, 3],
      [4, 3, 6],
      [7, 1, 9],
    ]);
    const y = new Matrix([
      [5, 2, 3],
      [4, 1, 6],
      [7, 1, 7],
    ]);
    covariance(x, y);
    expect(x.to1DArray()).toStrictEqual([1, 2, 3, 4, 3, 6, 7, 1, 9]);
    expect(y.to1DArray()).toStrictEqual([5, 2, 3, 4, 1, 6, 7, 1, 7]);
  });

  it('covariance should work on empty matrices', () => {
    const x = new Matrix(0, 0);
    const z = new Matrix(3, 0);
    expect(covariance(x).to2DArray()).toStrictEqual([]);
    expect(covariance(z).to2DArray()).toStrictEqual([]);
  });
});
