import { ShapeFlags } from '@mini-vue/shared'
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

  const mountedElement = (vnode,container) => {
    const { children, type, props,shapeFlag } = vnode
    let el = hostCreateElement(type)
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
    console.log(vnode)
  }

  // 主要渲染函数
  const patch = (n1,n2,container) => {
    if(n1 === n2){
      return
    }
    if(n1 === null){
      mountedElement(n2,container)
    }
  }

  const render = (vnode, container) => {
    // 将虚拟节点渲染到容器中
    patch(container._vnode || null, vnode, container)
    container._vnode = vnode
  }
  return {
    render
  }
}

export * from './h'