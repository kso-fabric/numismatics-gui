<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { CoinDTO, CreateCoinRequest, UpdateCoinRequest, PeriodDTO, RulerDTO } from '../api/models'
import type { MediaSlot as Slot } from '../api/numismaticsApi'
import { blank, formatNumber } from '../composables/format'
import FieldInput from './FieldInput.vue'
import MediaSlot from './MediaSlot.vue'

const props = defineProps<{
    coin:CoinDTO|null; creating:boolean; periods:PeriodDTO[]; rulers:RulerDTO[];
    periodId:string; busy:boolean; mediaBusy:boolean; revision:number; formVersion:number
}>()
const emit = defineEmits<{
    save:[body:CreateCoinRequest|UpdateCoinRequest]; cancel:[]; remove:[]; dirty:[value:boolean];
    upload:[id:string,slot:Slot,file:File]; removeMedia:[id:string,slot:Slot];
    invalid:[message:string]; editRuler:[id:string]
}>()
const textValue=(x:unknown)=>x==null?'':String(x)
function initial(){
    const c=props.coin
    const p=props.periods.find(p=>p.id===props.periodId)
    return {
        periodIds:c?[...c.periodIds]:p?[p.id]:[] as string[],
        rulerIds:c?[...c.rulerIds]:p?.defaultRuler?[p.defaultRuler]:[] as string[],
        denomination:textValue(c?.denomination??(c?null:p?.defaultNominal)),
        fraction:textValue(c?.fraction), mintYear:textValue(c?.mintYear),
        mint:textValue(c?.mint??(c?null:p?.defaultMint)), mintMaster:textValue(c?.mintMaster),
        mintMark:textValue(c?.mintMark),catalogReference:textValue(c?.catalogReference),
        condition:textValue(c?.condition),defectDescription:textValue(c?.defectDescription),
        metal:textValue(c?.metal??(c?null:p?.defaultMetal)),prescribedFineness:textValue(c?.prescribedFineness),
        weight:textValue(c?.weight),averageWeight:textValue(c?.averageWeight),
        diameter:textValue(c?.diameter),averageDiameter:textValue(c?.averageDiameter),
        purchasePrice:textValue(c?.purchasePrice),purchaseSource:textValue(c?.purchaseSource),
        quantity:textValue(c?.quantity??1),notes:textValue(c?.notes)
    }
}
const draft=reactive(initial())
const baseline=ref(JSON.stringify(draft))
const selectedRulerId=ref('')
const dirty=computed(()=>JSON.stringify(draft)!==baseline.value)
const ruler=computed(()=>props.rulers.find(r=>r.id===selectedRulerId.value))
const availableRulers=computed(()=>props.rulers.filter(r=>draft.rulerIds.includes(r.id)||!draft.periodIds.length||r.periodIds.some(id=>draft.periodIds.includes(id))))
function reset(){
    Object.assign(draft,initial())
    baseline.value=JSON.stringify(draft)
    if(!draft.rulerIds.includes(selectedRulerId.value)) selectedRulerId.value=draft.rulerIds[0]??''
}
watch(()=>[props.coin?.id,props.creating,props.formVersion],reset,{immediate:true})
watch(()=>draft.rulerIds,ids=>{if(!ids.includes(selectedRulerId.value)) selectedRulerId.value=ids[0]??''},{deep:true})
watch(dirty,v=>emit('dirty',v),{immediate:true})
const nullableNumber=(v:string)=>v.trim()===''?null:Number(v)
function save(){
    const quantity=Number(draft.quantity)
    if(!draft.periodIds.length||!draft.rulerIds.length||!draft.denomination.trim()||!draft.metal.trim()||!draft.quantity.trim()||!Number.isSafeInteger(quantity)||quantity<0){
        emit('invalid','Vyplňte nominál, kov, počet kusů, nejméně jedno období a panovníka.');return
    }
    const required={periodIds:[...draft.periodIds],rulerIds:[...draft.rulerIds],denomination:draft.denomination.trim(),metal:draft.metal.trim(),quantity}
    const optional={
        fraction:blank(draft.fraction),mintYear:blank(draft.mintYear),mint:blank(draft.mint),
        mintMaster:blank(draft.mintMaster),mintMark:blank(draft.mintMark),catalogReference:blank(draft.catalogReference),
        condition:blank(draft.condition),defectDescription:blank(draft.defectDescription),prescribedFineness:blank(draft.prescribedFineness),
        weight:nullableNumber(draft.weight),averageWeight:nullableNumber(draft.averageWeight),
        diameter:nullableNumber(draft.diameter),averageDiameter:nullableNumber(draft.averageDiameter),
        purchasePrice:nullableNumber(draft.purchasePrice),purchaseSource:blank(draft.purchaseSource),notes:blank(draft.notes)
    }
    if(Object.values(optional).some(v=>typeof v==='number'&&(!Number.isFinite(v)||v<0))){emit('invalid','Číselné hodnoty musí být nezáporné.');return}
    if(props.creating){
        const body:CreateCoinRequest={
            ...required,
            fraction:optional.fraction??undefined,mintYear:optional.mintYear??undefined,mint:optional.mint??undefined,
            mintMaster:optional.mintMaster??undefined,mintMark:optional.mintMark??undefined,catalogReference:optional.catalogReference??undefined,
            condition:optional.condition??undefined,defectDescription:optional.defectDescription??undefined,prescribedFineness:optional.prescribedFineness??undefined,
            weight:optional.weight??undefined,averageWeight:optional.averageWeight??undefined,diameter:optional.diameter??undefined,
            averageDiameter:optional.averageDiameter??undefined,purchasePrice:optional.purchasePrice??undefined,purchaseSource:optional.purchaseSource??undefined,
            notes:optional.notes??undefined
        }
        emit('save',body)
    }else{
        emit('save',{...required,...optional})
    }
}
function upload(slot:Slot,file:File){
    const id=slot==='portrait'?ruler.value?.id:props.coin?.id
    if(id)emit('upload',id,slot,file)
}
function removeMedia(slot:Slot){
    const id=slot==='portrait'?ruler.value?.id:props.coin?.id
    if(id)emit('removeMedia',id,slot)
}
</script>
<template>
    <form class="stack" @submit.prevent="save">
        <div v-if="creating" class="message"><strong>Nová mince</strong> · Po uložení bude možné nahrát fotografie.</div>
        <div class="card-grid" :inert="busy">
            <div class="stack">
                <section class="panel">
                    <div class="panel-head"><h3>Nominál, vyobrazení mince a mincovna</h3></div>
                    <div class="panel-body stack">
                        <div class="grid three">
                            <FieldInput class="span2" v-model="draft.denomination" label="Nominál" required :max-length="250"/>
                            <FieldInput v-model="draft.fraction" label="Díl" placeholder="—" mono :max-length="250"/>
                        </div>
                        <MediaSlot title="Fotodokumentace mince (Averz & Reverz · 2:1)" :file-id="coin?.photoFileId" :revision="revision"
                            :disabled="creating||busy||dirty" :busy="mediaBusy" @upload="upload('photo',$event)" @remove="removeMedia('photo')" @invalid="emit('invalid',$event)"/>
                        <div class="grid section-divider">
                            <FieldInput v-model="draft.mintYear" label="Rok ražby" placeholder="b. l." mono :max-length="250"/>
                            <FieldInput v-model="draft.mint" label="Mincovna" :max-length="250"/>
                        </div>
                        <div class="mark-detail">
                            <div class="stack">
                                <FieldInput v-model="draft.mintMaster" label="Mincmistr" :max-length="250"/>
                                <FieldInput v-model="draft.mintMark" label="Mincovní značka (text)" :max-length="250"/>
                            </div>
                            <MediaSlot title="Značka" variant="mark" :file-id="coin?.mintMarkFileId" :revision="revision"
                                :disabled="creating||busy||dirty" :busy="mediaBusy" @upload="upload('mint-mark',$event)" @remove="removeMedia('mint-mark')" @invalid="emit('invalid',$event)"/>
                        </div>
                    </div>
                </section>
                <section class="panel">
                    <div class="panel-head"><h3>Katalog a metrologie</h3></div>
                    <div class="panel-body stack">
                        <FieldInput v-model="draft.catalogReference" label="Katalogová citace / varianta" placeholder="Hal. / Cach / Cast." :max-length="4000"/>
                        <div class="grid three">
                            <FieldInput v-model="draft.condition" label="Zachovalost (stav)" placeholder="1/1, XF" :max-length="250"/>
                            <FieldInput v-model="draft.metal" label="Kov" required list="metal-values" mono :max-length="80"/>
                            <FieldInput v-model="draft.prescribedFineness" label="Předepsaná jakost" placeholder="Ag (.889)" mono :max-length="250"/>
                        </div>
                        <datalist id="metal-values"><option v-for="metal in ['Ag','Au','Cu','AE','Billon','bronz','electrum','Ni','Zn']" :key="metal" :value="metal"/></datalist>
                        <FieldInput v-model="draft.defectDescription" type="textarea" label="Popis vady / patiny" :max-length="10000"/>
                        <div class="grid four section-divider">
                            <FieldInput v-model="draft.weight" type="number" step="any" :min="0" label="Skutečná hmotnost (g)" mono/>
                            <FieldInput v-model="draft.averageWeight" type="number" step="any" :min="0" label="Halačka (g)" mono/>
                            <FieldInput v-model="draft.diameter" type="number" step="any" :min="0" label="Skutečný průměr (mm)" mono/>
                            <FieldInput v-model="draft.averageDiameter" type="number" step="any" :min="0" label="Halačka (mm)" mono/>
                        </div>
                    </div>
                </section>
            </div>
            <div class="stack">
                <section class="panel">
                    <div class="panel-head"><h3>Panovník a portrét</h3><span v-if="coin" class="badge mono" :title="coin.id">{{coin.id.slice(0,8)}}</span></div>
                    <div class="panel-body stack">
                        <label class="field"><span>Období (lze vybrat více) <span class="required">*</span></span>
                            <select v-model="draft.periodIds" multiple required size="3">
                                <option v-for="p in periods" :key="p.id" :value="p.id">{{p.name}}</option>
                            </select>
                        </label>
                        <label class="field"><span>Panovníci / vydavatelé (lze vybrat více) <span class="required">*</span></span>
                            <select v-model="draft.rulerIds" multiple required size="4">
                                <option v-for="r in availableRulers" :key="r.id" :value="r.id">{{r.name}}</option>
                                <optgroup v-if="rulers.some(r=>!availableRulers.includes(r))" label="Ostatní panovníci">
                                    <option v-for="r in rulers.filter(r=>!availableRulers.includes(r))" :key="r.id" :value="r.id">{{r.name}}</option>
                                </optgroup>
                            </select>
                        </label>
                        <small>Více položek vyberete pomocí Ctrl nebo Shift.</small>
                        <label v-if="draft.rulerIds.length>1" class="field"><span>Zobrazený panovník</span><select v-model="selectedRulerId"><option v-for="r in rulers.filter(r=>draft.rulerIds.includes(r.id))" :key="r.id" :value="r.id">{{r.name}}</option></select></label>
                        <div v-if="ruler" class="ruler-detail section-divider">
                            <div class="stack">
                                <strong>{{ruler.name}}</strong>
                                <label class="field"><span>Životní data</span><input readonly :value="ruler.lifeSpan||'—'"></label>
                                <label class="field"><span>Období vlády</span><input readonly :value="ruler.reign||'—'"></label>
                                <label class="field"><span>Mincovní reforma / řád</span><textarea rows="2" readonly :value="ruler.monetaryReform||'—'"/></label>
                                <button type="button" class="text-button" :disabled="busy||mediaBusy" @click="emit('editRuler',ruler.id)">Upravit panovníka →</button>
                            </div>
                            <MediaSlot title="Portrét" variant="portrait" :file-id="ruler.portraitFileId" :revision="revision" :disabled="busy||dirty" :busy="mediaBusy"
                            @upload="upload('portrait',$event)" @remove="removeMedia('portrait')" @invalid="emit('invalid',$event)"/>
                        </div>
                    </div>
                </section>
                <section class="panel">
                    <div class="panel-head"><h3>Akvizice a poznámka</h3></div>
                    <div class="panel-body stack">
                        <div class="grid three">
                            <FieldInput class="span2" v-model="draft.purchasePrice" label="Nákupní cena (Kč) za záznam" type="number" step="any" :min="0" placeholder="Neuvedena" mono/>
                            <FieldInput v-model="draft.quantity" label="Kusů" type="number" step="1" :min="0" required mono/>
                        </div>
                        <FieldInput v-model="draft.purchaseSource" label="Zdroj nákupu / aukce" :max-length="1000"/>
                        <FieldInput v-model="draft.notes" label="Poznámka / provenience" type="textarea" :max-length="20000"/>
                        <small v-if="coin">Aktualizováno {{new Date(coin.updatedAt).toLocaleString('cs-CZ')}}</small>
                    </div>
                </section>
            </div>
        </div>
        <div class="save-strip row between">
            <small>{{creating?'Nový záznam':dirty?'Neuložené změny – pro práci s fotografiemi nejprve uložte kartu.':'Záznam uložený v databázi'}}</small>
            <div class="row end">
                <button v-if="!creating" type="button" class="danger" :disabled="busy||mediaBusy" @click="emit('remove')">Smazat minci</button>
                <button type="button" :disabled="busy||mediaBusy" @click="emit('cancel')">{{creating?'Zrušit':'Vrátit změny'}}</button>
                <button class="primary" type="submit" :disabled="busy||mediaBusy||(!creating&&!dirty)">{{busy?'Ukládám…':creating?'Vytvořit minci':'Uložit změny'}}</button>
            </div>
        </div>
    </form>
</template>
