<script setup lang="ts">
import {computed,ref,onMounted,onUnmounted,watch} from 'vue'
import type {CoinDTO,CoinListDTO,PeriodDTO,RulerDTO,ListCoinsQuery,CoinSort,CreateCoinRequest,UpdateCoinRequest,CollectionSummaryDTO} from '../api/models'
import {allPeriods,allRulers,listCoins,getCoin,createCoin,updateCoin,deleteCoin,getSummary,uploadMedia,deleteMedia,exportCsvUrl} from '../api/numismaticsApi'
import type {MediaSlot} from '../api/numismaticsApi'
import {formatNumber,formatPrice,errorMessage} from '../composables/format'
import CoinEditor from '../components/CoinEditor.vue'
import CoinTable from '../components/CoinTable.vue'
import CatalogView from '../components/CatalogView.vue'
import StatisticsView from '../components/StatisticsView.vue'
import BackupDialog from '../components/BackupDialog.vue'
type View='card'|'table'|'period'|'ruler'|'statistics'
const views:{id:View;name:string;icon:string;detail:string}[]=[
    {id:'card',name:'Evidenční karta mince',icon:'▤',detail:'Formulář a fotografie'},
    {id:'table',name:'Datový list: Mince',icon:'▦',detail:'Seznam a filtrování'},
    {id:'period',name:'Období',icon:'◷',detail:'Správa období'},
    {id:'ruler',name:'Panovníci',icon:'♔',detail:'Správa panovníků'},
    {id:'statistics',name:'Statistiky',icon:'▥',detail:'Přehled sbírky'}
]
const view=ref<View>('card'), periods=ref<PeriodDTO[]>([]),rulers=ref<RulerDTO[]>([])
const periodId=ref(''), filters=ref<ListCoinsQuery>({limit:25,page:0,sort:'CREATED_AT',order:'ASC'})
const data=ref<CoinListDTO|null>(null), selected=ref<CoinDTO|null>(null),creating=ref(false)
const dirty=ref(false),loading=ref(false),writing=ref(false),mediaBusy=ref(false),initializing=ref(true),catalogBusy=ref(false)
const busy=computed(()=>loading.value||writing.value||mediaBusy.value||initializing.value||catalogBusy.value)
const revision=ref(0),formVersion=ref(0),catalogKey=ref(0),catalogId=ref(''),backup=ref(false)
const summary=ref<CollectionSummaryDTO>(),message=ref(''),isError=ref(false)
let toastTimer:ReturnType<typeof setTimeout>|undefined, requestId=0,summaryId=0
const total=computed(()=>data.value?.total??0)
const localIndex=computed(()=>data.value?.items.findIndex(x=>x.id===selected.value?.id)??-1)
const recordIndex=computed(()=>localIndex.value<0?-1:(data.value?.page??0)*(data.value?.limit??25)+localIndex.value)
const jumpInput=ref('0')
watch(recordIndex,v=>jumpInput.value=String(v+1),{immediate:true})
const activePeriod=computed(()=>periods.value.find(x=>x.id===periodId.value))
const summaryQuery=computed(()=>{const {page,limit,sort,order,...q}=filters.value;return q})
const csvQuery=computed(()=>{const {page,limit,...q}=filters.value;return q})
const dark=ref(localStorage.getItem('numismatics-theme')==='dark')
watch(dark,value=>{document.documentElement.dataset.theme=value?'dark':'light';localStorage.setItem('numismatics-theme',value?'dark':'light')},{immediate:true})
function notice(msg:string,error=false){
    message.value=msg;isError.value=error;clearTimeout(toastTimer)
    if(!error)toastTimer=setTimeout(()=>message.value='',4000)
}
function invalid(msg:string){notice(msg,true)}
function failure(e:unknown){invalid(errorMessage(e))}
function leave(){
    if(busy.value)return false
    if(dirty.value&&!window.confirm('Zahodit neuložené změny?'))return false
    dirty.value=false;creating.value=false;formVersion.value++;return true
}
function show(next:View,id=''){
    if(next===view.value&&!id)return
    if(!leave())return
    view.value=next
    if(next==='period'||next==='ruler'){catalogId.value=id;catalogKey.value++}
}
async function loadRefs(){const [p,r]=await Promise.all([allPeriods(),allRulers()]);periods.value=p;rulers.value=r
    if(periodId.value&&!p.some(x=>x.id===periodId.value)){periodId.value='';filters.value={...filters.value,periodIds:undefined,page:0}}
}
async function refreshSummary(){
    const token=++summaryId
    try{const x=await getSummary(summaryQuery.value);if(token===summaryId)summary.value=x}catch{if(token===summaryId)summary.value=undefined}
}
async function loadCoins(preferred?:string,index?:number){
    const token=++requestId;loading.value=true
    try{
        let result=await listCoins(filters.value)
        if(token!==requestId)return
        if(result.totalPages>0&&(filters.value.page??0)>=result.totalPages){
            filters.value={...filters.value,page:result.totalPages-1};result=await listCoins(filters.value)
            if(token!==requestId)return
        }
        data.value=result
        selected.value=(preferred?result.items.find(x=>x.id===preferred):undefined)??result.items[index??0]??result.items[0]??null
        if(!creating.value)formVersion.value++
    }catch(e){if(token===requestId)failure(e)}finally{if(token===requestId)loading.value=false}
}
async function initialize(){
    initializing.value=true
    try{await loadRefs();await Promise.all([loadCoins(),refreshSummary()])}catch(e){failure(e)}finally{initializing.value=false}
}
function beforeUnload(event:BeforeUnloadEvent){if(dirty.value||writing.value||mediaBusy.value||catalogBusy.value){event.preventDefault();event.returnValue=''}}
onMounted(()=>{window.addEventListener('beforeunload',beforeUnload);void initialize()})
onUnmounted(()=>{window.removeEventListener('beforeunload',beforeUnload);clearTimeout(toastTimer)})
function choosePeriod(id:string){
    if(id===periodId.value)return
    if(view.value==='period'||view.value==='ruler'){if(catalogBusy.value)return;periodId.value=id;filters.value={...filters.value,periodIds:id?[id]:undefined,rulerIds:undefined,page:0};void loadCoins();void refreshSummary();return}
    if(!leave())return
    periodId.value=id;filters.value={...filters.value,periodIds:id?[id]:undefined,rulerIds:undefined,page:0}
    void loadCoins();void refreshSummary()
}
function applyFilters(q:ListCoinsQuery){
    if(!leave())return
    filters.value={...q,periodIds:periodId.value?[periodId.value]:undefined,page:0,limit:filters.value.limit}
    void loadCoins();void refreshSummary()
}
function setPage(page:number){if(!leave())return;filters.value={...filters.value,page};void loadCoins()}
function setLimit(limit:number){if(!leave())return;filters.value={...filters.value,limit,page:0};void loadCoins()}
function sort(sort:CoinSort){if(!leave())return;filters.value={...filters.value,sort,order:filters.value.sort===sort&&filters.value.order==='ASC'?'DESC':'ASC',page:0};void loadCoins()}
async function jump(index:number){
    if(index<0||index>=total.value||!leave())return
    const limit=data.value?.limit??filters.value.limit??25,page=Math.floor(index/limit)
    if(page===data.value?.page){selected.value=data.value.items[index%limit]??null;formVersion.value++}
    else{filters.value={...filters.value,page};await loadCoins(undefined,index%limit)}
}
function openCoin(id:string){if(!leave())return;selected.value=data.value?.items.find(x=>x.id===id)??null;view.value='card';formVersion.value++}
function startNew(){if(!leave())return;view.value='card';creating.value=true;selected.value=null;formVersion.value++}
function cancel(){if(busy.value)return;if(!leave())return;void loadCoins()}
async function save(body:CreateCoinRequest|UpdateCoinRequest){
    if(busy.value)return
    writing.value=true
    try{
        const wasCreating=creating.value
        const saved=wasCreating?await createCoin(body as CreateCoinRequest):await updateCoin(selected.value!.id,body)
        creating.value=false;dirty.value=false;selected.value=saved;formVersion.value++
        if(wasCreating){
            if(periodId.value&&!saved.periodIds.includes(periodId.value))periodId.value=saved.periodIds[0]??''
            filters.value={periodIds:periodId.value?[periodId.value]:undefined,sort:'UPDATED_AT',order:'DESC',page:0,limit:filters.value.limit}
        }
        await Promise.all([loadCoins(saved.id),refreshSummary()]);revision.value++;notice('Mince uložena.')
    }catch(e){failure(e)}finally{writing.value=false}
}
async function remove(){
    if(!selected.value||busy.value||!window.confirm('Opravdu smazat tuto minci včetně souborů?'))return
    writing.value=true
    try{await deleteCoin(selected.value.id);dirty.value=false;selected.value=null;await Promise.all([loadCoins(),refreshSummary()]);revision.value++;notice('Mince smazána.')}
    catch(e){failure(e)}finally{writing.value=false}
}
async function media(id:string,slot:MediaSlot,file?:File){
    if(busy.value)return
    if(!file&&!window.confirm('Opravdu smazat fotografii?'))return
    mediaBusy.value=true
    try{
        if(file)await uploadMedia(id,slot,file);else await deleteMedia(id,slot)
        revision.value++
        if(slot==='portrait')await loadRefs()
        else if(selected.value){const updated=await getCoin(selected.value.id);selected.value=updated;if(data.value){data.value={...data.value,items:data.value.items.map(x=>x.id===updated.id?updated:x)}}}
        await refreshSummary();notice(file?'Fotografie nahrána.':'Fotografie smazána.')
    }catch(e){failure(e)}finally{mediaBusy.value=false}
}
async function catalogChanged(){try{await loadRefs();revision.value++;await Promise.all([loadCoins(selected.value?.id),refreshSummary()])}catch(e){failure(e)}}
function openBackup(){if(busy.value)return;if(dirty.value){invalid('Nejprve uložte nebo vraťte změny.');return}backup.value=true}
function reload(){if(!leave())return;if(view.value==='period'||view.value==='ruler'){catalogId.value='';catalogKey.value++}void initialize()}
function quickRuler(e:Event){const id=(e.target as HTMLSelectElement).value;applyFilters({...filters.value,rulerIds:id?[id]:undefined})}
const quickRulers=computed(()=>rulers.value.filter(x=>!periodId.value||x.periodIds.includes(periodId.value)))
</script>
<template>
    <div class="app">
        <header class="header">
            <div class="header-inner">
                <div class="brand">
                    <div class="brand-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6.5"/><path d="M12 7v10M9 10l3-3 3 3M9 14h6"/></svg></div>
                    <div><div class="brand-label">Fabric · Numismatics</div><h1 class="brand-title">Numismatická sbírka</h1></div>
                </div>
                <div class="ribbon-tabs" aria-label="Zobrazení"><button v-for="v in views.slice(0,2)" :key="v.id" :class="{active:view===v.id}" :disabled="busy" @click="show(v.id)">{{v.id==='card'?'Evidenční karta':'Datový list'}}</button></div>
                <div class="header-actions">
                    <button class="primary" :disabled="busy" @click="startNew">＋ Nová mince</button>
                    <button class="purple" :disabled="busy" @click="show('statistics')">▥ Statistiky</button>
                    <button class="blue" :disabled="busy" @click="openBackup">↕ Záloha / import</button>
                    <a class="button green" :href="exportCsvUrl(csvQuery)">CSV</a>
                    <button :title="dark?'Světlý motiv':'Tmavý motiv'" :aria-label="dark?'Světlý motiv':'Tmavý motiv'" @click="dark=!dark">{{dark?'☀':'☾'}}</button>
                </div>
            </div>
        </header>
        <div class="layout">
            <aside class="sidebar">
                <div class="side-head row between"><h3>Historická období</h3><button class="icon-btn" title="Spravovat období" aria-label="Spravovat období" :disabled="busy" @click="show('period')">⚙</button></div>
                <div class="period-list">
                    <button class="period-row" :class="{active:!periodId}" :disabled="busy" @click="choosePeriod('')"><span class="period-icon">◈</span> Celá sbírka</button>
                    <button v-for="p in periods" :key="p.id" class="period-row" :class="{active:p.id===periodId}" :title="p.name" :disabled="busy" @click="choosePeriod(p.id)"><span class="period-icon">◷</span><span>{{p.name}}</span></button>
                    <small v-if="!periods.length&&!initializing">Zatím žádná období.</small>
                </div>
                <div class="side-nav">
                    <div class="nav-group">Evidence</div>
                    <button v-for="v in views.slice(0,2)" :key="v.id" class="nav-btn" :class="{active:view===v.id}" :disabled="busy" @click="show(v.id)"><span class="nav-icon">{{v.icon}}</span><span>{{v.name}}<br><small>{{v.detail}}</small></span></button>
                    <div class="nav-group">Správa sbírky</div>
                    <button v-for="v in views.slice(2)" :key="v.id" class="nav-btn" :class="{active:view===v.id}" :disabled="busy" @click="show(v.id)"><span class="nav-icon">{{v.icon}}</span><span>{{v.name}}<br><small>{{v.detail}}</small></span></button>
                    <button class="nav-btn" :disabled="busy" @click="openBackup"><span class="nav-icon">⇄</span><span>Záloha a obnova<br><small>Import / export ZIP</small></span></button>
                </div>
                <div class="panel balance">
                    <div class="panel-head"><h3>Přehled výběru</h3></div>
                    <div class="compact-body">
                        <div class="stat-line"><span>Záznamů</span><strong>{{formatNumber(summary?.recordCount)}}</strong></div>
                        <div class="stat-line"><span>Mincí celkem</span><strong>{{formatNumber(summary?.coinCount)}}</strong></div>
                        <div class="stat-line"><span>Fotografií</span><strong>{{formatNumber(summary?.coinPhotoCount)}}</strong></div>
                        <div class="stat-line"><span>Nákupní cena</span><strong class="green-text">{{formatPrice(summary?.totalPurchasePrice)}}</strong></div>
                    </div>
                </div>
                <button :disabled="busy" @click="reload">↻ Obnovit data</button>
            </aside>
            <main class="stack">
                <div class="row between"><div><h2>{{views.find(x=>x.id===view)?.name}}</h2><small>{{activePeriod?.name??'Celá sbírka'}} <span v-if="filters.search"> · {{filters.search}}</span></small></div><span v-if="busy" class="muted">Načítám…</span></div>
                <template v-if="view==='card'">
                    <div class="panel nav-record">
                        <div class="row">
                            <button class="icon-btn" title="První záznam" aria-label="První záznam" :disabled="busy||creating||recordIndex<=0" @click="jump(0)">«</button>
                            <button class="icon-btn" title="Předchozí záznam" aria-label="Předchozí záznam" :disabled="busy||creating||recordIndex<=0" @click="jump(recordIndex-1)">‹</button>
                            <form class="record-counter" @submit.prevent="jump(Number(jumpInput)-1)"><span>Záznam</span><input aria-label="Číslo záznamu" type="number" min="1" :max="total" v-model="jumpInput" :disabled="busy||creating||!total"> / {{formatNumber(total)}}</form>
                            <button class="icon-btn" title="Další záznam" aria-label="Další záznam" :disabled="busy||creating||recordIndex+1>=total" @click="jump(recordIndex+1)">›</button>
                            <button class="icon-btn" title="Poslední záznam" aria-label="Poslední záznam" :disabled="busy||creating||recordIndex+1>=total" @click="jump(total-1)">»</button>
                        </div>
                        <label class="row"><small>Panovník</small><select style="width:auto;max-width:230px" :value="filters.rulerIds?.[0]??''" :disabled="busy||creating" @change="quickRuler"><option value="">Všichni</option><option v-for="r in quickRulers" :key="r.id" :value="r.id">{{r.name}}</option></select></label>
                    </div>
                    <CoinEditor v-if="selected||creating" :coin="selected" :creating="creating" :periods="periods" :rulers="rulers" :period-id="periodId" :busy="busy" :media-busy="mediaBusy" :revision="revision" :form-version="formVersion" @save="save" @cancel="cancel" @remove="remove" @dirty="dirty=$event" @invalid="invalid" @upload="media" @remove-media="(id,slot)=>media(id,slot)" @edit-ruler="id=>show('ruler',id)"/>
                    <div v-else class="panel empty"><h2>{{loading||initializing?'Načítám sbírku…':'Žádná mince ve výběru'}}</h2><p v-if="!busy" class="muted">Vytvořte nový záznam nebo zvolte jiné období.</p><button v-if="!busy" class="primary" @click="startNew">+ Nová mince</button></div>
                </template>
                <CoinTable v-else-if="view==='table'" :data="data" :filters="filters" :rulers="rulers" :periods="periods" :busy="busy" :selected-id="selected?.id" :revision="revision" @apply="applyFilters" @page="setPage" @limit="setLimit" @select="openCoin" @sort="sort" @create="startNew"/>
                <CatalogView v-else-if="view==='period'||view==='ruler'" :key="catalogKey" :mode="view" :periods="periods" :rulers="rulers" :initial-id="catalogId" :revision="revision" @changed="catalogChanged" @notify="notice" @invalid="invalid" @dirty="dirty=$event" @busy="catalogBusy=$event"/>
                <StatisticsView v-else :query="summaryQuery" :revision="revision"/>
            </main>
        </div>
        <BackupDialog v-if="backup" @close="backup=false" @changed="catalogChanged"/>
        <div v-if="message" class="message toast row between" :class="isError?'error':'success'" role="status"><span>{{message}}</span><button aria-label="Zavřít oznámení" @click="message=''">×</button></div>
    </div>
</template>
