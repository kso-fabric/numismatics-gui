// Deterministic types from the pinned Fabric OpenAPI contract; no dependencies.
import { readFileSync, writeFileSync } from 'node:fs'
const spec = JSON.parse(readFileSync(new URL('../openapi/numismatics-0.7.2.json', import.meta.url), 'utf8'))
const refName = ref => ref.split('/').at(-1)
function type(s = {}) {
    if (s.$ref) return refName(s.$ref)
    if (s.enum) return s.enum.map(v => JSON.stringify(v)).join(' | ')
    if (s.oneOf || s.anyOf) return (s.oneOf || s.anyOf).map(type).join(' | ')
    if (s.allOf) return s.allOf.map(type).join(' & ')
    if (Array.isArray(s.type)) return s.type.map(t => type({...s, type:t})).join(' | ')
    switch (s.type) {
        case 'integer': case 'number': return 'number'
        case 'string': return 'string'
        case 'boolean': return 'boolean'
        case 'null': return 'null'
        case 'array': return 'Array<' + type(s.items) + '>'
        case 'object': return s.properties ? '{ ' + fields(s.properties, s.required).join('; ') + ' }' : 'Record<string, unknown>'
        default: return 'unknown'
    }
}
function fields(props, required = []) {
    return Object.entries(props).map(([k,v]) => k + (required.includes(k) ? '' : '?') + ': ' + type(v))
}
let out = '// Generated from openapi/numismatics-0.7.2.json. Do not edit by hand.\n\n'
for (const [name, schema] of Object.entries(spec.components.schemas)) {
    if (schema.type === 'object' && schema.properties) out += 'export interface ' + name + ' {\n' + fields(schema.properties,schema.required).map(x=>'    '+x+'\n').join('')+'}\n\n'
    else out += 'export type ' + name + ' = ' + type(schema) + '\n\n'
}
for (const path of Object.values(spec.paths)) {
    for (const op of Object.values(path)) {
        if (!op.operationId) continue
        const params = (op.parameters || []).map(p=>p.$ref ? spec.components.parameters[refName(p.$ref)] : p).filter(p=>p.in==='query')
        if (!params.length) continue
        const name = op.operationId[0].toUpperCase()+op.operationId.slice(1)+'Query'
        out += 'export interface '+name+' {\n'+params.map(p=>'    '+p.name+(p.required?'':'?')+': '+type(p.schema)+'\n').join('')+'}\n\n'
    }
}
writeFileSync(new URL('../src/api/models.ts',import.meta.url),out)
