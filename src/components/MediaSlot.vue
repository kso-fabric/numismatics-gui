<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { mediaUrl, supportedMediaTypes } from '../api/numismaticsApi'
import ModalDialog from './ModalDialog.vue'

const props = defineProps<{ title: string; fileId?: string|null; revision?: number; variant?: 'portrait'|'mark'; disabled?: boolean; busy?: boolean }>()
const emit = defineEmits<{ upload: [file:File]; remove: []; invalid: [message:string] }>()
const input = ref<HTMLInputElement>()
const dragging = ref(false), lightbox=ref(false), failed=ref(false)
const url=computed(()=>props.fileId ? mediaUrl(props.fileId,props.revision) : '')
watch(url,()=>failed.value=false)
function upload(file?:File) {
    if(!file || props.disabled || props.busy) return
    if(!supportedMediaTypes.includes(file.type)) { emit('invalid','Podporované formáty: JPEG, PNG a WebP.');return }
    emit('upload',file)
}
function choose(){ if(!props.disabled&&!props.busy)input.value?.click() }
function picked(event:Event){const target=event.target as HTMLInputElement; upload(target.files?.[0]);target.value=''}
function drop(event:DragEvent){dragging.value=false;upload(event.dataTransfer?.files[0])}
function paste(event:ClipboardEvent){const file=[...(event.clipboardData?.files??[])].find(x=>x.type.startsWith('image/'));if(file){event.preventDefault();upload(file)}}
</script>
<template>
    <div class="stack" style="gap:7px">
        <div class="row between"><strong style="font-size:11px">{{title}}</strong><span v-if="!variant" class="badge" :class="{success:fileId}">{{ fileId ? 'Vlastní fotografie' : 'Bez fotografie' }}</span></div>
        <div class="photo-slot" :class="[variant,{drag:dragging}]" role="button" tabindex="0" :aria-label="title + ' – nahrát fotografii'" :aria-disabled="disabled||busy"
             @click="choose" @keydown.enter.prevent="choose" @keydown.space.prevent="choose" @dragover.prevent="dragging=true" @dragleave.prevent="dragging=false" @drop.prevent="drop" @paste="paste">
            <img v-if="url&&!failed" :src="url" :alt="title" @error="failed=true">
            <div v-else class="photo-empty">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 17 5-5 4 4 4-6 5 7"/></svg>
                <span>{{ busy?'Nahrávám…': failed?'Fotografii se nepodařilo načíst':disabled?'Nejprve uložte záznam':'Klikněte, přetáhněte nebo vložte fotografii' }}</span>
            </div>
        </div>
        <input ref="input" type="file" accept="image/jpeg,image/png,image/webp" hidden @change="picked">
        <div class="photo-controls" :class="{compact:variant}">
            <button type="button" class="primary" :disabled="disabled||busy" @click="choose">Nahrát</button>
            <button type="button" :disabled="!url||failed" @click="lightbox=true">Lupa</button>
            <button type="button" class="danger" :disabled="!fileId||disabled||busy" @click="emit('remove')">Smazat</button>
        </div>
        <ModalDialog v-if="lightbox" :title="title" lightbox @close="lightbox=false">
            <img :src="url" :alt="title">
        </ModalDialog>
    </div>
</template>
