marked.use({renderer:{
  html: () => '',
  image: ({text}) => text.replaceAll('&','&amp;').replaceAll('<','&lt;'),
  link({tokens}) { return this.parser.parseInline(tokens) }
}})
const $ = id => document.getElementById(id)
const btn = (id, icon, label='', title=label) =>
  `<button id="${id}" title="${title}" aria-label="${title}">${icons[icon] || ''}${label}</button>`
const list = [
  ['braces','JSON','JSON Formatter','Validate, format and minify JSON without changing the underlying values.',
    '{"project":"DevKit","version":"0.1.0","tools":["JSON","Base64","Markdown"],"offline":true,"settings":{"theme":"dark","indent":2}}'],
  ['key-round','Password','Password Generator','Generate a random password with your browser’s Web Crypto API.'],
  ['binary','Base64','Base64 Converter','Encode UTF-8 text or decode a Base64 string.','Hello, world!'],
  ['file-code-2','Markdown','Markdown Preview','Preview Markdown as you type. External images and links are disabled.',
    '# Hello, DevKit!\n\nA **local** workspace for developers.\n\n## First steps\n\n- Edit this text\n- Check the preview\n- Copy the rendered text\n\n`npm test`'],
  ['palette','Color','Color Converter','Pick a color or enter a hex code to get RGB and HSL values.'],
  ['qr-code','QR Code','QR Code Generator','Turn a link or a short message into a downloadable QR code.','https://github.com/']
]
const drafts = list.map(t => t[4])
const nav = document.querySelector('nav')
nav.innerHTML = list.map(([icon,name],i) => btn('tool'+i,icon,name)).join('')
$('shield').innerHTML = icons['shield-check']
$('theme').innerHTML = icons.sun
$('theme').onclick = () => {
  $('theme').innerHTML = document.body.classList.toggle('light') ? icons.moon : icons.sun
}
let timer
function toast(text) {
  $('toast').textContent = text
  clearTimeout(timer)
  timer = setTimeout(() => $('toast').textContent = '',2500)
}
function draw(i) {
  const [,name,title,description] = list[i]
  document.title = title + ' • DevKit'
  Array.from(nav.children).forEach((node,j) => node.setAttribute('aria-pressed',i===j))
  const json=i===0, pass=i===1, b64=i===2, md=i===3, color=i===4, qr=i===5
  const textTool = !pass && !color
  let controls = ''
  if (json) controls = '<select id="spaces" aria-label="Indentation"><option value="2">2 spaces</option><option value="4">4 spaces</option><option value="0">Minify</option></select>'
  if (b64) controls = '<select id="mode" aria-label="Conversion"><option>Encode</option><option>Decode</option></select>'
  const groups = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz','0123456789','!@#$%^&*()-_=+?']
  let editor = '<textarea id="source" aria-label="Input" wrap="soft" spellcheck="false" placeholder="Enter text here…"></textarea>'
  if (pass) editor = `<div class="options"><label>Length <output id="count">24</output>
    <input id="length" type="range" min="8" max="96" value="24"></label>
    ${['Uppercase','Lowercase','Numbers','Symbols'].map((v,j)=>`<label><input type="checkbox" id="g${j}" checked> ${v}</label>`).join('')}</div>`
  if (color) editor = '<div class="options"><input id="pick" type="color" value="#63e6be" aria-label="Choose color"><input id="hex" aria-label="Hex code" value="#63E6BE"></div>'
  $('work').innerHTML = `
    <div class="heading"><div><h1>${title}</h1><p>${description}</p></div>
    <div class="actions">${controls}${btn('primary',pass?'refresh-cw':qr?'download':json?'wand-sparkles':'copy',
      pass?'Generate':qr?'Save PNG':json?'Format JSON':md?'Copy Markdown':'Copy result')}</div></div>
    <div class="grid">
      <section><div class="bar">${textTool?'Input':'Settings'}
       ${textTool?btn('sample','','Load sample')+btn('clear','trash-2','','Clear input'):''}</div>
       <div class="area">${editor}</div><div class="status" id="info"></div></section>
      <section><div class="bar">${md||qr?'Preview':'Output'}
        ${qr?'':btn('copy','copy','Copy')}</div>
        <div class="area"><div id="out" tabindex="0" class="${md?'preview':qr?'qr':pass||color?'big':'code'}"></div></div>
        <div class="status" id="state" role="status"></div></section>
    </div>`
  const input=$('source'), out=$('out'), state=$('state')
  let result=''
  function update() {
    const value = input?.value || ''
    result=''
    out.replaceChildren()
    state.className='status'
    state.textContent=''
    if (textTool) {
      drafts[i]=value
      $('info').textContent=value.split('\n').length+(value.includes('\n')?' lines':' line')+'   ·   '+value.length+(value.length===1?' character':' characters')
      if (!value) {state.textContent='Waiting for input'; return}
    }
    try {
      if (json) {
        const tokens=jsonTokens(value,Number($('spaces').value))
        const fragment=document.createDocumentFragment()
        for (const token of tokens) {
          const span=document.createElement('span')
          span.className=token.type
          span.textContent=token.value
          fragment.append(span)
          result+=token.value
        }
        out.append(fragment)
        state.textContent='✓  Valid JSON    ·    '+result.split('\n').length+(result.includes('\n')?' lines':' line')
      } else if (pass) {
        $('info').textContent='Generated on this device'
        $('count').value=$('length').value
        result=password(Number($('length').value),groups.filter((_,j)=>$('g'+j).checked))
        out.textContent=result
        state.textContent=result.length+' characters'
      } else if (color) {
        $('info').textContent='Click the swatch to choose a color'
        const values=colors($('hex').value.trim())
        $('pick').value=values[0]
        result=values.join('\n')
        out.textContent=result
        state.textContent='HEX    /    RGB    /    HSL'
      } else if (b64) {
        result=base64(value,$('mode').value==='Decode')
        out.textContent=result
        state.textContent=result.length+' characters'
      } else if (md) {
        out.innerHTML=DOMPurify.sanitize(marked.parse(value),{
          ALLOWED_TAGS:'h1 h2 h3 h4 h5 h6 p ul ol li strong em del blockquote pre code hr br table thead tbody tr th td'.split(' '),
          ALLOWED_ATTR:[],ALLOW_DATA_ATTR:false
        })
        result=out.innerText
        state.textContent='Live preview'
      } else {
        if (new TextEncoder().encode(value).length>2000) throw Error('Use at most 2,000 bytes.')
        const code=qrcode(0,'M')
        code.addData(value)
        code.make()
        const n=code.getModuleCount(), canvas=document.createElement('canvas')
        canvas.width=canvas.height=(n+8)*8
        const ctx=canvas.getContext('2d')
        ctx.fillStyle='white'
        ctx.fillRect(0,0,canvas.width,canvas.height)
        ctx.fillStyle='black'
        for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(code.isDark(r,c)) ctx.fillRect((c+4)*8,(r+4)*8,8,8)
        out.append(canvas)
        state.textContent=canvas.width+' × '+canvas.height+' px'
      }
      state.classList.add('ok')
    } catch (error) {
      state.classList.add('error')
      state.textContent=b64?'Enter valid Base64 containing UTF-8 text.':String(error.message||error)
    }
  }
  $('work').oninput = e => {
    if(e.target.id==='pick') $('hex').value=e.target.value.toUpperCase()
    if(json && e.target.id==='spaces') $('primary').lastChild.textContent=e.target.value==='0'?'Minify JSON':'Format JSON'
    update()
  }
  if(textTool) {
    input.value=drafts[i]
    $('clear').onclick=()=>{input.value='';update();input.focus()}
    $('sample').onclick=()=>{
      input.value=b64 && $('mode').value==='Decode'?'SGVsbG8sIHdvcmxkIQ==':list[i][4]
      update()
    }
  }
  async function copy(text) {
    if(!text) return toast('Nothing to copy')
    try {await navigator.clipboard.writeText(text);toast('Copied to clipboard')}
    catch {toast('Clipboard blocked. Select the text and copy manually.')}
  }
  if(!qr) $('copy').onclick=()=>copy(result)
  $('primary').onclick=()=>{
    if(pass) return update()
    if(json) {
      if(result) {input.value=result; update()}
      else input.focus()
    } else if(qr) {
      const canvas=out.querySelector('canvas')
      if(!canvas) return toast('Enter a link or message first')
      const link=document.createElement('a')
      link.download='devkit-qr.png'
      link.href=canvas.toDataURL()
      link.click()
    } else copy(md?input.value:result)
  }
  update()
}
list.forEach((_,i)=>$('tool'+i).onclick=()=>draw(i))
draw(0)
