<!--
  Freelancers Network
  Copyright (C) 2026 Freelance Founders for Business Systems
  AGPL-3.0-only
-->
<script setup lang="ts">
import { reactive, ref } from "vue";
import { apiPost } from "#app/shared/api-client";
import { USER_TYPES } from "#app/shared/types";

type RegisterResponse = {
  id: string;
  email: string;
  userType: (typeof USER_TYPES)[number];
};

const form = reactive({
  fullName: "",
  email: "",
  phone: "",
  password: "",
  userType: "client" as (typeof USER_TYPES)[number],
  countryCode: "BH",
});

const loading = ref(false);
const error = ref<string | null>(null);
const success = ref<string | null>(null);

const submit = async () => {
  loading.value = true;
  error.value = null;
  success.value = null;

  try {
    const response = await apiPost<RegisterResponse>("/api/auth/register", form);

    if (!response.ok) {
      error.value = response.error.message;
      return;
    }

    success.value = `Account created for ${response.data.email}. Please verify your email.`;
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <section class="min-h-[70vh] grid place-items-center px-4 py-12">
    <div class="card w-full max-w-xl bg-base-100 border border-base-300 shadow-lg">
      <div class="card-body gap-4">
        <h1 class="text-2xl font-bold">Sign Up</h1>
        <p class="text-sm opacity-70">Phase 1 supports global clients and GCC-based creators/sellers.</p>

        <div class="grid gap-3 md:grid-cols-2">
          <label class="form-control">
            <span class="label-text">Full name</span>
            <input v-model="form.fullName" class="input input-bordered" type="text" required />
          </label>

          <label class="form-control">
            <span class="label-text">Email</span>
            <input v-model="form.email" class="input input-bordered" type="email" required />
          </label>

          <label class="form-control">
            <span class="label-text">Phone</span>
            <input v-model="form.phone" class="input input-bordered" type="tel" />
          </label>

          <label class="form-control">
            <span class="label-text">Password</span>
            <input v-model="form.password" class="input input-bordered" type="password" required />
          </label>

          <label class="form-control">
            <span class="label-text">Role</span>
            <select v-model="form.userType" class="select select-bordered">
              <option value="client">Client</option>
              <option value="creator">Creator</option>
              <option value="seller">Seller</option>
              <option value="moderator">Moderator</option>
            </select>
          </label>

          <label class="form-control">
            <span class="label-text">Country code</span>
            <input v-model="form.countryCode" class="input input-bordered" type="text" maxlength="2" />
          </label>
        </div>

        <button class="btn btn-primary" :class="{ 'btn-disabled': loading }" @click="submit">Create Account</button>

        <p v-if="error" class="alert alert-error text-sm">{{ error }}</p>
        <p v-if="success" class="alert alert-success text-sm">{{ success }}</p>
      </div>
    </div>
  </section>
</template>
