<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
const props = defineProps<{ title: string; busy?: boolean; wide?: boolean; lightbox?: boolean }>()
const emit = defineEmits<{ close: [] }>()
const modal = ref<HTMLElement>()
let previous: HTMLElement | null = null
function keyboard(event: KeyboardEvent) {
    if (event.key === 'Escape' && !props.busy) { event.stopPropagation(); emit('close') }
    if (event.key !== 'Tab' || !modal.value) return
    const focusable = [...modal.value.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]')].filter(e => e.offsetWidth || e.offsetHeight)
    const first = focusable[0], last = focusable.at(-1)
    if (event.shiftKey && document.activeElement===first && last) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement===last && first) { event.preventDefault(); first.focus() }
}
onMounted(async()=>{ previous=document.activeElement as HTMLElement; await nextTick(); modal.value?.focus(); modal.value?.addEventListener('keydown',keyboard) })
onBeforeUnmount(()=>{ modal.value?.removeEventListener('keydown',keyboard); previous?.focus() })
</script>
<template>
    <Teleport to="body">
        <div class="modal-layer" @click.self="!busy && emit('close')">
            <section ref="modal" class="modal" :class="{lightbox, wide}" tabindex="-1" role="dialog" aria-modal="true" :aria-label="title">
                <header class="modal-head"><h2>{{title}}</h2><button class="icon-btn" type="button" aria-label="Zavřít" :disabled="busy" @click="emit('close')">×</button></header>
                <slot />
            </section>
        </div>
    </Teleport>
</template>
