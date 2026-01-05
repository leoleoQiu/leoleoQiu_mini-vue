export const nodeOps = {
  insert(el,parent,taget = null){
    parent.insertBefore(el, taget)
  },
  remove(el){
    const parent = el.parentNode;
    parent && parent.removeChild(el);
  },
  createElement(type){
    return document.createElement(type)
  },
  createText:(text) => document.createTextNode(text),
  setText:(node,test) => {
    node.nodeValue = test
  },
  setElementText(el, text){
    el.textContent = text;
  },
  parentNode(node){
    return node.parentNode
  },
  nextSibling(node){
    return node.nextSibling
  }
}