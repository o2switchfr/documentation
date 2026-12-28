import assert from 'node:assert/strict'
import { it } from 'node:test'
import { frameWidth } from '../app/utils/figure.ts'

it('plafonne le cadre d\'une grande capture par sa largeur et par la hauteur d\'écran', () => {
  assert.equal(frameWidth(1600, 800), 'max(16rem, min(48rem, 1600px + 1.5rem, 70vh * 2 + 1.5rem))')
})

it('garde le plafond de largeur quand les dimensions sont inconnues', () => {
  assert.equal(frameWidth(), '48rem')
})
