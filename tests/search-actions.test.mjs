import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { actionFor, markdownLink, rawMarkdownPath } from '../shared/search/actions.ts'

const press = (key, extra = {}) => ({ key, ctrlKey: true, metaKey: false, altKey: false, shiftKey: false, ...extra })

describe('actions de la recherche', () => {
  it('associe Ctrl ou ⌘ + touche à une action', () => {
    assert.equal(actionFor(press('Enter')), 'tab')
    assert.equal(actionFor(press('c')), 'link')
    assert.equal(actionFor(press('E')), 'markdown-link')
    assert.equal(actionFor(press('d', { ctrlKey: false, metaKey: true })), 'markdown-page')
  })

  it('ignore les touches seules, AltGr et les combinaisons avec Maj', () => {
    assert.equal(actionFor(press('c', { ctrlKey: false })), undefined)
    assert.equal(actionFor(press('e', { altKey: true })), undefined)
    assert.equal(actionFor(press('c', { shiftKey: true })), undefined)
    assert.equal(actionFor(press('v')), undefined)
  })

  it('écrit un lien Markdown sans casser les crochets du titre', () => {
    assert.equal(markdownLink('Cache [v2]', 'https://x.test/a/'), '[Cache \\[v2\\]](https://x.test/a/)')
  })

  it('trouve la version Markdown de la page, ancre comprise', () => {
    assert.equal(rawMarkdownPath('/cpanel/emails/'), '/raw/cpanel/emails.md')
    assert.equal(rawMarkdownPath('/guides/pour-commencer/#cpanel'), '/raw/guides/pour-commencer.md')
  })
})
