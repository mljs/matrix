import { toBeDeepCloseTo } from 'jest-matcher-deep-close-to';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  CHO,
  DistanceMatrix,
  LU,
  Matrix,
  NIPALS,
  QR,
  SymmetricMatrix,
  determinant,
  inverse,
  solve,
} from '../..';

expect.extend({ toBeDeepCloseTo });

function expectMatrix(actual, expected) {
  expect(actual.to2DArray()).toStrictEqual(expected.to2DArray());
  expect(actual).toBeInstanceOf(Matrix);
}

describe.each([
  {
    Type: SymmetricMatrix,
    data: [
      [2, 1, 0, 0],
      [1, 2, 1, 0],
      [0, 1, 2, 1],
      [0, 0, 1, 2],
    ],
    det: 5,
  },
  {
    Type: DistanceMatrix,
    data: [
      [0, 1, 2, 3],
      [1, 0, 1, 2],
      [2, 1, 0, 1],
      [3, 2, 1, 0],
    ],
    det: -12,
  },
])('$Type.name', ({ Type, data, det }) => {
  let matrix;

  beforeEach(() => {
    matrix = new Type(data);
  });

  afterEach(() => {
    expect(matrix.to2DArray()).toStrictEqual(data);
  });

  it('reconstructs the pivoted matrix from LU', () => {
    const lu = new LU(matrix);
    const product = lu.lowerTriangularMatrix.mmul(lu.upperTriangularMatrix);
    const pivoted = matrix.subMatrixRow(lu.pivotPermutationVector);
    expect(product.to2DArray()).toBeDeepCloseTo(pivoted.to2DArray(), 12);
  });

  it('computes the determinant using LU', () => {
    expect(determinant(matrix)).toBeCloseTo(det, 12);
  });

  it('computes the inverse', () => {
    const product = matrix.mmul(inverse(matrix));
    expect(product.to2DArray()).toBeDeepCloseTo(Matrix.eye(4).to2DArray(), 12);
  });

  it('solves a linear system', () => {
    const b = Matrix.columnVector([1, 2, 3, 4]);
    const x = solve(matrix, b);
    expect(matrix.mmul(x).to2DArray()).toBeDeepCloseTo(b.to2DArray(), 12);
  });

  it('reconstructs the matrix from QR', () => {
    const qr = new QR(matrix);
    const product = qr.orthogonalMatrix.mmul(qr.upperTriangularMatrix);
    expect(product.to2DArray()).toBeDeepCloseTo(data, 12);
  });

  it.each([{ Decomposition: QR }, { Decomposition: CHO }])(
    '$Decomposition.name solves with a symmetric right-hand side',
    ({ Decomposition }) => {
      const a = Matrix.diag([1, 2, 3, 4]);
      const x = new Decomposition(a).solve(matrix);
      expect(a.mmul(x).to2DArray()).toBeDeepCloseTo(data, 12);
    },
  );

  it('solves a rectangular system with a symmetric right-hand side', () => {
    const a = new Matrix([
      [1, 0],
      [0, 1],
      [2, 3],
      [4, 2],
    ]);
    expectMatrix(solve(a, matrix), solve(a, data));
  });

  it('computes the row echelon form', () => {
    expectMatrix(matrix.echelonForm(), new Matrix(data).echelonForm());
  });

  it('reduces to the identity matrix', () => {
    expectMatrix(matrix.reducedEchelonForm(), Matrix.eye(4));
  });

  it.each(['xResidual', 'yResidual'])('computes NIPALS %s with Y', (key) => {
    const Y = new Type(data).set(0, 1, 2);
    const yData = Y.to2DArray();
    const expected = new NIPALS(data, { Y: yData });
    const model = new NIPALS(matrix, { Y });
    expectMatrix(model[key], expected[key]);
    expect(Y.to2DArray()).toStrictEqual(yData);
  });

  it('computes the NIPALS residual without Y', () => {
    expectMatrix(new NIPALS(matrix).xResidual, new NIPALS(data).xResidual);
  });
});
