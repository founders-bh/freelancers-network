<!--
  Freelancers Network
  Copyright (C) 2026 Freelance Founders for Business Systems
  AGPL-3.0-only
-->
<script setup lang="ts">
import { reactive, ref } from "vue";
import { apiPost } from "#app/shared/api-client";

const csrfToken = localStorage.getItem("fn_csrf");
const form = reactive({
  userType: "creator",
  countryCode: "BH",
  skillsCsv: "",
  salesBackground: "",
  portfolioUrlsCsv: "",
});

const error = ref<string | null>(null);
const success = ref<string | null>(null);

const submit = async () => {
  error.value = null;
  success.value = null;

  const payload = {
    userType: form.userType,
    countryCode: form.countryCode,
    skills: form.skillsCsv
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    portfolioUrls: form.portfolioUrlsCsv
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    salesBackground: form.salesBackground || undefined,
  };

  const response = await apiPost<{ applicationId: string }>("/api/applications", payload, csrfToken);

  if (!response.ok) {
    error.value = response.error.message;
    return;
  }

  success.value = `Application submitted: ${response.data.applicationId}`;
};
</script>

<template>
  <section class="max-w-4xl mx-auto px-4 py-10 space-y-5">
    <h1 class="text-3xl font-bold">Creator/Seller Application</h1>
    <p class="text-sm opacity-70">Submit your Phase 1 GCC application for moderator review.</p>

    <div class="card bg-base-100 border border-base-300 shadow-sm">
      <div class="card-body grid gap-4 md:grid-cols-2">
        <label class="form-control">
          <span class="label-text">Application type</span>
          <select v-model="form.userType" class="select select-bordered">
            <option value="creator">Creator</option>
            <option value="seller">Seller</option>
          </select>
        </label>

        <label class="form-control">
          <span class="label-text">Country code (GCC)</span>
          <input v-model="form.countryCode" class="input input-bordered" maxlength="2" />
        </label>

        <label class="form-control md:col-span-2">
          <span class="label-text">Skills (comma separated)</span>
          <input v-model="form.skillsCsv" class="input input-bordered" />
        </label>

        <label class="form-control md:col-span-2">
          <span class="label-text">Portfolio URLs (comma separated)</span>
          <textarea v-model="form.portfolioUrlsCsv" class="textarea textarea-bordered"></textarea>
        </label>

        <label class="form-control md:col-span-2">
          <span class="label-text">Sales background (for seller applications)</span>
          <textarea v-model="form.salesBackground" class="textarea textarea-bordered"></textarea>
        </label>
      </div>
    </div>

    <button class="btn btn-primary" @click="submit">Submit Application</button>

    <p v-if="error" class="alert alert-error text-sm">{{ error }}</p>
    <p v-if="success" class="alert alert-success text-sm">{{ success }}</p>
  </section>
</template>
