<template>
  <div class="setting-section">
    <div class="section-title">{{ props.title }}</div>
    <div>
      <slot />
    </div>
  </div>
</template>

<script lang="ts" setup>
const props = defineProps<{
  title?: string
}>()
</script>

<style lang="scss" scoped>
@use 'src/styles/var';
/* stylelint-disable order/properties-order */

.setting-section {
  padding: 1.35rem 1.1rem;
  border-bottom: 1px solid rgba(var.$color-line, 0.62);

  .section-title {
    margin-bottom: 1rem;
    color: var.$color-text;
    font-weight: 800;
    font-size: 0.82rem;
    line-height: 23px;
    text-transform: uppercase;
  }
}
</style>
