<template>
  <header class="header">
    <Logo :size="3.1" />

    <h2 class="site-title">Color Avatar</h2>

    <div class="header-right">
      <a
        href="https://github.com/75013c/avatar-generator"
        target="_blank"
        rel="nofollow noopener noreferrer"
      >
        <button
          type="button"
          class="github-button"
          @click="
            recordEvent('click_github', {
              event_category: 'click',
            })
          "
        >
          <img :src="IconGitHub" alt="GitHub" />
          <span class="text">GitHub</span>
        </button>
      </a>
    </div>
  </header>
</template>

<script lang="ts" setup>
import IconGitHub from '@/assets/icons/icon-github.svg'
import Logo from '@/components/Logo.vue'
import { recordEvent } from '@/utils/ga'
</script>

<style lang="scss" scoped>
@use 'src/styles/var';
/* stylelint-disable order/properties-order */

.header {
  display: flex;
  align-items: center;
  height: var.$layout-header-height;
  padding: 1rem clamp(1.25rem, 4vw, 3rem);

  .site-title {
    margin-left: 1rem;
    color: var.$color-text;
    font-weight: 800;
    font-size: clamp(1.35rem, 2vw, 1.85rem);
    letter-spacing: 0;
    cursor: default;

    @media screen and (max-width: var.$screen-sm) {
      display: none;
    }
  }

  .header-right {
    margin-left: auto;

    .github-button {
      position: relative;
      z-index: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 10.4rem;
      height: 3.15rem;
      overflow: hidden;
      color: var.$color-text;
      font-weight: 800;
      font-size: 1.18rem;
      background-color: rgba(var.$color-panel, 0.82);
      border: 1px solid rgba(var.$color-line, 0.9);
      border-radius: 999px;
      box-shadow: 0 0.6rem 1.4rem rgba(54, 45, 31, 0.08);
      cursor: pointer;
      transition: color 0.2s, background-color 0.2s, border-color 0.2s,
        transform 0.2s;
      user-select: none;

      &:hover {
        color: var.$color-accent;
        background-color: #fff;
        border-color: rgba(var.$color-accent, 0.25);
        transform: translateY(-0.08rem);
      }

      .text {
        margin-left: 0.65rem;
        letter-spacing: 0.03rem;
      }

      img {
        width: 1.45rem;
        height: 1.45rem;
      }
    }
  }
}
</style>
