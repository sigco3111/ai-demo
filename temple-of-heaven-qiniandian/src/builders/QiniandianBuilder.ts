import * as THREE from 'three';
import { ExplodeRegistry, MaterialPalette } from '../types/architecture';
import { buildTerrace } from './TerraceBuilder';
import { buildBalustrades } from './BalustradeBuilder';
import { buildColumns } from './ColumnsBuilder';
import { buildHallBody } from './HallBodyBuilder';
import { buildDoorsAndWindows } from './DoorsWindowsBuilder';
import { buildDougong } from './DougongBuilder';
import { buildRoofs } from './RoofBuilder';

/**
 * Master assembler for the Hall of Prayer for Good Harvests (北京天坛祈年殿).
 * Composes every architectural subsystem and registers all layered explode tracks.
 */
export function buildQiniandian(
  palette: MaterialPalette,
  explode: ExplodeRegistry
): THREE.Group {
  const monument = new THREE.Group();
  monument.name = 'BeijingTempleOfHeaven_Qiniandian';

  monument.add(buildTerrace(palette, explode));
  monument.add(buildBalustrades(palette, explode));
  monument.add(buildColumns(palette, explode));
  monument.add(buildHallBody(palette, explode));
  monument.add(buildDoorsAndWindows(palette, explode));
  monument.add(buildDougong(palette, explode));
  monument.add(buildRoofs(palette, explode));

  return monument;
}
