import { ShapeFlags } from '@mini-vue/shared'
import { isSameVnode } from './h'
import getSequence from './seq'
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
  const mountedElement = (vnode,container,anchor) => {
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
    hostInsert(el,container,anchor)
  }

  // processElement 更新元素逻辑
  function processElement(n1,n2,container,anchor){
    if(n1 === null){
      mountedElement(n2,container,anchor)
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
    // 靶向更新优化 -- 待完善

    
    // 全量diff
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
    let i = 0
    let e1 = c1.length - 1
    let e2 = c2.length -1
    // 左侧对比
    while(i<=e1 && i<= e2){
      let n1 = c1[i]
      let n2 = c2[i]
      if(isSameVnode(n1,n2)){
        if(typeof n1 === 'object' && typeof n2 === 'object')
          {
          patch(n1,n2,el)
          }
      } else{
        break;
      }
      i++
    }
    while(i<=e1 && i<= e2){
      let n1 = c1[e1]
      let n2 = c2[e2]
      if(isSameVnode(n1,n2)){
        if(typeof n1 === 'object' && typeof n2 === 'object')
          {
            patch(n1,n2,el)
          }
      } else {
        break
      }
      e1--
      e2--
    }
    console.log(i,e1,e2)
    // 情况1：新的比老的多 创建新节点
    // [a,b]
    // [a,b,c] i=2 e1=1 e2=2  i> e1 && i<= e2

    // [a,b]
    // [c,a,b] i=0 e1=-1 e2=0  i> e1 && i<= e2
    if(i > e1){
      if(i <= e2){
        const nextPos = e2 + 1
        const anchor = nextPos < c2.length ? c2[nextPos].el : null
        while(i <= e2){
          patch(null,c2[i],el,anchor)
          i++
        }
      }
    }
    // 情况2：老的比新的多 删除老节点
    // [a,b,c]
    // [a,b] i=2 e1=2 e2=1  i<= e1 && i> e2
    
    // [c,a,b]
    // [a,b] i=0 e1=0 e2=-1  i <= e1 && i>e2
    else if(i > e2){
      if(i <= e1){
        while(i <= e1){
          unmounted(c1[i])
          i++
        }
      }
    }
    else{
      // 确认不变节点 变的区域进行改变
      // a b c d g e
      // a b f d c t e
      const s1 = i // 老的起始索引
      const s2 = i // 新的起始索引
      let map = new Map() // 存储新的节点和索引的映射关系
      let newIndexToOldIndexMap = new Array(e2 - s2 + 1).fill(0)
      for(let i = s2; i <= e2; i++){
        const Vnode = c2[i]
        map.set(Vnode.key, i)
      }
      // 遍历老节点 更新节点
      for(let i = s1; i <= e1; i++){
        const Vnode = c1[i]
        const newIndex = map.get(Vnode.key)
        if(newIndex === undefined){
          unmounted(Vnode)
        } else {
          if(typeof Vnode === 'object' && typeof c2[newIndex] === 'object'){
            // 之所以 i + 1 是为了区分 初始化的 0 防止与 新创的0 无法区分
            newIndexToOldIndexMap[newIndex - s2] = i + 1
            patch(Vnode,c2[newIndex],el)
          }
        }
      }
      console.log(newIndexToOldIndexMap)
      const seq = getSequence(newIndexToOldIndexMap)
      // 索引
      let j = seq.length - 1
      console.log(seq)
      // 调整位置 插入新的节点
      // 倒序遍历 因为 insertBefore 会把当前节点插入到锚点前面
      let tobePatched = e2 - s2 + 1
      for(let i = tobePatched -1; i >=0; i--){
        const newIndex = s2 + i
        let anchor = newIndex + 1 < c2.length ? c2[newIndex + 1].el : null
        const Vnode = c2[newIndex]
        // 新创建的节点 还没有插入 没有el
        if(Vnode.el === null){
          patch(null,Vnode,el,anchor)
        }else{
          // 如果在最长递增子序列中 则不需要移动位置
          if(i === seq[j]){
            j = j - 1;
          }else {
            hostInsert(Vnode.el,el,anchor)
          }
        }
      }
    }

    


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
  const patch = (n1,n2,container,anchor = null) => {
    // if( typeof n1 === 'string' && typeof n2 === 'string'){
    //   return
    // }
    if(n1 === n2){
      return
    }
    // n1 存在 但是和 n2 不一样 则卸载 n1
    if(n1 && !isSameVnode(n1,n2)){
      hostRemove(n1.el)
      // 可以走到后面的逻辑
      n1 = null
    }
    processElement(n1,n2,container,anchor)
  }


  // 渲染主要逻辑
  const render = (vnode, container) => {
    // 卸载逻辑
    if(vnode === null){
      if(container._vnode){
        hostRemove(container._vnode.el)
      }
    } else {
      // 将虚拟节点渲染到容器中
      patch(container._vnode || null, vnode, container)
      container._vnode = vnode
    }
  }
  return {
    render
  }
}