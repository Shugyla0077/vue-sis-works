<template>
  <a-config-provider
    :theme="{
      token: {
        colorPrimary: '#2aabee',
        borderRadius: 10
      }
    }"
  >
    <router-view />
  </a-config-provider>
</template>

<script setup>
</script>
