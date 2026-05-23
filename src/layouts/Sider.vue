<template>
  <aside class="sider" :class="{ collapsed: isCollapsed }">
    <slot />

    <div class="trigger" @click="isCollapsed ? openSider() : closeSider()">
      <img :src="IconRight" class="icon-right" alt="arrow" />
    </div>
  </aside>
</template>

<script lang="ts" setup>
import IconRight from '@/assets/icons/icon-right.svg'
import { useSider } from '@/hooks'

const { isCollapsed, openSider, closeSider } = useSider()
</script>

<style lang="scss" scoped>
@use 'src/styles/var';
/* stylelint-disable order/properties-order */

.sider {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 200;
  height: calc(100% - 2rem);
  overflow: hidden;
  background: rgba(var.$color-configurator, 0.94);
  border: 1px solid rgba(var.$color-line, 0.9);
  border-radius: 1.4rem;
  box-shadow: var.$shadow-panel;
  backdrop-filter: blur(1rem);

  @media (prefers-reduced-motion: no-preference) {
    transition: transform 0.2s;
    will-change: transform;
  }

  .icon-right {
    transition: transform 0.2s;
  }

  &.collapsed {
    transform: translateX(100%);

    .icon-right {
      transform: rotateY(-180deg);
    }
  }

  .trigger {
    position: absolute;
    top: 50%;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.55rem;
    height: 4.4rem;
    background-color: var.$color-accent;
    border: 1px solid rgba(var.$color-accent, 0.35);
    border-radius: 999px 0 0 999px;
    transform: translate(-100%, -50%);
    cursor: pointer;
    box-shadow: 0 0.7rem 1.4rem rgba(var.$color-accent, 0.25);
    transition: width 0.2s, background-color 0.2s, transform 0.2s;

    &:hover {
      width: 1.85rem;
      background-color: #109789;
    }

    .icon-right {
      filter: brightness(0) invert(1);
    }
  }
}
</style>
