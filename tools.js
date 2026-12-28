// Parse to validate, then lay out original tokens so large numbers retain precision.
function jsonTokens(text, space) {
  JSON.parse(text)
  const tokens = text.match(/"(?:\\.|[^"\\])*"|[^\s{}[\],:"]+|[{}[\],:]/g)
  let depth = 0
  const line = () => space ? '\n' + ' '.repeat(depth * space) : ''
  return tokens.map((t,i) => {
    let type = '', value = t
    if ('[{'.includes(t)) {
      depth++
      if (!']}'.includes(tokens[i+1])) value += line()
    } else if (']}'.includes(t)) {
      depth--
      if (!'[{'.includes(tokens[i-1])) value = line() + t
    } else if (t === ',') value += line()
    else if (t === ':') value += space ? ' ' : ''
    else if (t.startsWith('"')) type = tokens[i+1] === ':' ? 'key' : 'string'
    else type = /^[-0-9]/.test(t) ? 'num' : 'literal'
    return {value,type}
  })
}
function base64(text,decode) {
  if (decode) {
    const bytes = Uint8Array.from(atob(text), c => c.charCodeAt(0))
    return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes)
  }
  return btoa(Array.from(new TextEncoder().encode(text), b => String.fromCharCode(b)).join(''))
}
function password(length, groups) {
  if (!groups.length || length < groups.length) throw Error('Select at least one character group.')
  const pool = groups.join('')
  const limit = 256 - 256 % pool.length
  let result
  do {
    result = ''
    while (result.length < length) {
      for (const b of crypto.getRandomValues(new Uint8Array(length))) {
        if (b < limit) result += pool[b % pool.length]
        if (result.length === length) break
      }
    }
  } while (!groups.every(g => [...result].some(c => g.includes(c))))
  return result
}
function colors(hex) {
  if (!/^#?[a-f0-9]{6}$/i.test(hex)) throw Error('Use six hex digits, e.g. #63E6BE.')
  const rgb = hex.replace('#','').match(/../g).map(s => parseInt(s,16))
  const [r,g,b] = rgb.map(x => x/255)
  const max = Math.max(r,g,b), min = Math.min(r,g,b), d = max-min, l = (max+min)/2
  const h = !d ? 0 : max === r ? (g-b)/d : max === g ? (b-r)/d+2 : (r-g)/d+4
  const s = d ? d/(1-Math.abs(2*l-1)) : 0
  return ['#'+hex.slice(-6).toUpperCase(), 'rgb('+rgb.join(', ')+')',
    'hsl('+Math.round((h*60+360)%360)%360+', '+Math.round(s*100)+'%, '+Math.round(l*100)+'%)']
}
if (typeof module !== 'undefined') module.exports = {jsonTokens,base64,password,colors}
