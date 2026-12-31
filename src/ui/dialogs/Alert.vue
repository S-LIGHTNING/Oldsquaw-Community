<script lang="ts">

const queue: { props: VAlert["$props"], resolve(): void }[] = reactive([])
export function alert(data: VAlert["$props"] | string): Promise<void> {
    return new Promise((resolve) => {
        queue.push({ props: typeof data === "string" ? { text: data } : data, resolve })
    })
}
alert.success = function success(data: VAlert["$props"] | string): Promise<void> {
    return alert({
        type: "success",
        title: "成功",
        ...(typeof data === "string" ? { text: data } : data)
    })
}
alert.error = function error(data: VAlert["$props"] | string): Promise<void> {
    return alert({
        type: "error",
        title: "错误",
        ...(typeof data === "string" ? { text: data } : data)
    })
}

</script>

<script setup lang="ts">

import { reactive, ref, watchEffect } from "vue"
import { VAlert } from "vuetify/components"

const show = ref(false)
const props = ref<VAlert["$props"]>()
const closeResolve = ref<() => void>()

watchEffect(() => {
    const alert = (queue[0], queue.shift())
    if (show.value || alert === undefined) {
        return
    }
    props.value = alert.props
    closeResolve.value = alert.resolve
    if (props.value !== undefined) {
        show.value = true
    }
})

</script>

<template>
    <v-dialog v-model="show" :width="348">
        <v-sheet>
            <v-alert v-model="show" closable ...="props" @click:close="closeResolve"></v-alert>
        </v-sheet>
    </v-dialog>
</template>
