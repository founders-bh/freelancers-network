<!--
  Freelancers Network
  Copyright (C) 2026 Freelance Founders for Business Systems
  AGPL-3.0-only
-->
<script setup lang="ts">
import { reactive, ref } from "vue";
import { apiPost } from "#app/shared/api-client";

type LoginResponse = {
  csrfToken: string;
  mfaRequired: boolean;
  mfaCompleted: boolean;
};

const form = reactive({
  email: "",
  password: "",
  rememberMe: true,
});

const loading = ref(false);
const error = ref<string | null>(null);
const success = ref<string | null>(null);

const submit = async () => {
  loading.value = true;
  error.value = null;
  success.value = null;

  try {
    const response = await apiPost<LoginResponse>("/api/auth/login", form);

    if (!response.ok) {
      error.value = response.error.message;
      return;
    }

    localStorage.setItem("fn_csrf", response.data.csrfToken);
    success.value =
      response.data.mfaRequired && !response.data.mfaCompleted ? "MFA verification required." : "Login successful.";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <section class="min-h-[70vh] grid place-items-center px-4 py-12">
    <div class="card w-full max-w-md bg-base-100 border border-base-300 shadow-lg">
      <div class="card-body gap-4">
        <h1 class="text-2xl font-bold">Login</h1>
        <p class="text-sm opacity-70">Access your Freelancers Network dashboard.</p>

        <label class="form-control">
          <span class="label-text">Email</span>
          <input v-model="form.email" class="input input-bordered" type="email" autocomplete="email" required />
        </label>

        <label class="form-control">
          <span class="label-text">Password</span>
          <input
            v-model="form.password"
            class="input input-bordered"
            type="password"
            autocomplete="current-password"
            required
          />
        </label>

        <label class="label cursor-pointer justify-start gap-3">
          <input v-model="form.rememberMe" class="checkbox checkbox-primary" type="checkbox" />
          <span class="label-text">Remember me</span>
        </label>

        <button class="btn btn-primary" :class="{ 'btn-disabled': loading }" @click="submit">Login</button>

        <p v-if="error" class="alert alert-error text-sm">{{ error }}</p>
        <p v-if="success" class="alert alert-success text-sm">{{ success }}</p>

        <div class="text-sm">
          <a href="/signup" class="link link-primary">Create account</a>
        </div>
      </div>
    </div>
  </section>
</template>
