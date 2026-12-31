<script setup lang="ts">

import type { PluginInList } from "../../../interfaces/plugin/plugin-in-list"
import type { BasicPlugin } from "../../../interfaces/plugin/basic-plugin"
import Statistics from "../Statistics.vue"

const { plugin } = defineProps<{
    plugin: BasicPlugin & Partial<PluginInList>
}>()

</script>

<template>
    <v-card :width="256" :hover-elevation="3" :to="`/plugin/${plugin.id}`">
        <v-list>
            <v-list-item class="basic-info">
                <template #prepend>
                    <v-icon v-if="!plugin.icon_url" icon="mdi-puzzle-outline" size="x-large" />
                    <v-avatar v-if="plugin.icon_url" :image="plugin.icon_url" />
                </template>
                <v-list-item-title>{{ plugin.name }}</v-list-item-title>
                <router-link class="nickname" :to="`/user/${plugin.user_id}`">
                    <v-list-item-subtitle v-if="plugin.nickname">{{ plugin.nickname }}</v-list-item-subtitle>
                </router-link>
            </v-list-item>
        </v-list>
        <v-card-text class="description" v-if="plugin.description">{{ plugin.description }}</v-card-text>
        <v-card-text class="description no-description" v-if="!plugin.description">简介被作者吃掉了喵~</v-card-text>
        <div class="spacer" />
        <v-card-actions class="actions">
            <v-spacer />
            <statistics :views="plugin.views" />
        </v-card-actions>
    </v-card>
</template>

<style scoped>
.basic-info {
    --v-list-prepend-gap: 16px;
}
.description {
    height: 4em;
    padding-block: 0;
}
.no-description {
    color: gray;
}
.actions {
    height: 32px;
}
.nickname {
    color: inherit;
    text-decoration: inherit;
}
</style>
