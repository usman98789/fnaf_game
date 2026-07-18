import type * as THREE from 'three';
import type { AudioEngine } from '../audio/engine';
import type { World } from '../world/house';
import type { Player } from '../player/controller';
import type { Interactor } from '../player/interactor';
import type { Nikki } from '../nikki/brain';
import type { Sequencer } from '../systems/sequencer';
import type { NightManager } from '../systems/night';
import type { Director } from '../systems/director';
import type { UI } from '../ui/ui';
import type { PhoneSystem } from '../systems/phone';
import type { Settings } from './settings';
import type { Input } from './input';

export type AppState = 'menu' | 'playing' | 'credits';

export interface SaveData {
  night: number;
  phase: number;
  D: number;
  J: number;
  polaroids: string[];
  stayHuntUsed: boolean;
  unlockedStay: boolean;
  persistentProps: Record<string, string>;
}

export interface MetaData {
  creditsSeen: boolean;
  polaroidsAll: string[]; // across playthroughs, for the gallery
}

export interface G {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  app: AppState;
  paused: boolean;
  sim: number; // accumulated sim time (s), stops while paused
  flags: Map<string, unknown>;
  rng: () => number;
  input: Input;
  settings: Settings;
  save: SaveData;
  audio: AudioEngine;
  world: World;
  player: Player;
  interactor: Interactor;
  nikki: Nikki;
  seq: Sequencer;
  night: NightManager;
  director: Director;
  phone: PhoneSystem;
  ui: UI;
  debug: boolean;
}

export function defaultSave(): SaveData {
  return {
    night: 0,
    phase: 0,
    D: 70,
    J: 0,
    polaroids: [],
    stayHuntUsed: false,
    unlockedStay: false,
    persistentProps: {},
  };
}

export function flag(g: G, k: string): boolean {
  return !!g.flags.get(k);
}
export function setFlag(g: G, k: string, v: unknown = true): void {
  g.flags.set(k, v);
}
