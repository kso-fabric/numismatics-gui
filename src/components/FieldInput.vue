<script setup lang="ts">
defineProps<{ label:string; modelValue:string; type?:'text'|'number'|'textarea'; step?:string; min?:number; maxLength?:number; required?:boolean; placeholder?:string; list?:string; mono?:boolean }>()
const emit=defineEmits<{ 'update:modelValue':[value:string] }>()
function input(e:Event){ emit('update:modelValue',(e.target as HTMLInputElement).value) }
</script>
<template>
    <label class="field">
        <span>{{label}} <span v-if="required" class="required">*</span></span>
        <textarea v-if="type==='textarea'" :value="modelValue" :placeholder="placeholder" :maxlength="maxLength" :required="required" rows="2" @input="input" />
        <input v-else :type="type||'text'" :value="modelValue" :step="step" :min="min" :maxlength="maxLength" :required="required" :placeholder="placeholder" :list="list" :class="{mono}" @input="input">
    </label>
</template>
