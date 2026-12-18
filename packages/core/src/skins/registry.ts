import type { SkinDefinition } from '../types';

const skinRegistry = new Map<string, SkinDefinition>();

export function registerSkin(skin: SkinDefinition): void {
  skinRegistry.set(skin.name, skin);
}

export function getSkin(nameOrDef: string | SkinDefinition): SkinDefinition | undefined {
  if (typeof nameOrDef !== 'string') {
    return nameOrDef;
  }
  return skinRegistry.get(nameOrDef);
}

export function listSkins(): string[] {
  return Array.from(skinRegistry.keys());
}
