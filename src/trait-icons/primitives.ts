import type { ComponentType } from 'react';

/**
 * The SVG primitive components a trait-icon family renders with. Each UI package
 * injects its own set — DOM intrinsics (`'path'`, `'circle'`, …) on web, and the
 * react-native-svg components (`Path`, `Circle`, …) on React Native — so the same
 * geometry source renders on both platforms.
 */
export interface SvgPrimitives {
  Path: ComponentType<any> | 'path';
  Circle: ComponentType<any> | 'circle';
  Rect: ComponentType<any> | 'rect';
  Ellipse: ComponentType<any> | 'ellipse';
  G: ComponentType<any> | 'g';
}
