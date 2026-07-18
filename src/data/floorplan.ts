// The house (plan §5), authored as data. Coordinates in meters.
// x: 0 (west) .. 14 (east). z: 0 (north, backyard) .. 10 (south, street). Wall height 2.6.

export interface WallSeg {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  h?: number;
  tex?: 'wallpaper' | 'wallpaperDark' | 'tile';
}
export interface DoorDef {
  id: string;
  x: number;
  z: number;
  dir: 'ns' | 'ew'; // wall direction the door sits in: 'ew' = wall runs east-west
  width: number;
  locked?: boolean;
  lockable?: boolean;
}
export interface RoomDef {
  id: string;
  name: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  floor: 'wood' | 'carpet' | 'tile' | 'kitchenFloor';
  light: [number, number, number]; // lamp position
}
export interface WaypointDef {
  id: string;
  x: number;
  z: number;
  edges: string[];
  corner?: boolean; // viable SHADOW dark corner
}

export const WALL_H = 2.6;

// Exterior + interior walls. Door gaps are cut where DoorDef overlaps a segment,
// so segments here are authored *around* the gaps.
export const WALLS: WallSeg[] = [
  // exterior
  { x1: 0, z1: 0, x2: 1.5, z2: 0 },
  { x1: 2.5, z1: 0, x2: 14, z2: 0 },
  { x1: 0, z1: 10, x2: 3.7, z2: 10 },
  { x1: 4.7, z1: 10, x2: 14, z2: 10 },
  { x1: 0, z1: 0, x2: 0, z2: 10 },
  { x1: 14, z1: 0, x2: 14, z2: 10 },
  // north band dividers (kitchen 0-5, grandma 5-9, bath 9-12, utility 12-14)
  { x1: 5, z1: 0, x2: 5, z2: 4 },
  { x1: 9, z1: 0, x2: 9, z2: 4 },
  { x1: 12, z1: 0, x2: 12, z2: 4 },
  // hallway north wall (z=4) with gaps for kitchen/grandma/bath/utility doors
  { x1: 0, z1: 4, x2: 2.5, z2: 4 },
  { x1: 3.5, z1: 4, x2: 6.4, z2: 4 },
  { x1: 7.4, z1: 4, x2: 10.0, z2: 4 },
  { x1: 11.0, z1: 4, x2: 12.5, z2: 4 },
  { x1: 13.5, z1: 4, x2: 14, z2: 4 },
  // closet (x 0-1, z 4-6): east wall with door gap
  { x1: 1, z1: 4, x2: 1, z2: 4.6 },
  { x1: 1, z1: 5.6, x2: 1, z2: 6 },
  // hallway south wall (z=6): gaps for living archway + bedroom door
  { x1: 0, z1: 6, x2: 1, z2: 6 },
  { x1: 1, z1: 6, x2: 4.3, z2: 6 },
  { x1: 6.2, z1: 6, x2: 9.4, z2: 6 },
  { x1: 10.5, z1: 6, x2: 14, z2: 6 },
  // living/bedroom divider (x=8, z 6-10)
  { x1: 8, z1: 6, x2: 8, z2: 10 },
];

export const DOORS: DoorDef[] = [
  { id: 'door_back', x: 2.0, z: 0, dir: 'ew', width: 1.0, locked: true },
  { id: 'door_kitchen', x: 3.0, z: 4, dir: 'ew', width: 1.0 },
  { id: 'door_grandma', x: 6.9, z: 4, dir: 'ew', width: 1.0, locked: true },
  { id: 'door_bath', x: 10.5, z: 4, dir: 'ew', width: 1.0, lockable: true },
  { id: 'door_utility', x: 13.0, z: 4, dir: 'ew', width: 1.0 },
  { id: 'door_closet', x: 1, z: 5.1, dir: 'ns', width: 1.0 },
  { id: 'door_bedroom', x: 9.95, z: 6, dir: 'ew', width: 1.1 },
  { id: 'door_front', x: 4.2, z: 10, dir: 'ew', width: 1.0 },
];

