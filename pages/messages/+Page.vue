<!--
  Freelancers Network
  Copyright (C) 2026 Freelance Founders for Business Systems
  AGPL-3.0-only
-->
<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { apiGet, apiPost } from "#app/shared/api-client";

const csrfToken = localStorage.getItem("fn_csrf");
const conversations = ref<Array<Record<string, unknown>>>([]);
const error = ref<string | null>(null);

const form = reactive({
  conversationId: "demo-conversation",
  receiverId: "",
  content: "",
});

const loadConversations = async () => {
  const response = await apiGet<Array<Record<string, unknown>>>("/api/messages/conversations");
  if (!response.ok) {
    error.value = response.error.message;
    return;
  }

  conversations.value = response.data;
};

const sendMessage = async () => {
  const response = await apiPost<{ messageId: string }>("/api/messages", form, csrfToken);

  if (!response.ok) {
    error.value = response.error.message;
    return;
  }

  form.content = "";
  await loadConversations();
};

onMounted(loadConversations);
</script>

<template>
  <section class="max-w-5xl mx-auto px-4 py-10 space-y-6">
    <h1 class="text-3xl font-bold">Messages</h1>

    <div class="alert alert-info text-sm">
      Real-time WebSocket endpoint: <code>/api/messages/ws/:conversationId</code>
    </div>

    <div class="card bg-base-100 border border-base-300">
      <div class="card-body grid gap-3">
        <input v-model="form.conversationId" class="input input-bordered" placeholder="Conversation ID" />
        <input v-model="form.receiverId" class="input input-bordered" placeholder="Receiver user ID" />
        <textarea v-model="form.content" class="textarea textarea-bordered" placeholder="Write a message"></textarea>
        <button class="btn btn-primary" @click="sendMessage">Send</button>
      </div>
    </div>

    <p v-if="error" class="alert alert-error text-sm">{{ error }}</p>

    <div class="space-y-2">
      <div
        v-for="conversation in conversations"
        :key="String(conversation.conversationId)"
        class="card bg-base-100 border border-base-300"
      >
        <div class="card-body py-4">
          <p class="font-medium">{{ conversation.conversationId }}</p>
          <p class="text-xs opacity-70">Unread: {{ conversation.unreadCount }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
