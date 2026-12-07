<!--
  Freelancers Network
  Copyright (C) 2026 Freelance Founders for Business Systems
  AGPL-3.0-only
-->
<script setup lang="ts">
import { onMounted, ref } from "vue";
import { apiGet } from "#app/shared/api-client";

type SessionResponse = {
  authenticated: boolean;
  user: {
    id: string;
    email: string;
    userType: string;
    status: string;
  } | null;
};

const loading = ref(true);
const error = ref<string | null>(null);
const session = ref<SessionResponse | null>(null);

onMounted(async () => {
  try {
    const response = await apiGet<SessionResponse>("/api/auth/session");
    if (!response.ok) {
      error.value = response.error.message;
      return;
    }

    session.value = response.data;
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section class="max-w-6xl mx-auto px-4 py-10 space-y-6">
    <h1 class="text-3xl font-bold">Dashboard</h1>

    <div v-if="loading" class="skeleton h-32 w-full"></div>
    <div v-else-if="error" class="alert alert-error">{{ error }}</div>

    <template v-else>
      <div class="card bg-base-100 border border-base-300 shadow-sm">
        <div class="card-body">
          <h2 class="card-title">Session</h2>
          <p v-if="session?.authenticated" class="text-sm opacity-75">
            Signed in as <strong>{{ session?.user?.email }}</strong> ({{ session?.user?.userType }})
          </p>
          <p v-else class="text-sm opacity-75">Not authenticated.</p>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-3">
        <a href="/projects" class="btn btn-outline">Projects</a>
        <a href="/applications" class="btn btn-outline">Applications</a>
        <a href="/messages" class="btn btn-outline">Messages</a>
        <a href="/transactions" class="btn btn-outline">Payments</a>
        <a href="/reviews" class="btn btn-outline">Reviews</a>
        <a href="/community" class="btn btn-outline">Telegram Community</a>
      </div>
    </template>
  </section>
</template>
