<script setup lang="ts">
import { computed, ref, reactive, watch } from 'vue'
import type { PeriodDTO,RulerDTO } from '../api/models'
import {createPeriod,updatePeriod,deletePeriod,createRuler,updateRuler,deleteRuler,uploadMedia,deleteMedia,getRuler} from '../api/numismaticsApi'
import {blank,errorMessage} from '../composables/format'
import FieldInput from './FieldInput.vue'
import MediaSlot from './MediaSlot.vue'

const props=defineProps<{mode:'period'|'ruler'; periods:PeriodDTO[]; rulers:RulerDTO[]; initialId?:string; revision:number}>()
const emit=defineEmits<{changed:[];notify:[message:string];invalid:[message:string];dirty:[value:boolean];busy:[value:boolean]}>()
const id=ref(props.initialId??''), busy=ref(false), creating=ref(!id.value), search=ref('')
const list=computed(()=>props.mode==='period'?props.periods:props.rulers)
const visible=computed(()=>list.value.filter(x=>x.name.toLocaleLowerCase('cs').includes(search.value.toLocaleLowerCase('cs'))))
const p=reactive({name:'',shortName:'',defaultMint:'',defaultMetal:'',defaultNominal:'',defaultRuler:'',order:'0'})
const r=reactive({name:'',lifeSpan:'',reign:'',monetaryReform:'',periodIds:[] as string[]})
const portrait=ref<string|null>(null), initial=ref('')
const snapshot=()=>JSON.stringify(props.mode==='period'?p:r)
const dirty=computed(()=>snapshot()!==initial.value)
const members=computed(()=>props.rulers.filter(x=>x.periodIds.includes(id.value)))
function reset(target:string){
    id.value=target;creating.value=!target
    const a=props.periods.find(x=>x.id===target), b=props.rulers.find(x=>x.id===target)
    Object.assign(p,{name:a?.name??'',shortName:a?.shortName??'',defaultMint:a?.defaultMint??'',defaultMetal:a?.defaultMetal??'',defaultNominal:a?.defaultNominal??'',defaultRuler:a?.defaultRuler??'',order:String(a?.order??Math.max(-1,...props.periods.map(x=>x.order))+1)})
    Object.assign(r,{name:b?.name??'',lifeSpan:b?.lifeSpan??'',reign:b?.reign??'',monetaryReform:b?.monetaryReform??'',periodIds:[...(b?.periodIds??[])]})
    portrait.value=b?.portraitFileId??null;initial.value=snapshot()
}
reset(id.value)
watch(dirty,v=>emit('dirty',v),{immediate:true})
watch(busy,v=>emit('busy',v))
function select(target:string){if(!busy.value&&(!dirty.value||window.confirm('Zahodit neuložené změny?')))reset(target)}
async function save(){
    const name=(props.mode==='period'?p.name:r.name).trim()
    if(!name){emit('invalid','Název je povinný.');return}
    busy.value=true
    try {
        if(props.mode==='period'){
            const order=Number(p.order)
            if(!p.order.trim()||!Number.isSafeInteger(order)||order<0)throw new Error('Pořadí musí být nezáporné celé číslo.')
            const opt={shortName:blank(p.shortName),defaultMint:blank(p.defaultMint),defaultMetal:blank(p.defaultMetal),defaultNominal:blank(p.defaultNominal)}
            const result=creating.value?await createPeriod({name,order,shortName:opt.shortName??undefined,defaultMint:opt.defaultMint??undefined,defaultMetal:opt.defaultMetal??undefined,defaultNominal:opt.defaultNominal??undefined}):await updatePeriod(id.value,{name,order,...opt,defaultRuler:blank(p.defaultRuler)})
            id.value=result.id
        }else{
            const opt={lifeSpan:blank(r.lifeSpan),reign:blank(r.reign),monetaryReform:blank(r.monetaryReform)}
            const result=creating.value?await createRuler({name,periodIds:r.periodIds,lifeSpan:opt.lifeSpan??undefined,reign:opt.reign??undefined,monetaryReform:opt.monetaryReform??undefined}):await updateRuler(id.value,{name,periodIds:r.periodIds,...opt})
            id.value=result.id;portrait.value=result.portraitFileId
        }
        creating.value=false;initial.value=snapshot();emit('changed');emit('notify','Záznam uložen.')
    }catch(e){emit('invalid',errorMessage(e))}finally{busy.value=false}
}
async function remove(){
    if(!id.value||!window.confirm('Opravdu smazat tento záznam?'))return
    busy.value=true
    try{if(props.mode==='period')await deletePeriod(id.value);else await deleteRuler(id.value);reset('');emit('changed');emit('notify','Záznam smazán.')}
    catch(e){emit('invalid',errorMessage(e))}finally{busy.value=false}
}
async function media(file?:File){
    if(!id.value||busy.value||dirty.value)return
    if(!file&&!window.confirm('Opravdu smazat portrét?'))return
    busy.value=true
    try{if(file)await uploadMedia(id.value,'portrait',file);else await deleteMedia(id.value,'portrait');portrait.value=(await getRuler(id.value)).portraitFileId;emit('changed');emit('notify',file?'Portrét nahrán.':'Portrét smazán.')}
    catch(e){emit('invalid',errorMessage(e))}finally{busy.value=false}
}
</script>
<template>
    <div class="manage-grid">
        <section class="panel">
            <div class="panel-head"><h2>{{mode==='period'?'Období':'Panovníci'}}</h2><button class="primary" :disabled="busy" @click="select('')">+ Nový záznam</button></div>
            <div class="panel-body stack">
                <input v-model="search" placeholder="Hledat podle názvu…">
                <div class="manage-list stack" style="gap:5px">
                    <button v-for="item in visible" :key="item.id" :class="{active:id===item.id}" :disabled="busy" @click="select(item.id)">{{item.name}} <span>›</span></button>
                    <div v-if="!visible.length" class="empty muted">Žádné záznamy</div>
                </div>
            </div>
        </section>
        <section class="panel">
            <div class="panel-head"><h2>{{creating?'Nový záznam':'Upravit záznam'}}</h2><span v-if="dirty" class="badge accent">Neuloženo</span></div>
            <form class="panel-body stack" @submit.prevent="save">
                <fieldset :disabled="busy" class="stack" style="border:0;padding:0;margin:0;min-width:0">
                    <template v-if="mode==='period'">
                        <FieldInput v-model="p.name" label="Název období" :max-length="250" required/>
                        <div class="grid"><FieldInput v-model="p.shortName" label="Zkratka" :max-length="250"/><FieldInput v-model="p.order" label="Pořadí" type="number" step="1" :min="0" required/></div>
                        <FieldInput v-model="p.defaultNominal" label="Výchozí nominál" :max-length="250"/>
                        <div class="grid"><FieldInput v-model="p.defaultMint" label="Výchozí mincovna" :max-length="250"/><FieldInput v-model="p.defaultMetal" label="Výchozí kov"/></div>
                        <label class="field"><span>Výchozí panovník</span><select v-model="p.defaultRuler" :disabled="creating"><option value="">Bez výchozího panovníka</option><option v-for="member in members" :key="member.id" :value="member.id">{{member.name}}</option></select><small v-if="creating">Dostupné po vytvoření období a přiřazení panovníka.</small></label>
                    </template>
                    <template v-else>
                        <FieldInput v-model="r.name" label="Jméno panovníka" :max-length="250" required/>
                        <div class="grid"><FieldInput v-model="r.lifeSpan" label="Život" :max-length="1000"/><FieldInput v-model="r.reign" label="Vláda" :max-length="1000"/></div>
                        <FieldInput v-model="r.monetaryReform" label="Měnová reforma" :max-length="1000" type="textarea"/>
                        <label class="field"><span>Období</span><select v-model="r.periodIds" multiple><option v-for="period in periods" :key="period.id" :value="period.id">{{period.name}}</option></select><small>Více období vyberete pomocí Ctrl.</small></label>
                        <MediaSlot title="Portrét panovníka" variant="portrait" :file-id="portrait" :revision="revision" :disabled="creating||dirty" :busy="busy" @upload="media" @remove="media()" @invalid="emit('invalid',$event)"/>
                    </template>
                </fieldset>
                <div class="row end"><button v-if="!creating" class="danger" type="button" :disabled="busy" @click="remove">Smazat</button><button type="button" :disabled="busy||!dirty" @click="reset(id)">Storno změn</button><button class="primary" type="submit" :disabled="busy||(!creating&&!dirty)">Uložit</button></div>
            </form>
        </section>
    </div>
</template>
