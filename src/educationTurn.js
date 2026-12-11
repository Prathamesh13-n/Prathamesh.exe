export function requestChapter(page, index, animate) {
  if (!animate) return { index, turningTo: null }
  if (page.turningTo !== null || page.index === index) return page
  return { index: page.index, turningTo: index }
}

export function finishChapterTurn(index, requested, animate) {
  if (!animate) return { index: requested, turningTo: null }
  return requestChapter({ index, turningTo: null }, requested, true)
}