export const ROOMS: RoomDef[] = [
  { id: 'kitchen', name: 'Kitchen', x1: 0, z1: 0, x2: 5, z2: 4, floor: 'kitchenFloor', light: [2.5, 2.4, 2] },
  { id: 'grandma', name: "Grandma's Room", x1: 5, z1: 0, x2: 9, z2: 4, floor: 'carpet', light: [7, 2.4, 2] },
  { id: 'bath', name: 'Bathroom', x1: 9, z1: 0, x2: 12, z2: 4, floor: 'tile', light: [10.5, 2.4, 2] },
  { id: 'utility', name: 'Utility', x1: 12, z1: 0, x2: 14, z2: 4, floor: 'tile', light: [13, 2.4, 2] },
  { id: 'closet', name: 'Closet', x1: 0, z1: 4, x2: 1, z2: 6, floor: 'carpet', light: [0.5, 2.4, 5] },
  { id: 'hallway', name: 'Hallway', x1: 1, z1: 4, x2: 14, z2: 6, floor: 'wood', light: [7.5, 2.4, 5] },
  { id: 'living', name: 'Living Room', x1: 0, z1: 6, x2: 8, z2: 10, floor: 'carpet', light: [4, 2.4, 8] },
  { id: 'bedroom', name: 'Bedroom', x1: 8, z1: 6, x2: 14, z2: 10, floor: 'carpet', light: [11, 2.4, 8] },
  { id: 'porch', name: 'Front Porch', x1: 2, z1: 10, x2: 7, z2: 12.2, floor: 'wood', light: [4.5, 2.4, 11] },
  { id: 'backyard', name: 'Backyard', x1: 0, z1: -4, x2: 14, z2: 0, floor: 'carpet', light: [3, 2.4, -2] },
];

// Windows (glow planes looking out): [x, y, z, w, h, rotY]
export const WINDOWS: [number, number, number, number, number, number][] = [
  [1.6, 1.5, 10.02, 1.4, 1.2, Math.PI], // living, street
  [6.6, 1.5, 10.02, 1.2, 1.2, Math.PI], // living, street (blinds — Sarah's car)
  [11.6, 1.5, 10.02, 1.5, 1.2, Math.PI], // bedroom, street
  [3.5, 1.5, -0.02, 1.4, 1.2, 0], // kitchen, backyard/grave
];

export const WAYPOINTS: WaypointDef[] = [
  { id: 'kitchen_c', x: 2.6, z: 2.2, edges: ['kitchen_counter', 'kitchen_corner', 'hall_w'] },
  { id: 'kitchen_counter', x: 1.2, z: 1.0, edges: ['kitchen_c'] },
  { id: 'kitchen_corner', x: 4.4, z: 0.7, edges: ['kitchen_c'], corner: true },
  { id: 'grandma_c', x: 7, z: 2, edges: ['hall_c', 'grandma_corner'] },
  { id: 'grandma_corner', x: 5.6, z: 0.7, edges: ['grandma_c'], corner: true },
  { id: 'bath_c', x: 10.5, z: 2, edges: ['hall_e'] },
  { id: 'utility_c', x: 13, z: 2, edges: ['hall_e2'] },
  { id: 'closet_c', x: 0.5, z: 5, edges: ['hall_w'] },
  { id: 'hall_w', x: 3.0, z: 5, edges: ['kitchen_c', 'closet_c', 'hall_c', 'living_arch'] },
  { id: 'hall_c', x: 6.9, z: 5, edges: ['hall_w', 'hall_e', 'grandma_c', 'living_arch'] },
  { id: 'hall_e', x: 10.5, z: 5, edges: ['hall_c', 'hall_e2', 'bath_c', 'bedroom_door'] },
  { id: 'hall_e2', x: 13, z: 5, edges: ['hall_e', 'utility_c'], corner: true },
  { id: 'living_arch', x: 5.2, z: 6.6, edges: ['hall_w', 'hall_c', 'living_c', 'landline'] },
  { id: 'living_c', x: 4, z: 8, edges: ['living_arch', 'couch', 'front_door_in', 'living_corner', 'landline'] },
  { id: 'couch', x: 2.2, z: 7.4, edges: ['living_c', 'living_corner'] },
  { id: 'living_corner', x: 0.7, z: 9.3, edges: ['living_c', 'couch'], corner: true },
  { id: 'landline', x: 6.8, z: 9.0, edges: ['living_c', 'living_arch'] },
  { id: 'front_door_in', x: 4.2, z: 9.2, edges: ['living_c'] },
  { id: 'bedroom_door', x: 9.95, z: 6.7, edges: ['hall_e', 'bedroom_c'] },
  { id: 'bedroom_c', x: 11, z: 8, edges: ['bedroom_door', 'bed_side', 'bedroom_corner'] },
  { id: 'bed_side', x: 12.4, z: 8.6, edges: ['bedroom_c'] },
  { id: 'bedroom_corner', x: 13.4, z: 6.6, edges: ['bedroom_c'], corner: true },
];

