<template>
  <q-layout view="lHh Lpr lFf">
    <q-page-container class="bg-grey-2">
      <q-page class="flex flex-center">
        <q-card class="q-pa-md shadow-2 my-card" style="width: 100%; max-width: 400px; border-radius: 12px;">
          <slot />
        </q-card>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<style scoped>
.my-card {
  width: 100%;
  max-width: 400px;
}
</style>