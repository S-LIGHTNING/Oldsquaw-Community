<script setup lang="ts">

import { useRoute } from "vue-router"
import { computed, watchEffect, ref, useTemplateRef } from "vue"
import axios from "axios"

import Comment from "../components/Comment/index.vue"
import type { PluginInDetail } from "../../interfaces/plugin/plugin-in-detail"
import * as URLS from "../../global/urls"
import { READ_API_BASE } from "../../env"
import { withShowError } from "../../utils/with-show-error"
import { URLWithParams } from "../../utils/url-with-params"
import PublicationMeta from "../components/PublicationMeta.vue"
import { importDOMPurify } from "../plugins/dompurify"

const route = useRoute()
const originalTitle = document.title

const pluginID = computed(() => Number(route.params.id))
const plugin = ref<PluginInDetail>()
const commentsCount = ref<number | null>(null)
const readmeLoading = ref<boolean>(true)
const readmeContentElementRef = useTemplateRef("readme-content")

watchEffect(withShowError(async () => {
    plugin.value = undefined
    document.title = `… - 插件 - ${originalTitle}`
    plugin.value = (await axios.get(READ_API_BASE + `/plugins/${pluginID.value}`)).data.data
    document.title = `${plugin.value!.name} - 插件 - ${originalTitle}`
}))

watchEffect(withShowError(async () => {
    const indexLink = plugin.value?.link
    if (indexLink === undefined) {
        return
    }
    const readmeContentElement = readmeContentElementRef.value
    if (readmeContentElement === null) {
        return
    }
    readmeLoading.value = true
    const readmeContentPromise = getReadmeContent(indexLink)
    const DOMPurifyPromise = importDOMPurify()
    const markedPromise = import("marked")
    const marked = await markedPromise
    const renderer = new marked.Renderer()
    const linkRenderer = renderer.link
    renderer.link = (tokens) => {
        const html = linkRenderer.call(renderer, tokens)
        return html.replace(/^<a /, `<a target="_blank" `)
    }
    const readmeHTML = await marked.parse(await readmeContentPromise, { renderer })
    const DOMPurify = await DOMPurifyPromise
    readmeContentElement.innerHTML = DOMPurify.sanitize(readmeHTML)
    readmeLoading.value = false
}))

async function getReadmeContent(indexLink: string): Promise<string> {
    const index: Record<string, string> = (await axios.get(indexLink)).data
    const readmeLink = index["README.md"]
    if (readmeLink === undefined) {
        return "该插件没有提供自述文件。"
    }
    return (await axios.get(readmeLink)).data
}

function install() {

    if (plugin.value === undefined) {
        return
    }

    const pluginLocation = JSON.stringify({
        shop: "@oldsquaw-coco-next/plugin-shop-oldsquaw-community",
        packageName: plugin.value.custom_id
    })

    const installURLRecord: Record<string, () => string> = Object.assign(Object.create(null), {
        "coco-next-plugin": () => URLWithParams(URLS.COCO_NEXT_EDITOR, { installPlugin: pluginLocation }),
        "coco-next-widget": () => URLWithParams(URLS.COCO_NEXT_EDITOR, { installWidget: pluginLocation })
    })

    const installURL = installURLRecord[plugin.value.type]
    if (installURL !== undefined) {
        open(installURL(), "_blank")
    } else {
        const downloadElement = document.createElement("a")
        downloadElement.href = plugin.value.link
        downloadElement.download = plugin.value.name
        downloadElement.target = "_blank"
        document.body.appendChild(downloadElement)
        downloadElement.click()
        downloadElement.remove()
    }
}

</script>

<template>
    <v-skeleton-loader class="plugin-info" v-if="!plugin" type="list-item-avatar-three-line, button" />
    <v-sheet class="plugin-info" v-if="plugin">
        <v-list-item>
            <template #prepend>
                <v-avatar v-if="plugin.icon_url" :image="plugin.icon_url" size="x-large" />
            </template>
            <v-list-item-title>{{ plugin.name }}</v-list-item-title>
            <v-list-item-subtitle>{{ plugin.description }}</v-list-item-subtitle>
            <v-list-item-subtitle>{{ plugin.custom_id }}</v-list-item-subtitle>
        </v-list-item>
        <PublicationMeta
            class="plugin-meta"
            :user="plugin.user"
            :datetime="plugin.created_at"
            :statistics="{ views: plugin.views, comments: commentsCount }"
        />
        <v-btn
            class="install-button"
            base-color="primary"
            variant="elevated"
            @click="install"
            prepend-icon="mdi-tray-arrow-down"
            text="安装"
        />
    </v-sheet>
    <div v-if="plugin?.type === `coco-next-plugin`">
        <v-toolbar title="自述" />
        <v-skeleton-loader v-if="readmeLoading" type="heading, paragraph@4" />
        <v-sheet v-show="!readmeLoading" class="readme-content-wrapper">
            <div ref="readme-content" class="readme-content article" />
        </v-sheet>
    </div>
    <Comment targetType="plugin" :targetID="pluginID" :author="plugin?.user_id" v-model:commentsCount="commentsCount" />
</template>

<style scoped>
.plugin-info {
    margin-top: 16px;
}
.plugin-meta, .install-button {
    margin-inline: 16px;
}
.install-button {
    margin-bottom: 16px;
}
.readme-content-wrapper {
    display: flex;
}
.readme-content {
    padding-inline: 16px;
}
</style>
