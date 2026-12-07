<!--
  Freelancers Network
  Copyright (C) 2026 Freelance Founders for Business Systems
  AGPL-3.0-only
-->
<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { apiGet, apiPost } from "#app/shared/api-client";

const csrfToken = localStorage.getItem("fn_csrf");
const projects = ref<Array<Record<string, unknown>>>([]);
const error = ref<string | null>(null);

const form = reactive({
  title: "",
  description: "",
  category: "application",
  budgetType: "fixed",
  budgetMin: 100,
  budgetMax: 500,
});

const loadProjects = async () => {
  const response = await apiGet<Array<Record<string, unknown>>>("/api/projects");
  if (!response.ok) {
    error.value = response.error.message;
    return;
  }

  projects.value = response.data;
};

const createProject = async () => {
  const response = await apiPost<Record<string, unknown>>("/api/projects", form, csrfToken);

  if (!response.ok) {
    error.value = response.error.message;
    return;
  }

  await loadProjects();
};

onMounted(loadProjects);
</script>

<template>
  <section class="max-w-6xl mx-auto px-4 py-10 space-y-6">
    <h1 class="text-3xl font-bold">Projects</h1>

    <div class="card bg-base-100 border border-base-300">
      <div class="card-body grid gap-3 md:grid-cols-2">
        <input v-model="form.title" class="input input-bordered" placeholder="Project title" />
        <select v-model="form.category" class="select select-bordered">
          <option value="application">Application</option>
          <option value="multimedia">Multimedia</option>
        </select>
        <textarea
          v-model="form.description"
          class="textarea textarea-bordered md:col-span-2"
          placeholder="Project description"
        ></textarea>
        <input v-model.number="form.budgetMin" class="input input-bordered" type="number" placeholder="Budget min" />
        <input v-model.number="form.budgetMax" class="input input-bordered" type="number" placeholder="Budget max" />
      </div>
    </div>

    <button class="btn btn-primary" @click="createProject">Create Project</button>

    <p v-if="error" class="alert alert-error text-sm">{{ error }}</p>

    <div class="grid gap-3">
      <article v-for="project in projects" :key="String(project.id)" class="card bg-base-100 border border-base-300">
        <div class="card-body">
          <h2 class="card-title">{{ project.title }}</h2>
          <p class="text-sm opacity-70">{{ project.description }}</p>
          <p class="text-xs opacity-60">Category: {{ project.category }} | Status: {{ project.status }}</p>
        </div>
      </article>
    </div>
  </section>
</template>
