// Which screen is open, how the clock waits, and the browser's Back button.
import test from 'node:test'
import assert from 'node:assert/strict'
import { clockSpeed, pageOf, pages, trail } from '../src/screens/pages.ts'

test('a page covers the map, but not a tool or while stops are picked', () => {
  for (const { id } of pages) {
    assert.equal(pageOf(id, false), id)
    assert.equal(pageOf(id, true), null)
  }
  for (const tool of ['inspect', 'build', 'signals'])
    assert.equal(pageOf(tool, false), null)
})

test('the clock returns to the speed it had', () => {
  for (const speed of [0, 1, 2, 5]) {
    assert.equal(clockSpeed(speed, true), 0)
    assert.equal(clockSpeed(speed, false), speed)
  }
})

// A browser history that steps back later, as a real one does.
function browser(state = null) {
  const entries = [state]
  let at = 0
  const waiting = []
  const past = {
    get state() {
      return entries[at]
    },
    pushState(next) {
      entries.splice(++at, Infinity, next)
    },
    replaceState(next) {
      entries[at] = next
    },
    back: () => waiting.push(-1),
  }
  let open = null
  const go = (to) => ((open = to), way.moved(to))
  const way = trail(past, go, () => go(null))
  const settle = () => {
    while (waiting.length) {
      at += waiting.shift()
      way.popped(past.state)
    }
  }
  return {
    go,
    settle,
    entries,
    get at() {
      return at
    },
    get open() {
      return open
    },
    press(step) {
      waiting.push(step)
      settle()
    },
  }
}

test('Back closes a page, and Forward opens it again', () => {
  const b = browser()
  b.go('trains')
  b.go('books')
  assert.equal(b.at, 1)
  b.press(-1)
  assert.equal(b.open, null)
  assert.equal(b.at, 0)
  b.press(1)
  assert.equal(b.open, 'books')
  assert.equal(b.entries.length, 2)
})

test('closing a page leaves nothing behind for Back', () => {
  const b = browser()
  for (let i = 0; i < 3; i++) {
    b.go('rivals')
    b.go(null)
    b.settle()
    assert.equal(b.at, 0)
  }
  // Opened again before the browser has stepped back.
  b.go('rivals')
  b.go(null)
  b.go('shares')
  b.settle()
  assert.equal(b.open, 'shares')
  assert.equal(b.at, 1)
  b.press(-1)
  assert.equal(b.open, null)
})

test('a reload forgets the page that was open', () => {
  const b = browser({ page: 'books' })
  assert.deepEqual(b.entries, [null])
  b.go('books')
  assert.equal(b.at, 1)
})
