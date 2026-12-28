const test = require('node:test')
const assert = require('node:assert/strict')
const {jsonTokens, base64, colors, password} = require('./tools')
const layout = (text, spaces) => jsonTokens(text, spaces).map(t => t.value).join('')

test('JSON preserves exact number tokens, repeated keys and escaped strings', () => {
  const text = String.raw`{"id":99999999999999999999,"id":1e-22,"quotes":"a\",b","list":[{},[],null,true]}`
  assert.equal(layout(layout(text, 4), 0), text)
})
test('JSON rejects invalid input', () => assert.throws(() => layout('[1,]', 2)))
test('Base64 handles Unicode and a leading byte order mark', () => {
  const text = '\ufeffhello 👋 世界'
  assert.equal(base64(base64(text),true),text)
  assert.equal(base64('Hi'),'SGk=')
})
test('Base64 rejects malformed input', () => assert.throws(() => base64('!',true)))
test('RGB and HSL handle primary colors and grayscale', () => {
  assert.deepEqual(colors('ff0000'),['#FF0000','rgb(255, 0, 0)','hsl(0, 100%, 50%)'])
  assert.equal(colors('#FFFFFF')[2],'hsl(0, 0%, 100%)')
  assert.throws(() => colors('12xy34'))
})
test('password respects selected groups', () => {
  const result = password(24,['ab','12'])
  assert.equal(result.length,24)
  assert.match(result,/^[ab12]+$/)
  assert.match(result,/[ab]/)
  assert.match(result,/[12]/)
  assert.throws(() => password(12,[]))
})
