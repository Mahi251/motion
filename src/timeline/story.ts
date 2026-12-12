import type { CameraKey, Chapter, Part, Scene, Vec3 } from './core'

export interface StoryChapter extends Chapter {
  text: string
  focus: string
}

export interface Story extends Scene {
  label: string
  title: readonly [string, string]
  chapters: readonly StoryChapter[]
}

export function chapter(start: number, end: number, title: string, text: string, focus: string): StoryChapter {
  return { start, end, title, text, focus }
}

export function part(id: string, name: string, details: string, start: number, end: number, from: Vec3, to: Vec3 = [0, 0, 0]): Part {
  return { id, name, details, start, end, from, to, preview: { start: .11, end: .28 } }
}

export const key = (at: number, position: Vec3, target: Vec3): CameraKey => ({ at, position, target })
