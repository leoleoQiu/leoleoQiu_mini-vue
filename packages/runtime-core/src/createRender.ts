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

  // 主要渲染函数
  const patch = (n1,n2,container) => {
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
    console.log(vnode)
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