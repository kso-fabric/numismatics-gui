<script setup lang="ts">
import {ref} from 'vue'
import type {ImportReportDTO} from '../api/models'
import {exportZipUrl,importZip} from '../api/numismaticsApi'
import {errorMessage,formatNumber} from '../composables/format'
import ModalDialog from './ModalDialog.vue'
const emit=defineEmits<{close:[];changed:[]}>()
const file=ref<File>(),busy=ref(false),report=ref<ImportReportDTO>(),error=ref('')
function select(e:Event){file.value=(e.target as HTMLInputElement).files?.[0];report.value=undefined;error.value=''}
async function run(dryRun:boolean){
    if(!file.value||busy.value)return
    if(!dryRun&&(!report.value?.dryRun||!window.confirm('Opravdu importovat celou sbírku?')))return
    busy.value=true;error.value=''
    try {report.value=await importZip(file.value,dryRun);if(!dryRun)emit('changed')}
    catch(e){error.value=errorMessage(e);report.value=undefined}finally{busy.value=false}
}
</script>
<template>
    <ModalDialog title="Záloha a obnova sbírky" :busy="busy" @close="emit('close')">
        <div class="modal-body stack">
            <h3>Export kompletní sbírky</h3>
            <p>ZIP obsahuje JSON záznamy, manifest a soubory ze Storage.</p>
            <div><a class="button green" :href="exportZipUrl()">Stáhnout zálohu ZIP</a></div>
            <h3 class="section-divider">Import ze zálohy</h3>
            <p>Vyberte soubor ZIP. Nejprve proveďte kontrolu nanečisto; ta nezapíše žádné záznamy. Import je určen pro prázdnou cílovou sbírku.</p>
            <input type="file" accept=".zip,application/zip" :disabled="busy" @change="select">
            <div v-if="error" class="message error">{{error}}</div>
            <div v-if="busy" class="message">Probíhá zpracování ZIP. Vyčkejte…</div>
            <div v-if="report" class="message success stack">
                <strong>{{report.dryRun?'Kontrola zálohy dokončena':'Import dokončen'}}</strong>
                <div class="grid three"><span>Období: {{formatNumber(report.periodCount)}}</span><span>Panovníků: {{formatNumber(report.rulerCount)}}</span><span>Záznamů: {{formatNumber(report.recordCount)}}</span><span>Mincí: {{formatNumber(report.coinCount)}}</span><span>Souborů: {{formatNumber(report.imageCount)}}</span></div>
                <ul v-if="report.warnings?.length"><li v-for="(w,i) in report.warnings" :key="i">{{w}}</li></ul>
            </div>
            <div class="row end"><button :disabled="busy||!file" @click="run(true)">Ověřit zálohu</button><button class="primary" :disabled="busy||!file||!report?.dryRun" @click="run(false)">Importovat</button></div>
        </div>
    </ModalDialog>
</template>
