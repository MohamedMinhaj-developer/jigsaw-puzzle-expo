/**
 * Bézier Curve Implementation - Exact TypeScript conversion from Unity C#
 */

export interface Vector2 {
  x: number;
  y: number;
}

export class BezierCurve {
  // Factorial lookup table for binomial coefficients (up to 18 control points)
  private static readonly Factorial: number[] = [
    1.0, 1.0, 2.0, 6.0, 24.0, 120.0, 720.0, 5040.0, 40320.0, 362880.0, 3628800.0,
    39916800.0, 479001600.0, 6227020800.0, 87178291200.0, 1307674368000.0,
    20922789888000.0, 355687428096000.0, 6402373705728000.0
  ];

  /**
   * Binomial coefficient calculation: C(n,i) = n! / (i! * (n-i)!)
   */
  private static Binomial(n: number, i: number): number {
    if (i > n || n < 0 || i < 0) return 0;
    const ni = this.Factorial[n] / (this.Factorial[i] * this.Factorial[n - i]);
    return ni;
  }

  /**
   * Bernstein basis polynomial
   * B_i,n(t) = C(n,i) * t^i * (1-t)^(n-i)
   */
  private static Bernstein(n: number, i: number, t: number): number {
    const t_i = Math.pow(t, i);
    const t_n_minus_i = Math.pow(1 - t, n - i);
    const basis = this.Binomial(n, i) * t_i * t_n_minus_i;
    return basis;
  }

  /**
   * Calculate a single Bézier curve point at parameter t (0 ≤ t ≤ 1)
   */
  static Point2(t: number, controlPoints: Vector2[]): Vector2 {
    const N = controlPoints.length - 1;

    if (N > 18) {
      console.warn('Maximum 18 control points allowed. Truncating to 18.');
      controlPoints = controlPoints.slice(0, 18);
    }

    if (t <= 0) return { ...controlPoints[0] };
    if (t >= 1) return { ...controlPoints[controlPoints.length - 1] };

    let p: Vector2 = { x: 0, y: 0 };

    for (let i = 0; i < controlPoints.length; ++i) {
      const bn = this.Bernstein(N, i, t);
      const scaledPoint = { x: bn * controlPoints[i].x, y: bn * controlPoints[i].y };
      p.x += scaledPoint.x;
      p.y += scaledPoint.y;
    }

    return p;
  }

  /**
   * Generate all curve points from t=0 to t=1 with given interval
   * Default interval = 0.01f creates ~100 points along the curve
   */
  static PointList2(controlPoints: Vector2[], interval: number = 0.01): Vector2[] {
    const N = controlPoints.length - 1;

    if (N > 18) {
      console.warn('Maximum 18 control points allowed. Truncating to 18.');
      controlPoints = controlPoints.slice(0, 18);
    }

    const points: Vector2[] = [];

    for (let t = 0.0; t <= 1.0 + interval - 0.0001; t += interval) {
      let p: Vector2 = { x: 0, y: 0 };

      for (let i = 0; i < controlPoints.length; ++i) {
        const bn = this.Bernstein(N, i, t);
        p.x += bn * controlPoints[i].x;
        p.y += bn * controlPoints[i].y;
      }

      points.push(p);
    }

    return points;
  }

  /**
   * Point3 - For 3D vectors (included for completeness)
   */
  static Point3(t: number, controlPoints: Vector2[]): Vector2 {
    return this.Point2(t, controlPoints);
  }

  /**
   * PointList3 - For 3D vector lists (included for completeness)
   */
  static PointList3(controlPoints: Vector2[], interval: number = 0.01): Vector2[] {
    return this.PointList2(controlPoints, interval);
  }
}
