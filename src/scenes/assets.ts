export const asset = (name: string) => import.meta.env.BASE_URL + 'assets/phase3/' + name
export const dracoPath = asset('draco/')

/** Residence PBR maps, shared by the loader and the idle prefetch. */
export const residenceTextures = {
  cement: asset('concrete.webp'), cementNormal: asset('concrete-normal.webp'), cementRough: asset('concrete-rough.webp'),
  wood: asset('oak.webp'), woodNormal: asset('oak-normal.webp'), woodRough: asset('oak-rough.webp'),
  clothNormal: asset('linen-normal.webp'),
  tile: asset('stone.webp'), tileNormal: asset('stone-normal.webp'),
}

/** Network assets each study needs before its first frame. */
export const sceneAssets = {
  car: { models: [asset('apex.glb')], textures: [] as string[], environment: asset('studio.hdr') },
  house: { models: [asset('chair.glb'), asset('plant.glb')], textures: Object.values(residenceTextures), environment: asset('sky.hdr') },
} as const
