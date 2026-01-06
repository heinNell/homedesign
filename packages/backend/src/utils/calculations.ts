/**
 * Utility functions for geometric and design calculations
 */

export interface Point {
  x: number;
  y: number;
}

export interface Point3D extends Point {
  z: number;
}

export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

/**
 * Calculate the area of a polygon using the Shoelace formula
 */
export function calculatePolygonArea(points: Point[]): number {
  if (points.length < 3) return 0;
  
  let area = 0;
  const n = points.length;
  
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  
  return Math.abs(area / 2);
}

/**
 * Calculate the perimeter of a polygon
 */
export function calculatePolygonPerimeter(points: Point[]): number {
  if (points.length < 2) return 0;
  
  let perimeter = 0;
  const n = points.length;
  
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    perimeter += calculateDistance(points[i], points[j]);
  }
  
  return perimeter;
}

/**
 * Calculate distance between two points
 */
export function calculateDistance(p1: Point, p2: Point): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

/**
 * Calculate 3D distance between two points
 */
export function calculateDistance3D(p1: Point3D, p2: Point3D): number {
  return Math.sqrt(
    Math.pow(p2.x - p1.x, 2) + 
    Math.pow(p2.y - p1.y, 2) + 
    Math.pow(p2.z - p1.z, 2)
  );
}

/**
 * Get bounding box of a polygon
 */
export function getBoundingBox(points: Point[]): BoundingBox {
  if (points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }
  
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY
  };
}

/**
 * Check if a point is inside a polygon (Ray casting algorithm)
 */
export function isPointInPolygon(point: Point, polygon: Point[]): boolean {
  const n = polygon.length;
  let inside = false;
  
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    
    if (((yi > point.y) !== (yj > point.y)) &&
        (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }
  
  return inside;
}

/**
 * Calculate centroid of a polygon
 */
export function calculateCentroid(points: Point[]): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  
  let cx = 0, cy = 0;
  const n = points.length;
  
  for (const point of points) {
    cx += point.x;
    cy += point.y;
  }
  
  return { x: cx / n, y: cy / n };
}

/**
 * Scale a polygon by a factor
 */
export function scalePolygon(points: Point[], factor: number): Point[] {
  const centroid = calculateCentroid(points);
  
  return points.map(point => ({
    x: centroid.x + (point.x - centroid.x) * factor,
    y: centroid.y + (point.y - centroid.y) * factor
  }));
}

/**
 * Rotate a polygon around its centroid
 */
export function rotatePolygon(points: Point[], angleDegrees: number): Point[] {
  const centroid = calculateCentroid(points);
  const angleRad = (angleDegrees * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  
  return points.map(point => {
    const dx = point.x - centroid.x;
    const dy = point.y - centroid.y;
    
    return {
      x: centroid.x + dx * cos - dy * sin,
      y: centroid.y + dx * sin + dy * cos
    };
  });
}

/**
 * Translate a polygon
 */
export function translatePolygon(points: Point[], dx: number, dy: number): Point[] {
  return points.map(point => ({
    x: point.x + dx,
    y: point.y + dy
  }));
}

/**
 * Calculate room volume
 */
export function calculateRoomVolume(area: number, height: number): number {
  return area * height;
}

/**
 * Calculate wall area (for paint/wallpaper estimation)
 */
export function calculateWallArea(perimeter: number, height: number, openingsArea: number = 0): number {
  return (perimeter * height) - openingsArea;
}

/**
 * Calculate floor/ceiling area with waste factor
 */
export function calculateMaterialArea(area: number, wasteFactor: number = 0.1): number {
  return area * (1 + wasteFactor);
}

/**
 * Calculate slope percentage
 */
export function calculateSlopePercentage(rise: number, run: number): number {
  if (run === 0) return rise > 0 ? Infinity : 0;
  return (rise / run) * 100;
}

/**
 * Calculate slope angle in degrees
 */
export function calculateSlopeAngle(rise: number, run: number): number {
  return Math.atan2(rise, run) * (180 / Math.PI);
}

/**
 * Estimate foundation cost based on area and type
 */
export function estimateFoundationCost(
  area: number,
  type: 'SLAB' | 'CRAWL_SPACE' | 'BASEMENT' | 'PIER_AND_BEAM' | 'MAT_FOUNDATION' | 'PILE_FOUNDATION'
): number {
  const costPerSqMeter: Record<string, number> = {
    SLAB: 80,
    CRAWL_SPACE: 120,
    BASEMENT: 180,
    PIER_AND_BEAM: 100,
    MAT_FOUNDATION: 150,
    PILE_FOUNDATION: 200
  };
  
  return area * (costPerSqMeter[type] || 100);
}

/**
 * Calculate sun position for a given date and location
 * Simplified calculation for demonstration
 */
export function calculateSunPosition(
  date: Date,
  latitude: number,
  longitude: number
): { azimuth: number; elevation: number } {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const hour = date.getHours() + date.getMinutes() / 60;
  
  // Simplified solar position calculation
  const declination = 23.45 * Math.sin((360 / 365) * (dayOfYear - 81) * Math.PI / 180);
  const hourAngle = 15 * (hour - 12);
  
  const latRad = latitude * Math.PI / 180;
  const decRad = declination * Math.PI / 180;
  const haRad = hourAngle * Math.PI / 180;
  
  const elevation = Math.asin(
    Math.sin(latRad) * Math.sin(decRad) + 
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad)
  ) * 180 / Math.PI;
  
  const azimuth = Math.atan2(
    Math.sin(haRad),
    Math.cos(haRad) * Math.sin(latRad) - Math.tan(decRad) * Math.cos(latRad)
  ) * 180 / Math.PI + 180;
  
  return { azimuth, elevation: Math.max(0, elevation) };
}

/**
 * Calculate shadow length based on sun elevation
 */
export function calculateShadowLength(objectHeight: number, sunElevation: number): number {
  if (sunElevation <= 0) return Infinity;
  return objectHeight / Math.tan(sunElevation * Math.PI / 180);
}

/**
 * Convert square meters to square feet
 */
export function sqmToSqft(sqm: number): number {
  return sqm * 10.764;
}

/**
 * Convert square feet to square meters
 */
export function sqftToSqm(sqft: number): number {
  return sqft / 10.764;
}

/**
 * Convert meters to feet
 */
export function metersToFeet(meters: number): number {
  return meters * 3.281;
}

/**
 * Convert feet to meters
 */
export function feetToMeters(feet: number): number {
  return feet / 3.281;
}
