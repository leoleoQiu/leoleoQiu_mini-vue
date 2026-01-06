import { ShapeFlags } from '@mini-vue/shared'
export function h(type,props?,children?){
  let l = arguments.length
  if(type === null){
    return null;
  }
  if(l === 2){
    // 2个参数时
    // 第二个参数 为数组 则是children
    // 第二个参数 为对象 则是 props 或者 h('div',h('span'))
    if(Object.prototype.toString.call(props) === '[object Object]'){
      if(isVNode(props)){
        return createVNode(type,null,[props])
      }else{
        return createVNode(type,props)
      }
    }
    // 儿子是数组 或 文本
    return createVNode(type,null,props)
  }
  if(l > 3){
    return createVNode(type,props,Array.prototype.slice.call(arguments,2))
  }
  if(l === 3 && isVNode(children)){
    return createVNode(type,props,[children])
  }
  //文本的情况
  return createVNode(type,props,children)
}

function isVNode(value){
  return !!(value && value.__v_isVNode)
}

export function isSameVnode(n1,n2){
  return n1.type === n2.type && n1.key === n2.key
}

function createVNode(type,props?,children?){
  const shapeFlag = typeof type === 'string' ?  ShapeFlags.ELEMENT : 0
  const vnode = {
    __v_isVNode: true,
    type,
    props,
    children,
    shapeFlag,
    key: props && props.key,
    el:null // 对应的真实节点
  }
  
  if(children){
    if(Array.isArray(children)){
      vnode.shapeFlag |= ShapeFlags.ARRAY_CHILDREN
    } else {
      children = children.toString()
      vnode.shapeFlag |= ShapeFlags.TEXT_CHILDREN
    }
  }
  return vnode
}
