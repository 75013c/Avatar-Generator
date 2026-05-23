<template>
  <ModalWrapper :visible="props.visible" @close="emit('close')">
    <div class="container">
      <div class="top-bar">
        <div>{{ t('text.downloadMultipleTip') }}</div>
        <div class="right">
          <button
            type="button"
            class="regenerate-btn"
            :disabled="making"
            @click="emit('regenerate')"
          >
            {{ t(`text.regenerate`) }}
          </button>

          <button type="button" class="download-btn" @click="make">
            {{
              making
                ? `${t('text.downloadingMultiple')}(${madeCount}/${
                    avatarList?.length
                  })`
                : t(`text.downloadMultiple`)
            }}
          </button>
        </div>
      </div>

      <div class="content-box">
        <PerfectScrollbar
          style="height: 100%; overflow: hidden"
          :options="{ suppressScrollX: true }"
        >
          <div class="content">
            <template v-for="(opt, i) in props.avatarList" :key="i">
              <div
                class="avatar-box"
                :style="{ opacity: making && i + 1 > madeCount ? 0.5 : 1 }"
              >
                <VueColorAvatar
                  :id="`avatar-${i}`"
                  class="batch-avatar-preview"
                  :option="opt"
                  payload-transform="translate(67, 28) scale(0.9)"
                  :size="220"
                />

                <div class="card-actions">
                  <button type="button" @click="emit('apply', opt)">
                    {{ t('action.applyFavorite') }}
                  </button>

                  <button
                    type="button"
                    class="danger"
                    @click="emit('delete', i)"
                  >
                    {{ t('action.deleteFavorite') }}
                  </button>

                  <button type="button" @click="handleDownload(i)">
                    {{ t('action.download') }}
                  </button>

                  <button type="button" @click="emit('share', opt)">
                    {{ t('action.shareConfig') }}
                  </button>
                </div>
              </div>
            </template>
          </div>
        </PerfectScrollbar>
      </div>
    </div>
  </ModalWrapper>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import PerfectScrollbar from '@/components/PerfectScrollbar.vue'
import VueColorAvatar from '@/components/VueColorAvatar.vue'
import type { AvatarOption } from '@/types'
import { recordEvent } from '@/utils/ga'

import { name as appName } from '../../../package.json'
import ModalWrapper from './ModalWrapper.vue'

const props = defineProps<{ visible?: boolean; avatarList?: AvatarOption[] }>()

const emit = defineEmits<{
  (e: 'regenerate'): void
  (e: 'apply', option: AvatarOption): void
  (e: 'delete', index: number): void
  (e: 'share', option: AvatarOption): void
  (e: 'close'): void
}>()

const { t } = useI18n()

const making = ref(false)
const madeCount = ref(0)

async function handleDownload(avatarIndex: number) {
  const avatarEle = window.document.querySelector(`#avatar-${avatarIndex}`)

  if (avatarEle instanceof HTMLElement) {
    const html2canvas = (await import('html2canvas')).default
    const canvas = await html2canvas(avatarEle, {
      backgroundColor: null,
    })
    const dataURL = canvas.toDataURL()

    const trigger = document.createElement('a')
    trigger.href = dataURL
    trigger.download = `${appName}.png`
    trigger.click()
  }

  recordEvent('click_download', {
    event_category: 'click',
  })
}

async function make() {
  if (props.avatarList && !making.value) {
    making.value = true
    madeCount.value = 1

    const html2canvas = (await import('html2canvas')).default

    const { default: JSZip } = await import('jszip')
    const jsZip = new JSZip()

    for (let i = 0; i < props.avatarList.length; i += 1) {
      const dom = window.document.querySelector(`#avatar-${i}`)

      if (dom instanceof HTMLElement) {
        const canvas = await html2canvas(dom, {
          backgroundColor: null,
        })

        const dataUrl = canvas.toDataURL().replace('data:image/png;base64,', '')
        jsZip.file(`${i + 1}.png`, dataUrl, { base64: true })
        madeCount.value = madeCount.value += 1
      }
    }

    const base64 = await jsZip.generateAsync({ type: 'base64' })

    making.value = false
    madeCount.value = 0

    const a = window.document.createElement('a')
    a.href = 'data:application/zip;base64,' + base64
    a.download = `${appName}.zip`
    a.click()

    recordEvent('click_download_multiple', {
      event_category: 'click',
    })
  }
}
</script>

