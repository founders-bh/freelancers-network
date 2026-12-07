<!--
  Freelancers Network
  Copyright (C) 2026 Freelance Founders for Business Systems
  AGPL-3.0-only
-->
<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { apiGet, apiPost } from "#app/shared/api-client";

const csrfToken = localStorage.getItem("fn_csrf");
const transactions = ref<Array<Record<string, unknown>>>([]);
const error = ref<string | null>(null);

const form = reactive({
  projectId: "",
  amount: 100,
  currency: "USD",
});

const load = async () => {
  const session = await apiGet<{ user: { id: string } | null }>("/api/auth/session");
  if (!session.ok || !session.data.user) {
    return;
  }

  const response = await apiGet<Array<Record<string, unknown>>>(`/api/transactions/user/${session.data.user.id}`);
  if (!response.ok) {
    error.value = response.error.message;
    return;
  }

  transactions.value = response.data;
};

const requestPayment = async () => {
  const response = await apiPost<{ transactionId: string }>("/api/transactions/request-payment", form, csrfToken);

  if (!response.ok) {
    error.value = response.error.message;
    return;
  }

  await load();
};

onMounted(load);
</script>

<template>
  <section class="max-w-6xl mx-auto px-4 py-10 space-y-6">
    <h1 class="text-3xl font-bold">Payments & Transactions</h1>

    <div class="card bg-base-100 border border-base-300">
      <div class="card-body grid gap-3 md:grid-cols-3">
        <input v-model="form.projectId" class="input input-bordered" placeholder="Project ID" />
        <input v-model.number="form.amount" class="input input-bordered" type="number" min="1" />
        <input v-model="form.currency" class="input input-bordered" maxlength="3" />
      </div>
    </div>

    <button class="btn btn-primary" @click="requestPayment">Request Payment</button>

    <p v-if="error" class="alert alert-error text-sm">{{ error }}</p>

    <div class="grid gap-3">
      <article
        v-for="transaction in transactions"
        :key="String(transaction.id)"
        class="card bg-base-100 border border-base-300"
      >
        <div class="card-body py-4">
          <p class="font-medium">{{ transaction.id }}</p>
          <p class="text-xs opacity-70">
            {{ transaction.status }} · {{ transaction.amount }} {{ transaction.currency }}
          </p>
        </div>
      </article>
    </div>
  </section>
</template>
