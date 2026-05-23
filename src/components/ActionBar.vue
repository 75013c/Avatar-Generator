<template>
  <div class="action-menu">
    <div
      v-for="ac in actions"
      :key="ac.type"
      class="menu-item"
      :class="{ disabled: ac.disabled }"
      :title="ac.tip"
      @click="emit('action', ac.type)"
    >
      <img :src="ac.icon" :alt="ac.tip" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

import IconBack from '@/assets/icons/icon-back.svg'
import IconCode from '@/assets/icons/icon-code.svg'
import IconFlip from '@/assets/icons/icon-flip.svg'
import IconNext from '@/assets/icons/icon-next.svg'
import { ActionType } from '@/enums'
import { useStore } from '@/store'

const emit = defineEmits<{
  (e: 'action', actionType: ActionType): void
}>()

const { t } = useI18n()

const store = useStore()

const canUndo = computed(() => store.history.past.length > 0)
const canRedo = computed(() => store.history.future.length > 0)

const actions = computed(() => [
  {
    type: ActionType.Undo,
    icon: IconBack,
    tip: t('action.undo'),
    disabled: !canUndo.value,
  },
  {
    type: ActionType.Redo,
    icon: IconNext,
    tip: t('action.redo'),
    disabled: !canRedo.value,
  },
  {
    type: ActionType.Flip,
    icon: IconFlip,
    tip: t('action.flip'),
  },
  {
    type: ActionType.Code,
    icon: IconCode,
    tip: t('action.code'),
  },
])
</script>

<style lang="scss" scoped>
@use 'src/styles/var';
/* stylelint-disable order/properties-order */

.action-menu {
  display: flex;
  align-items: center;
  margin-top: 2.4rem;
  padding: 0.65rem;
  background-color: rgba(var.$color-panel, 0.82);
  border: 1px solid rgba(var.$color-line, 0.85);
  border-radius: 999px;
  box-shadow: 0 0.8rem 2rem rgba(54, 45, 31, 0.08);

  .menu-item {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 3.15rem;
    height: 3.15rem;
    margin: 0 0.6rem;
    background-color: #fff;
    border: 1px solid rgba(var.$color-line, 0.78);
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 0.35rem 0.9rem rgba(54, 45, 31, 0.08);
    transition: border-color 0.2s, opacity 0.2s, transform 0.2s;

    &:hover {
      border-color: rgba(var.$color-accent, 0.35);
      transform: translateY(-0.08rem);
    }

    &.disabled {
      cursor: default;
      opacity: 0.55;
      transform: none;
    }

    img {
      display: block;
      width: 1.45rem;
      height: 1.45rem;
      filter: brightness(0) saturate(100%) invert(16%) sepia(11%) saturate(834%)
        hue-rotate(125deg) brightness(92%) contrast(86%);
      transition: filter 0.2s;
    }

    &:hover img {
      filter: brightness(0) saturate(100%) invert(43%) sepia(86%)
        saturate(1057%) hue-rotate(135deg) brightness(89%) contrast(88%);
    }
  }
}
</style>
