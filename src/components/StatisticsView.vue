<script setup lang="ts">
import {ref,watch} from 'vue'
import type {GetSummaryStatisticsQuery,CollectionSummaryDTO,MetalStatisticsDTO,MintStatisticsDTO,RulerStatisticsDTO} from '../api/models'
import {allPages,getSummary,getMetalStatistics,getMintStatistics,getRulerStatistics} from '../api/numismaticsApi'
import {formatNumber,formatPrice,errorMessage} from '../composables/format'
const props=defineProps<{query:GetSummaryStatisticsQuery; revision:number}>()
const summary=ref<CollectionSummaryDTO>(), metal=ref<MetalStatisticsDTO[]>([]), mint=ref<MintStatisticsDTO[]>([]), ruler=ref<RulerStatisticsDTO[]>([])
const loading=ref(false),error=ref('')
let seq=0
async function load(){
    const token=++seq;loading.value=true;error.value=''
    try{
        const q=props.query
        const data=await Promise.all([getSummary(q),allPages((page,limit)=>getMetalStatistics({...q,page,limit})),allPages((page,limit)=>getMintStatistics({...q,page,limit})),allPages((page,limit)=>getRulerStatistics({...q,page,limit}))])
        if(token!==seq)return
        ;[summary.value,metal.value,mint.value,ruler.value]=data
    }catch(e){if(token===seq)error.value=errorMessage(e)}finally{if(token===seq)loading.value=false}
}
watch(()=>[JSON.stringify(props.query),props.revision],load,{immediate:true})
</script>
<template>
    <div class="stack">
        <div class="row between"><div><h2>Statistiky sbírky</h2><small>Výsledky odpovídají aktuálním filtrům v evidenci.</small></div><button :disabled="loading" @click="load">Obnovit</button></div>
        <div v-if="error" class="message error">{{error}}</div>
        <div v-if="loading" class="message">Načítám statistiky…</div>
        <div class="metrics">
            <div class="metric"><small>Záznamů</small><strong>{{formatNumber(summary?.recordCount)}}</strong></div>
            <div class="metric"><small>Celkem mincí</small><strong>{{formatNumber(summary?.coinCount)}}</strong></div>
            <div class="metric"><small>Oceněných záznamů</small><strong>{{formatNumber(summary?.pricedRecordCount)}}</strong></div>
            <div class="metric"><small>Nákupní cena</small><strong class="green-text">{{formatPrice(summary?.totalPurchasePrice)}}</strong></div>
            <div class="metric"><small>Panovníků / mincoven</small><strong>{{formatNumber(summary?.rulerCount)}} / {{formatNumber(summary?.mintCount)}}</strong></div>
            <div class="metric"><small>Fotografií mincí</small><strong>{{formatNumber(summary?.coinPhotoCount)}}</strong></div>
            <div class="metric"><small>Portrétů</small><strong>{{formatNumber(summary?.rulerPortraitCount)}}</strong></div>
            <div class="metric"><small>Značek mincmistrů</small><strong>{{formatNumber(summary?.mintMarkPhotoCount)}}</strong></div>
        </div>
        <section class="panel"><div class="panel-head"><h2>Podle kovu</h2></div><div class="table-wrap"><table><thead><tr><th>Kov</th><th>Záznamů</th><th>Mincí</th><th>Oceněných</th><th>Nákupní cena</th></tr></thead><tbody><tr v-for="x in metal" :key="x.metal"><td>{{x.metal||'Neuvedeno'}}</td><td>{{formatNumber(x.recordCount)}}</td><td>{{formatNumber(x.coinCount)}}</td><td>{{formatNumber(x.pricedRecordCount)}}</td><td class="num">{{formatPrice(x.totalPurchasePrice)}}</td></tr></tbody></table><div v-if="!metal.length&&!loading" class="empty muted">Žádná data</div></div></section>
        <section class="panel"><div class="panel-head"><h2>Podle mincovny</h2></div><div class="table-wrap"><table><thead><tr><th>Mincovna</th><th>Záznamů</th><th>Mincí</th><th>Podíl mincí</th><th>Oceněných</th><th>Nákupní cena</th></tr></thead><tbody><tr v-for="x in mint" :key="x.mint??''"><td>{{x.mint||'Neuvedeno'}}</td><td>{{formatNumber(x.recordCount)}}</td><td>{{formatNumber(x.coinCount)}}</td><td><div class="share-track"><div :style="{width:Math.max(0,Math.min(100,x.sharePercent))+'%'}"></div></div>{{formatNumber(x.sharePercent)}} %</td><td>{{formatNumber(x.pricedRecordCount)}}</td><td class="num">{{formatPrice(x.totalPurchasePrice)}}</td></tr></tbody></table><div v-if="!mint.length&&!loading" class="empty muted">Žádná data</div></div></section>
        <section class="panel"><div class="panel-head"><h2>Podle panovníka</h2><small>Mince může patřit více panovníkům.</small></div><div class="table-wrap"><table><thead><tr><th>Panovník</th><th>Záznamů</th><th>Mincí</th><th>Oceněných</th><th>Celková cena</th><th>Průměrná cena</th></tr></thead><tbody><tr v-for="x in ruler" :key="x.rulerId"><td>{{x.rulerName}}</td><td>{{formatNumber(x.recordCount)}}</td><td>{{formatNumber(x.coinCount)}}</td><td>{{formatNumber(x.pricedRecordCount)}}</td><td class="num">{{formatPrice(x.totalPurchasePrice)}}</td><td class="num">{{formatPrice(x.averagePurchasePrice)}}</td></tr></tbody></table><div v-if="!ruler.length&&!loading" class="empty muted">Žádná data</div></div></section>
    </div>
</template>
