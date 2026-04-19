<template>
  <q-layout view="hHh lpR fFf">
    <AppHeader />

    <q-page-container>
      <q-page padding class="q-mx-auto" style="max-width: 1200px">
        <router-view />
      </q-page>
    </q-page-container>

    <AppFooter />
  </q-layout>
</template>

<script setup lang="ts">
import AppHeader from 'src/components/common/AppHeader.vue';
import AppFooter from 'src/components/common/AppFooter.vue';
</script>
