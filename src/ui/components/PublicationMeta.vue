<script setup lang="ts">

import type { DateTime as TDateTime } from "../../interfaces/date-time"
import type { User } from "../../interfaces/user/user"
import DateTime from "./DateTime.vue"
import Statistics, { type StatisticsProps } from "./Statistics.vue"

defineProps<{
    user: User
    datetime: TDateTime
    statistics?: StatisticsProps
}>()

</script>

<template>
    <div class="meta">
        <router-link class="user-info" :to="`/user/${user.id}`">
            <v-avatar class="user-avatar" :image="user.avatar_url" size="x-small" />
            <span>{{ user.nickname }}</span>
        </router-link>
        <v-spacer />
        <DateTime :datetime />
        <Statistics ...="statistics" />
    </div>
</template>

<style scoped>
.meta {
    display: flex;
    margin-bottom: 8px;
    align-items: center;
}
.meta>* {
    margin-right: 8px;
}
.meta>*:last-child {
    margin-right: 0;
}
.user-info {
    color: inherit;
    text-decoration: inherit;
    display: flex;
}
.user-avatar {
    margin-right: 8px;
}
</style>
