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
// 截取source
function advanceBy(context,endIndex){
  context.source = context.source.slice(endIndex)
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

function isEnd(context){
  return !context.source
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
      node = '标签'
    } else {  // 文本  abc    {{ }} <div>
      node = parseText(context)
    }
    nodes.push(node)
  }
  
  return nodes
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