import { nodeOps } from "./nodeOps"
import { patchOps } from "./patchOps"

import { createRenderer } from "@mini-vue/runtime-core"
export const renderOptions = Object.assign({ patchProp:patchOps }, nodeOps)
export const render = (vnode, container) => {
  return createRenderer(renderOptions).render(vnode, container)
}
export * from "@mini-vue/runtime-core"