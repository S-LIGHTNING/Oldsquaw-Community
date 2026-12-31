<script setup lang="ts">

import { useRoute } from "vue-router"
import { computed, ref, useTemplateRef, watchEffect } from "vue"
import axios from "axios"

import Comment from "../../components/Comment/index.vue"
import type { ForumPostInDetail } from "../../../interfaces/forum/post/forum-post-in-detail"
import { READ_API_BASE } from "../../../env"
import { withShowError } from "../../../utils/with-show-error"
import BoardLink from "../../components/Forum/Board/BoardLink.vue"
import PublicationMeta from "../../components/PublicationMeta.vue"
import { importDOMPurify } from "../../plugins/dompurify"

const route = useRoute()

const postID = computed(() => Number(route.params.id))
const post = ref<ForumPostInDetail>()
const commentsCount = ref<number | null>(null)
const HTMLContentElementRef = useTemplateRef("html-content")

watchEffect(withShowError(async () => {
    post.value = (await axios.get(READ_API_BASE + `/posts/${postID.value}`)).data.data
}))

watchEffect(withShowError(async () => {
    const HTMLContentElement = HTMLContentElementRef.value
    if (HTMLContentElement === null || post.value === undefined || post.value.content_type !== "html") {
        return
    }
    const DOMPurify = await importDOMPurify()
    HTMLContentElement.innerHTML = DOMPurify.sanitize(post.value.content)
}))

</script>

<template>
    <v-skeleton-loader
        class="post-area"
        v-if="!post"
        type="heading, text, divider, paragraph@4"
    />
    <v-sheet class="post-area" v-if="post">
        <BoardLink :board="post" />
        <h2>{{ post.title }}</h2>
        <PublicationMeta
            :user="post.user"
            :datetime="post.updated_at"
            :statistics="{ views: post.views, comments: commentsCount }"
        />
        <v-divider />
        <p v-if="post.content_type === `text`" v-for="line in post.content.split(`\n`)">{{ line }}</p>
        <div v-if="post.content_type === `html`" ref="html-content" class="html-content article" />
    </v-sheet>
    <Comment targetType="post" :targetID="postID" :author="post?.user_id" v-model:commentsCount="commentsCount" />
</template>

<style scoped>
.post-area {
    margin-top: 16px;
    padding: 16px;
}
h2 {
    margin-block: 4px;
}
.html-content {
    width: 100%;
}
</style>
