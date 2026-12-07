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
  projectId: "",
  revieweeId: "",
  rating: 5,
  communicationRating: 5,
  qualityRating: 5,
  timelinessRating: 5,
  professionalismRating: 5,
  comment: "",
});

const error = ref<string | null>(null);
const success = ref<string | null>(null);

const submit = async () => {
  const response = await apiPost<{ submitted: boolean }>("/api/reviews", form, csrfToken);

  if (!response.ok) {
    error.value = response.error.message;
    success.value = null;
    return;
  }

  error.value = null;
  success.value = "Review submitted.";
};
</script>

<template>
  <section class="max-w-3xl mx-auto px-4 py-10 space-y-6">
    <h1 class="text-3xl font-bold">Submit Review</h1>

    <div class="card bg-base-100 border border-base-300">
      <div class="card-body grid gap-3">
        <input v-model="form.projectId" class="input input-bordered" placeholder="Project ID" />
        <input v-model="form.revieweeId" class="input input-bordered" placeholder="Reviewee user ID" />
        <div class="grid grid-cols-2 gap-3 md:grid-cols-5">
          <input v-model.number="form.rating" class="input input-bordered" type="number" min="1" max="5" />
          <input v-model.number="form.communicationRating" class="input input-bordered" type="number" min="1" max="5" />
          <input v-model.number="form.qualityRating" class="input input-bordered" type="number" min="1" max="5" />
          <input v-model.number="form.timelinessRating" class="input input-bordered" type="number" min="1" max="5" />
          <input
            v-model.number="form.professionalismRating"
            class="input input-bordered"
            type="number"
            min="1"
            max="5"
          />
        </div>
        <textarea v-model="form.comment" class="textarea textarea-bordered" placeholder="Comment"></textarea>
      </div>
    </div>

    <button class="btn btn-primary" @click="submit">Submit Review</button>

    <p v-if="error" class="alert alert-error text-sm">{{ error }}</p>
    <p v-if="success" class="alert alert-success text-sm">{{ success }}</p>
  </section>
</template>
