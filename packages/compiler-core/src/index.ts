// 编译分为三步
// 1. 将模板转换为抽象语法树（AST）
// 2. 转化生成codegen的抽象语法树
// 3. 将codegen的抽象语法树 转化为可执行的render函数代码字符串


// 将模板转换为抽象语法树（AST）
function createParserContext(content:string){
  return {
    originalSource:content,
    source:content,
    line:1,
    column:1,
    offset:0
  }
}
function getCursor(context){
  const {line,column,offset} = context
  return {line,column,offset}
}

function getSelection(context,start,end) {
  const endPos = end || getCursor(context)
  return {
    start,
    end: endPos,
    source: context.originalSource.slice(start.offset, endPos.offset)
  }
}
// 截取source
function advanceBy(context,endIndex){
  context.source = context.source.slice(endIndex)
}
// 删除空格
function advanceSpaces(context){
  const match = /^[\t\r\n\f ]+/.exec(context.source)
  if(match){
    advanceBy(context,match[0].length)
  }
}
// 处理文本
function parseTextData(context,endIndex){
  const content = context.source.slice(0,endIndex)
  advanceBy(context,endIndex)
  return content
}

function parseText(context){
  // 采用数组的方式 方便扩展其他元素
  let tokens = ['<','{{']
  let endIndex = context.source.length
  for(let i=0;i<tokens.length;i++){
    let index = context.source.indexOf(tokens[i],1)
    if(index !== -1 && index < endIndex ){
      endIndex = index
    }
  }
  let content = parseTextData(context,endIndex)
  return {
    content,
    type:'Text'
  }
}


// 元素
// props
function parseAttributeValue(context){
    const quote = context.source[0]
    const isQuoted = quote === `"` || quote === `'`
    let content
    if(isQuoted){
      // 有引号
      advanceBy(context,1)
      const endIndex = context.source.indexOf(quote)
      content = parseTextData(context,endIndex)
      advanceBy(context,1) // 结束引号
    }else {
      // 无引号
      content = context.source.match(/([^ \t\r\n/>])+/)[1] // 取出内容 删除空格
      advanceBy(context,content.length)
    }
    return content
}

function parseAttribute(context){
  let match = /^[^\t\r\n\f />][^\t\r\n\f />=]*/.exec(context.source)
  const name = match[0]
  advanceBy(context,match[0].length)
  let value
  if(/^[\t\r\n\f ]*=/.test(context.source)){
    advanceSpaces(context)
    advanceBy(context,1) // =
    advanceSpaces(context)

    value = parseAttributeValue(context)

  }
  return {
    type:'Attribute',
    name,
    value:{
      type: 'text',
      content:value
    }
  }
}

function parseAttributes(context){
  const props = []
  while(context.source.length > 0 && !context.source.startsWith('>') && !context.source.startsWith('/>')){
    props.push(parseAttribute(context));
    advanceSpaces(context)
  }
  return props
}

// tag处理
function parseTag(context){
  const match = /^<\/?([a-z][^ \t\r\n/>]*)/.exec(context.source)
  const tag = match[1]
  advanceBy(context,match[0].length)
  // 删除空格
  advanceSpaces(context)

  let props = parseAttributes(context)
  let isSelfClosing = false
  if(context.source.startsWith('/>')){
    isSelfClosing = true
  }
  advanceBy(context,isSelfClosing ? 2 : 1)
  return {
    type:'Element',
    tag,
    isSelfClosing,
    loc: {},
    props
  }
}

// 处理元素
function parseElement(context){
  const ele:any = parseTag(context)
  // 递归孩子节点 结尾标签跳过
  const children = parseChidren(context)
  // 闭合标签直接处理掉
  if(context.source.startsWith('</')){
    parseTag(context)
  }
  ele.children = children
  ele.loc = {}
  return ele
}

function isEnd(context){
  const c = context.source
  // 遇到结束标签就停止
  if(c.startsWith('</')) return true
  return !c
}
function parseChidren(context){
  const nodes = []
  while(!isEnd(context)){
    let node
    const c = context.source
    if(c.startsWith('{{')){ // {{ }}
      node = '元素'
      context.source = ''
    } else if(c[0] === '<'){ // <div>
      node = parseElement(context)
    } else {  // 文本  abc    {{ }} <div>
      node = parseText(context)
    }
    nodes.push(node)
  }
  for(let i=0;i<nodes.length;i++){
    let node = nodes[i]
    if(node && node.type === 'Text'){
        if(!/[^\t\r\n\f ]/.test(node.content)){
        nodes[i] = null
      }
    }
  }
  console.log(Boolean.toString());
  return nodes.filter(Boolean)
}
function createRoot(children){
  return {
    type:'Root',
    children
  }
}

function parse(template:string){
  const context = createParserContext(template)
  return createRoot(parseChidren(context))
}

export {parse}