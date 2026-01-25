// 在compile 函数当中
// 需要处理 元素 文本 表达式的解析
// 在处理的时候 应该先处理孩子 如将孩子合并后 再去处理父节点
// 这时候可以添加退出函数 
// 暂存退出函数 延迟执行
function transformElement(node,context){
  console.log('transformElement');
  return function(){
    console.log('文本处理后触发');
  }
}

function transformText(node,context){
  // 一般文本是在节点中
  console.log('transformText');
  return function(){
    console.log('文本处理后 执行后续代码');
  }
}
// 处理表达式
function transformExpression(node,context){
  return () => {
  }
}

function handleNode (){
  // 接受退出函数
  let exits = []
  let transforms = [transformElement,transformText,transformExpression]
  for(let i = 0 ; i < transforms.length;i++){
    let exit = transforms[i](1,2)
    exit && exits.push(exit)
  }
  // 这时候处理节点是按照先序 元素 -> 文本  去存储
  // 但是我们执行的exits 应该是 文本 -> 元素 即后序
  let i = exits.length
  while(i--){
    exits[i]()
  }
}