// Furniture: simple boxes [id, x, y(center), z, sx, sy, sz, color, rotY?]
export type FurnDef = [string, number, number, number, number, number, number, string, number?];
export const FURNITURE: FurnDef[] = [
  // living room
  ['couch', 2.2, 0.4, 8.6, 2.2, 0.8, 0.9, '#6b4a3a'],
  ['couch_back', 2.2, 0.65, 9.15, 2.2, 1.3, 0.25, '#5d4033'],
  ['armchair', 0.8, 0.45, 6.9, 0.9, 0.9, 0.9, '#7a5a42', 0.6],
  ['coffee_table', 2.2, 0.22, 7.4, 1.3, 0.44, 0.6, '#4a3626'],
  ['tv_cabinet', 4.2, 0.3, 6.35, 1.6, 0.6, 0.5, '#3a2c1e'],
  ['tv', 4.2, 0.95, 6.35, 1.2, 0.7, 0.12, '#141414'],
  ['cat_tree', 7.3, 0.7, 6.6, 0.5, 1.4, 0.5, '#8a7a62'],
  ['phone_table', 6.9, 0.4, 9.5, 0.7, 0.8, 0.5, '#4a3626'],
  ['landline_phone', 6.9, 0.86, 9.5, 0.28, 0.12, 0.2, '#7a1f1f'],
  // kitchen
  ['counter_n', 2.0, 0.45, 0.35, 3.8, 0.9, 0.6, '#8a7a5c'],
  ['fridge', 4.45, 0.9, 0.5, 0.9, 1.8, 0.8, '#b0aa98'],
  ['dining_table', 2.6, 0.38, 3.0, 1.5, 0.76, 0.9, '#5d442c'],
  ['chair1', 1.8, 0.45, 3.3, 0.4, 0.9, 0.4, '#4a3626'],
  ['chair2', 3.4, 0.45, 3.3, 0.4, 0.9, 0.4, '#4a3626'],
  ['cat_bowl', 0.5, 0.05, 2.6, 0.25, 0.1, 0.25, '#9a3b3b'],
  // bedroom
  ['bed', 12.6, 0.3, 8.8, 2.4, 0.6, 1.7, '#5a4a5c'],
  ['bed_pillow', 13.5, 0.68, 8.8, 0.5, 0.16, 1.2, '#cfc4b0'],
  ['desk', 8.6, 0.4, 9.4, 1.4, 0.8, 0.6, '#4a3626'],
  ['wardrobe', 8.5, 1.0, 6.5, 1.2, 2.0, 0.7, '#3f3020'],
  ['dresser', 13.4, 0.5, 6.9, 1.0, 1.0, 0.55, '#4a3626'],
  // grandma
  ['g_bed', 5.9, 0.3, 1.2, 1.8, 0.6, 1.4, '#7a6a72'],
  ['g_vanity', 8.4, 0.5, 1.0, 1.0, 1.0, 0.5, '#5d442c'],
  ['g_sewing', 8.3, 0.4, 3.2, 1.1, 0.8, 0.6, '#5d442c'],
  // bathroom
  ['tub', 9.6, 0.3, 1.0, 1.0, 0.6, 1.7, '#c8c2b2'],
  ['sink', 11.5, 0.45, 0.6, 0.7, 0.9, 0.5, '#c8c2b2'],
  ['cabinet_mirror', 11.5, 1.7, 0.18, 0.7, 0.6, 0.12, '#8a8272'],
  ['toilet', 11.5, 0.25, 2.2, 0.5, 0.5, 0.6, '#c8c2b2'],
  // utility
  ['washer', 12.6, 0.5, 0.6, 0.8, 1.0, 0.7, '#a8a294'],
  ['dryer', 13.5, 0.5, 0.6, 0.8, 1.0, 0.7, '#a8a294'],
  ['breaker_box', 13.8, 1.5, 2.6, 0.1, 0.7, 0.5, '#5a6068'],
  ['utility_shelf', 12.3, 1.0, 3.5, 0.5, 2.0, 0.4, '#5d442c'],
  // closet
  ['closet_shelf', 0.3, 1.2, 4.4, 0.5, 2.2, 0.5, '#4a3626'],
  // porch
  ['porch_post1', 2.3, 1.2, 12.0, 0.18, 2.4, 0.18, '#6d4f33'],
  ['porch_post2', 6.7, 1.2, 12.0, 0.18, 2.4, 0.18, '#6d4f33'],
  ['porch_bench', 5.9, 0.3, 10.6, 1.4, 0.6, 0.5, '#5d442c'],
  // backyard
  ['grave_mound', 3, 0.08, -1.6, 0.7, 0.16, 0.5, '#4a3a28'],
  ['fence_n', 7, 0.8, -3.9, 14, 1.6, 0.15, '#5d4a33'],
];

export const NO_COLLIDE = new Set([
  'cat_bowl',
  'bed_pillow',
  'grave_mound',
  'landline_phone',
  'cabinet_mirror',
  'tv',
  'couch_back',
]);
