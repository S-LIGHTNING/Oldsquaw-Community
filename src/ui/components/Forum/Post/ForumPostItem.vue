<script setup lang="ts">

import { computed, ref, watchEffect } from "vue"
import axios from "axios"

import type { ForumPostInList } from "../../../../interfaces/forum/post/forum-post-in-list.ts"
import Statistics from "../../Statistics.vue"
import { withShowError } from "../../../../utils/with-show-error.ts"
import { READ_API_BASE } from "../../../../env.ts"
import Tag from "../../Tag.vue"
import type { BasicForumPost } from "../../../../interfaces/forum/post/basic-forum-post.ts"
import BoardLink from "../Board/BoardLink.vue"
import DateTime from "../../DateTime.vue"

const props = defineProps<{
    post: BasicForumPost &  Partial<ForumPostInList>
    loadComments?: boolean
}>()

const comments = ref<number>()

watchEffect(withShowError(async () => {
    comments.value = undefined
    if (!props.loadComments) { return }
    comments.value = (await axios.get(READ_API_BASE + "/comments", { params: {
        target_type: "post",
        target_id: props.post.id,
        page: 1,
        page_size: 0
    } })).data.data.total
}))

const description = computed(() => {
    const { post } = props
    if (post.content_type === "html") {
        const contentDocument = new DOMParser().parseFromString(post.content, "text/html")
        return contentDocument.documentElement.textContent
    }
    return post.content
})

</script>

<template>
    <v-list-item :to="`/forum/post/${post.id}`">
        <BoardLink :board="post" />
        <v-list-item-title>
            <Tag v-if="post.is_featured" color="success">精华</Tag>
            <Tag v-if="post.board_type === `qa`">问答</Tag>
            <span>{{ post.title }}</span>
        </v-list-item-title>
        <v-list-item-subtitle>{{ description }}</v-list-item-subtitle>
        <div class="item-bottom">
            <router-link class="user-info" v-if="post.nickname" :to="`/user/${post.user_id}`">
                <v-avatar class="user-avatar" v-if="post.avatar_url" :image="post.avatar_url" size="x-small" />
                <span class="user-nickname">{{ post.nickname }}</span>
            </router-link>
            <v-spacer v-if="post.nickname" />
            <div class="post-info" :class="post.nickname && `has-nickname`">
                <v-spacer v-if="post.nickname" />
                <DateTime class="publish-datetime" :datetime="post.created_at" />
                <v-spacer v-if="!post.nickname" />
                <Statistics class="statistics" :views="post.views" :comments />
            </div>
        </div>
    </v-list-item>
</template>

<style scoped>
.item-bottom {
    margin-block: 8px 4px;
    display: flex;
    flex-wrap: wrap;
}
.user-info {
    margin-right: 8px;
    display: flex;
    color: inherit;
    text-decoration: none;
}
.user-avatar {
    margin-right: 8px;
}
.user-nickname {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
.post-info {
    display: flex;
    width: 100%;
}
.post-info.has-nickname {
    width: fit-content;
    margin-left: auto;
}
.publish-datetime, .statistics {
    flex-shrink: 0;
}
</style>
