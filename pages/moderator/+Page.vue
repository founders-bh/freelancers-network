<!--
  Freelancers Network
  Copyright (C) 2026 Freelance Founders for Business Systems
  AGPL-3.0-only
-->
<script setup lang="ts">
import { onMounted, ref } from "vue";
import { apiGet } from "#app/shared/api-client";

const applications = ref<Array<Record<string, unknown>>>([]);
const disputes = ref<Array<Record<string, unknown>>>([]);
const error = ref<string | null>(null);

onMounted(async () => {
  const [appsResponse, disputesResponse] = await Promise.all([
    apiGet<Array<Record<string, unknown>>>("/api/applications/pending"),
    apiGet<Array<Record<string, unknown>>>("/api/disputes/moderator/queue"),
  ]);

  if (!appsResponse.ok) {
    error.value = appsResponse.error.message;
  } else {
    applications.value = appsResponse.data;
  }

  if (!disputesResponse.ok) {
    error.value = disputesResponse.error.message;
  } else {
    disputes.value = disputesResponse.data;
  }
});
</script>

<template>
  <section class="max-w-6xl mx-auto px-4 py-10 space-y-8">
    <h1 class="text-3xl font-bold">Moderator Console</h1>

    <p v-if="error" class="alert alert-error text-sm">{{ error }}</p>

    <div class="grid gap-6 md:grid-cols-2">
      <div class="card bg-base-100 border border-base-300">
        <div class="card-body">
          <h2 class="card-title">Pending Applications</h2>
          <ul class="space-y-2 text-sm">
            <li v-for="application in applications" :key="String(application.id)">
              {{ application.id }} · {{ application.userType }} · {{ application.status }}
            </li>
          </ul>
        </div>
      </div>

      <div class="card bg-base-100 border border-base-300">
        <div class="card-body">
          <h2 class="card-title">Dispute Queue</h2>
          <ul class="space-y-2 text-sm">
            <li v-for="dispute in disputes" :key="String(dispute.id)">{{ dispute.id }} · {{ dispute.status }}</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
