<script setup lang="ts">
import { reactive, watch, computed } from 'vue'
import type { CoinListDTO, ListCoinsQuery, RulerDTO, PeriodDTO, CoinSort } from '../api/models'
import { mediaUrl, exportCsvUrl } from '../api/numismaticsApi'
import { formatNumber, formatPrice } from '../composables/format'
const props=defineProps<{data:CoinListDTO|null; filters:ListCoinsQuery; rulers:RulerDTO[];periods:PeriodDTO[];busy:boolean;selectedId?:string; revision:number}>()
const emit=defineEmits<{ apply:[filters:ListCoinsQuery]; page:[page:number]; limit:[limit:number]; select:[id:string]; sort:[sort:CoinSort]; create:[] }>()
const draft=reactive<ListCoinsQuery>({})
watch(()=>props.filters,value=>{for(const k of Object.keys(draft))delete (draft as Record<string,unknown>)[k];Object.assign(draft,value)},{immediate:true,deep:true})
const page=computed(()=>props.data?.page??0), pages=computed(()=>props.data?.totalPages??0)
const rulerChoice=computed({get:()=>draft.rulerIds?.[0]??'',set:(v:string)=>draft.rulerIds=v?[v]:undefined})
const photoChoice=computed({get:()=>draft.hasPhoto===undefined?'':String(draft.hasPhoto),set:(v:string)=>draft.hasPhoto=v===''?undefined:v==='true'})
const priceChoice=computed({get:()=>draft.hasPrice===undefined?'':String(draft.hasPrice),set:(v:string)=>draft.hasPrice=v===''?undefined:v==='true'})
const mintMarkChoice=computed({get:()=>draft.hasMintMarkPhoto===undefined?'':String(draft.hasMintMarkPhoto),set:(v:string)=>draft.hasMintMarkPhoto=v===''?undefined:v==='true'})
const rulerName=(ids:string[])=>ids.map(id=>props.rulers.find(r=>r.id===id)?.name??id).join(', ')
const periodName=(ids:string[])=>ids.map(id=>props.periods.find(p=>p.id===id)?.shortName||props.periods.find(p=>p.id===id)?.name||id).join(', ')
const sortText=(v:CoinSort)=>props.filters.sort===v?(props.filters.order==='DESC'?' ↓':' ↑'):''
const columns:{label:string,sort:CoinSort}[]=[{label:'Panovník',sort:'RULER_NAME'},{label:'Nominál',sort:'DENOMINATION'},{label:'Rok',sort:'MINT_YEAR'},{label:'Mincovna',sort:'MINT'},{label:'Kov',sort:'METAL'},{label:'Katalog',sort:'CATALOG_REFERENCE'},{label:'Kusů',sort:'QUANTITY'},{label:'Cena',sort:'PURCHASE_PRICE'}]
const csvQuery=computed(()=>{const {page,limit,...filters}=props.filters;return filters})
function reset(){emit('apply',{periodIds:props.filters.periodIds,sort:'CREATED_AT',order:'ASC'})}
function pageSize(e:Event){emit('limit',Number((e.target as HTMLSelectElement).value))}
function numeric(key:'minPurchasePrice'|'maxPurchasePrice'|'minWeight'|'maxWeight'|'minQuantity'|'maxQuantity'|'minAverageWeight'|'maxAverageWeight'|'minDiameter'|'maxDiameter'|'minAverageDiameter'|'maxAverageDiameter',e:Event){const value=(e.target as HTMLInputElement).value;draft[key]=value===''?undefined:Number(value)}
</script>
<template>
    <div class="stack">
        <section class="panel">
            <div class="panel-head"><h2>Datový list tabulky: Mince</h2><div class="row"><button @click="reset" :disabled="busy">Zrušit filtry</button><a class="button green" :href="exportCsvUrl(csvQuery)">Export CSV</a><button type="button" class="primary" @click="emit('create')">+ Nová mince</button></div></div>
            <form class="panel-body stack" @submit.prevent="emit('apply',{...draft})">
                <div class="filter-grid">
                    <label class="field"><span>Fulltextové hledání</span><input v-model="draft.search" placeholder="Nominál, Hal., panovník…"></label>
                    <label class="field"><span>Panovník</span><select v-model="rulerChoice"><option value="">Všichni</option><option v-for="r in rulers" :key="r.id" :value="r.id">{{r.name}}</option></select></label>
                    <label class="field"><span>Mincovna</span><input v-model="draft.mint" placeholder="Všechny"></label>
                    <label class="field"><span>Kov</span><input v-model="draft.metal" placeholder="Všechny" list="table-metals"><datalist id="table-metals"><option v-for="m in ['Ag','Au','Cu','AE','Billon','bronz']" :key="m" :value="m"/></datalist></label>
                    <label class="field"><span>Fotografie</span><select v-model="photoChoice"><option value="">Všechny</option><option value="true">S fotografií</option><option value="false">Bez fotografie</option></select></label>
                </div>
                <details class="filter-advanced">
                    <summary>Další filtry</summary>
                    <div class="grid four" style="margin-top:10px">
                        <label v-for="f in ([['denomination','Nominál'],['fraction','Díl'],['mintYear','Rok ražby'],['mintMaster','Mincmistr'],['mintMark','Značka'],['catalogReference','Katalog'],['condition','Stav'],['prescribedFineness','Jakost'],['purchaseSource','Zdroj nákupu'],['notes','Poznámka'],['defectDescription','Popis vady'],['rulerName','Jméno panovníka']] as const)" :key="f[0]" class="field"><span>{{f[1]}}</span><input v-model="draft[f[0]]"></label>
                        <label class="field"><span>Ocenění</span><select v-model="priceChoice"><option value="">Vše</option><option value="true">S cenou</option><option value="false">Bez ceny</option></select></label>
                        <label class="field"><span>Foto značky</span><select v-model="mintMarkChoice"><option value="">Vše</option><option value="true">S fotem</option><option value="false">Bez fota</option></select></label>
                        <label v-for="f in ([['minPurchasePrice','Cena od'],['maxPurchasePrice','Cena do'],['minWeight','Hmotnost od'],['maxWeight','Hmotnost do'],['minQuantity','Kusů od'],['maxQuantity','Kusů do'],['minAverageWeight','Halačka (g) od'],['maxAverageWeight','Halačka (g) do'],['minDiameter','Průměr (mm) od'],['maxDiameter','Průměr (mm) do'],['minAverageDiameter','Halačka (mm) od'],['maxAverageDiameter','Halačka (mm) do']] as const)" :key="f[0]" class="field"><span>{{f[1]}}</span><input type="number" min="0" step="any" :value="draft[f[0]]" @input="numeric(f[0],$event)"></label>
                    </div>
                </details>
                <div class="row end"><button type="submit" class="primary" :disabled="busy">Použít filtry</button></div>
            </form>
        </section>
        <section class="panel">
            <div class="panel-head"><strong>{{formatNumber(data?.total)}} záznamů</strong><small v-if="busy">Načítám…</small><small v-else>Kliknutím otevřete evidenční kartu</small></div>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Foto</th><th v-for="col in columns" :key="col.sort"><button type="button" :disabled="busy" @click="emit('sort',col.sort)">{{col.label}}{{sortText(col.sort)}}</button></th><th>Období</th><th></th></tr></thead>
                    <tbody>
                        <tr v-for="coin in data?.items??[]" :key="coin.id" :class="{selected:coin.id===selectedId}">
                            <td><img v-if="coin.photoFileId" loading="lazy" class="thumb" :src="mediaUrl(coin.photoFileId,revision)" :alt="coin.denomination"><span v-else class="placeholder-thumb">—</span></td>
                            <td class="table-long" :title="rulerName(coin.rulerIds)">{{rulerName(coin.rulerIds)}}</td>
                            <td><button class="text-button" type="button" @click="emit('select',coin.id)">{{coin.denomination}}</button><small v-if="coin.fraction"> · {{coin.fraction}}</small></td>
                            <td>{{coin.mintYear||'—'}}</td><td>{{coin.mint||'—'}}</td><td><span class="badge">{{coin.metal}}</span></td>
                            <td class="table-long" :title="coin.catalogReference||''">{{coin.catalogReference||'—'}}</td>
                            <td class="num">{{formatNumber(coin.quantity)}}</td><td class="num green-text">{{formatPrice(coin.purchasePrice)}}</td>
                            <td class="table-long" :title="periodName(coin.periodIds)">{{periodName(coin.periodIds)}}</td>
                            <td><button type="button" @click="emit('select',coin.id)">Otevřít →</button></td>
                        </tr>
                    </tbody>
                </table>
                <div v-if="!busy&&!data?.items.length" class="empty"><strong>Žádné mince</strong><small>Změňte filtry nebo přidejte nový záznam.</small></div>
            </div>
            <div class="pagination">
                <label class="row">Na stránku <select :value="data?.limit??25" :disabled="busy" @change="pageSize"><option v-for="n in [10,25,50,100]" :key="n" :value="n">{{n}}</option></select></label>
                <div class="row">
                    <button class="icon-btn" :disabled="busy||page===0" @click="emit('page',0)" aria-label="První stránka">«</button>
                    <button class="icon-btn" :disabled="busy||page===0" @click="emit('page',page-1)" aria-label="Předchozí stránka">‹</button>
                    <span class="mono">{{pages?page+1:0}} / {{pages}}</span>
                    <button class="icon-btn" :disabled="busy||page+1>=pages" @click="emit('page',page+1)" aria-label="Další stránka">›</button>
                    <button class="icon-btn" :disabled="busy||page+1>=pages" @click="emit('page',pages-1)" aria-label="Poslední stránka">»</button>
                </div>
            </div>
        </section>
    </div>
</template>
