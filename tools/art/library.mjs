// Which drawings to build, and where the results go.
//
// Normally that is the whole library of art/index.mjs, built into build/. With DRAFT=<category> in
// the environment (set by tools/draft.sh) it is that one file of art/scenes, built into
// build/draft/<category>.
export const DRAFT = process.env.DRAFT || ''
export const OUT = DRAFT ? `build/draft/${DRAFT}` : 'build'

const ROOT = new URL('../../', import.meta.url)

// The URL of a file, given by its path from the top of the repository.
export const repoFile = (path) => new URL(path, ROOT)

async function loadDraft() {
  const source = DRAFT === 'classics' ? 'art/classics.mjs' : `art/scenes/${DRAFT}.mjs`
  const { default: drawings } = await import(repoFile(source))
  return { CATEGORIES: [{ id: DRAFT, title: DRAFT, drawings }], COLLECTIONS: [] }
}

export const { CATEGORIES, COLLECTIONS } = DRAFT
  ? await loadDraft()
  : await import('../../art/index.mjs')
