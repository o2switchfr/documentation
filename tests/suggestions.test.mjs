import assert from 'node:assert/strict'
import { it } from 'node:test'
import { suggestions } from '../shared/search/suggestions.ts'

const page = (to, label = to) => ({ to, label })

it('trois pages récentes au plus, sans les entrées « Vue d\'ensemble »', () => {
  const { recent } = suggestions([page('/a/'), page('/g/', 'Vue d\'ensemble'), page('/b/'), page('/c/'), page('/d/')], [])
  assert.deepEqual(recent.map(item => item.to), ['/a/', '/b/', '/c/'])
})

it('quatre pages utiles au plus, sans celles déjà dans les récentes', () => {
  const popular = ['/a/', '/p1/', '/p2/', '/p3/', '/p4/', '/p5/'].map(to => page(to))
  const result = suggestions([page('/a/')], popular)
  assert.deepEqual(result.popular.map(item => item.to), ['/p1/', '/p2/', '/p3/', '/p4/'])
})
