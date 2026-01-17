import { ShapeFlags } from '@mini-vue/shared'
import { isSameVnode } from './h'
export const createRenderer = (options) => {
  const {
    insert: hostInsert,
    remove: hostRemove,
    patchProp: hostPatchProp,
    createElement: hostCreateElement,
    createText: hostCreateText,
    setText: hostSetText,
    setElementText: hostSetElementText,
    parentNode: hostParentNode,
    nextSibling: hostNextSibling
  } = options;

  const mountedChildren = (children,container) => {
    for(let i = 0; i < children.length; i++){
      const child = children[i]
      if(typeof child === 'string'){
        const textNode = hostCreateText(child)
        hostInsert(textNode,container)
      }else{
        patch(null,child,container)
      }
    }
  }
  // mountedElement 挂载元素
  const mountedElement = (vnode,container) => {
    const { children, type, props,shapeFlag } = vnode
    let el = hostCreateElement(type)
    vnode.el = el
    if(props){
      for(let key in props){
        hostPatchProp(el,key,null,props[key])
      }
    }
    // 9 & 8 > 0 说明是文本节点
    if(shapeFlag & ShapeFlags.TEXT_CHILDREN){
      hostSetElementText(el,children)
    }else if(shapeFlag & ShapeFlags.ARRAY_CHILDREN){
      mountedChildren(children,el)
    }
    hostInsert(el,container)
  }

  // processElement 更新元素逻辑
  function processElement(n1,n2,container){
    if(n1 === null){
      mountedElement(n2,container)
    } else{
      // n1,n2 isSameVnode 则走更新逻辑
      patchElement(n1,n2)
    }
  }


  // patchElement 更新元素
  function patchElement(n1,n2){
    const oldProps = n1.props || {}
    const newProps = n2.props || {}
    const el = n2.el = n1.el
    // 更新属性
    patchProps(newProps, oldProps, el)

    // 更新儿子
    patchChildren(n1,n2,el)
  }
  function patchProps(newProps, oldProps, el){
    // 新的有 旧的没有
    for(let key in newProps){
      hostPatchProp(el,key,oldProps[key],newProps[key])
    }
    
    // 旧的有 新的没有 则删除
    for(let key in oldProps){
      if(!(key in newProps)){
        hostPatchProp(el,key,oldProps[key],null)
      }
    }
  }

  function unmounted(n) {
    hostRemove(n.el)
  }
  function unmountedChildren(children){
    for(let i = 0; i < children.length; i++){
      const child = children[i]
      unmounted(child)
    }
  }

  // diff 算法核心
  function patchKeyChildren(c1,c2,el){
    // [a,b,c]
    // [a,b,d,e]
    let i = 0
    let e1 = c1.length - 1
    let e2 = c2.length -1
    // 左侧对比
    while(i<=e1 && i<= e2){
      let n1 = c1[i]
      let n2 = c2[i]
      if(isSameVnode(n1,n2)){
        patch(n1,n2,el)
      } else{
        break;
      }
      i++
    }
    while(i<=e1 && i<= e2){
      let n1 = c1[e1]
      let n2 = c2[e2]
      if(isSameVnode(n1,n2)){
        patch(n1,n2,el)
      } else {
        break
      }
      e1--
      e2--
    }
    console.log(i,e1,e2)
  }
  function patchChildren(n1,n2,el){
    const c1 = n1.children;
    const c2 = n2.children;
    
    const prevShapeFlag = n1.shapeFlag;
    const shapeFlag = n2.shapeFlag;

    // 1. 新的是文本,老的是数组移除老的
    // 2. 新的是文本，老的也是文本，内容不同替换
    // 3. 老的是数组，新的是数组 diff
    // 4. 老的是数组，新的不是数组，移除老的子节点
    // 5. 老的是文本，新的是空
    // 6. 老的是文本，新的是数组
    if(shapeFlag & ShapeFlags.TEXT_CHILDREN){
      if(prevShapeFlag & ShapeFlags.ARRAY_CHILDREN){
        // 老的是数组
        unmounted(c1)
      }
      if(c1 !== c2){
        hostSetElementText(el,c2)
      }
    } else {
      if(prevShapeFlag & ShapeFlags.ARRAY_CHILDREN){
        if(shapeFlag & ShapeFlags.ARRAY_CHILDREN){
          // diff
          patchKeyChildren(c1,c2,el)
        } else {
          // 新的不是数组（比如是 null/undefined）→ 卸载旧数组
          unmountedChildren(c1)
        }
      } else {
        if(prevShapeFlag & ShapeFlags.TEXT_CHILDREN){
          hostSetElementText(el,'')
        }
        if(shapeFlag & ShapeFlags.ARRAY_CHILDREN){
          mountedChildren(c2,el)
        }
      } 
    }
  }
  // 主要渲染函数
  const patch = (n1,n2,container) => {
    if( typeof n1 === 'string' && typeof n2 === 'string'){
      console.log(n1,n2)
      return
    }
    if(n1 === n2){
      return
    }
    // n1 存在 但是和 n2 不一样 则卸载 n1
    if(n1 && !isSameVnode(n1,n2)){
      hostRemove(n1.el)
      // 可以走到后面的逻辑
      n1 = null
    }
    processElement(n1,n2,container)
  }


  // 渲染主要逻辑
  const render = (vnode, container) => {
    // 卸载逻辑
    if(vnode === null){
      if(container._vnode){
        hostRemove(container._vnode.el)
      }
    }
    // 将虚拟节点渲染到容器中
    patch(container._vnode || null, vnode, container)
    container._vnode = vnode
  }
  return {
    render
  }
}