<style lang="scss" scoped>
@use 'src/styles/var';
/* stylelint-disable order/properties-order */

.container {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(92vw, 1180px);
  height: min(90vh, 1000px);
  overflow: hidden;
  background-color: var.$color-panel;
  border: 1px solid rgba(var.$color-line, 0.9);
  border-radius: 1.4rem;
  box-shadow: var.$shadow-panel;
  transform: translate(-50%, -50%);

  $top-bar-height: 4rem;

  .top-bar {
    position: absolute;
    right: 0;
    left: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    min-height: $top-bar-height;
    padding: 1rem 1.5rem;
    color: var.$color-text;
    font-weight: 800;
    background-color: rgba(var.$color-panel, 0.95);
    border-bottom: 1px solid rgba(var.$color-line, 0.8);

    .right {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: flex-end;
      margin-left: auto;
      gap: 0.65rem;

      .download-btn {
        color: #fff;
        background-color: var.$color-accent;
      }

      .regenerate-btn {
        color: var.$color-text;
        background-color: rgba(var.$color-gray, 0.95);
        border: 1px solid rgba(var.$color-line, 0.78);
      }

      .regenerate-btn,
      .download-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 2.25rem;
        padding: 0 1rem;
        font-weight: 800;
        border: 1px solid rgba(var.$color-line, 0.78);
        border-radius: 999px;
        cursor: pointer;
        transition: transform 0.2s, opacity 0.2s;

        &:disabled,
        &[disabled] {
          color: rgba(#fff, 0.8);
          cursor: not-allowed;
        }

        &:hover {
          transform: translateY(-0.08rem);
        }
      }
    }
  }

  .content-box {
    height: 100%;
    overflow-x: hidden;
    padding-top: $top-bar-height;
  }

  .content {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
    gap: 1.2rem;
    justify-items: center;
    padding: 1.5rem;

    .avatar-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      max-width: 280px;
      padding: 1.2rem;
      background: linear-gradient(145deg, #fff, rgba(var.$color-gray, 0.72));
      border: 1px solid rgba(var.$color-line, 0.78);
      border-radius: 1.3rem;
      box-shadow: 0 0.7rem 1.6rem rgba(54, 45, 31, 0.08);
      row-gap: 1rem;
    }

    .batch-avatar-preview {
      flex: 0 0 auto;
    }

    .card-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.45rem;

      button {
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 4.6rem;
        height: 2rem;
        padding: 0 0.75rem;
        color: var.$color-text;
        font-weight: 800;
        font-size: 0.78rem;
        background-color: rgba(var.$color-panel, 0.9);
        border: 1px solid rgba(var.$color-line, 0.78);
        border-radius: 999px;
        cursor: pointer;
        transition: color 0.2s, border-color 0.2s, transform 0.2s;

        &:hover {
          color: var.$color-accent;
          border-color: rgba(var.$color-accent, 0.35);
          transform: translateY(-0.06rem);
        }

        &.danger:hover {
          color: var.$color-coral;
          border-color: rgba(var.$color-coral, 0.4);
        }
      }
    }
  }

  @media screen and (max-width: var.$screen-sm) {
    .top-bar {
      align-items: flex-start;
      flex-direction: column;
      row-gap: 0.75rem;

      .right {
        justify-content: flex-start;
        margin-left: 0;
      }
    }
  }
}
</style>
