import { create } from 'zustand'
import { chapterAt, initialState, transition } from './core'
import type { Event, Experience } from './core'
import type { Story, StoryChapter } from './story'
import { carStory } from '../scenes/car-track'
import { houseStory } from '../scenes/house-track'

export const stories: Record<Experience, Story> = { car: carStory, house: houseStory }
export const travel = 5200
export const useStory = create(initialState)

export function send(event: Event) {
  useStory.setState(state => transition(state, event, stories), true)
}

export function replaceInspection(partId: string) {
  useStory.setState(state => {
    const closed = transition(state, { type: 'close' }, stories)
    const next = transition(closed, { type: 'inspect', partId }, stories)
    return next.inspection ? next : state
  }, true)
}

export function currentChapter(): StoryChapter {
  const { active, progress } = useStory.getState()
  return chapterAt(stories[active], progress[active]) as StoryChapter
}
