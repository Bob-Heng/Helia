import {ShaderChunk} from 'three'
// Under MSAA the pixel centre may lie outside a narrow triangle. Then
// extrapolating the reciprocal of perspective depth to the centre can
// put a sliver of distant pavement in front of a perfectly opaque wall.
// Interpolate at a covered sample, keeping every material on one depth scale.
const stable=source=>source.replace('varying float vFragDepth;', 'centroid varying float vFragDepth;')
export const depthDeclaration={
 vertex:stable(ShaderChunk.logdepthbuf_pars_vertex),
 fragment:stable(ShaderChunk.logdepthbuf_pars_fragment)
}
