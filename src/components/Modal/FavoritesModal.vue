<template>
  <ModalWrapper :visible="props.visible" @close="emit('close')">
    <div class="container">
      <div class="top-bar">
        <div>{{ t('text.favoritesTitle') }}</div>

        <div class="right">
          <button type="button" class="tool-btn" @click="triggerImport">
            {{ t('action.importFavorites') }}
          </button>

          <button
            type="button"
            class="tool-btn primary"
            :disabled="!favorites.length || exporting"
            @click="exportFavorites"
          >
            {{
              exporting
                ? `${t('action.exportingFavorites')}...`
                : t('action.exportFavorites')
            }}
          </button>

          <input
            ref="fileInputRef"
            class="file-input"
            type="file"
            accept=".zip,.json,application/json,application/zip"
            @change="handleImport"
          />
        </div>
      </div>

      <div class="content-box">
        <PerfectScrollbar
          style="height: 100%; overflow: hidden"
          :options="{ suppressScrollX: true }"
        >
          <div v-if="favorites.length" class="content">
            <div
              v-for="(favorite, index) in favorites"
              :key="favorite.id"
              class="favorite-card"
            >
              <VueColorAvatar
                :id="`favorite-avatar-${index}`"
                class="favorite-avatar-preview"
                :option="favorite.option"
                payload-transform="translate(67, 28) scale(0.9)"
                :size="220"
              />

              <div class="card-actions">
                <button type="button" @click="emit('apply', favorite.option)">
                  {{ t('action.applyFavorite') }}
                </button>

                <button
                  type="button"
                  class="danger"
                  @click="emit('delete', favorite.id)"
                >
                  {{ t('action.deleteFavorite') }}
                </button>

                <button type="button" @click="downloadFavorite(index)">
                  {{ t('action.download') }}
                </button>

                <button type="button" @click="emit('share', favorite.option)">
                  {{ t('action.shareConfig') }}
                </button>
              </div>
            </div>
          </div>

          <div v-else class="empty-state">
            {{ t('text.emptyFavorites') }}
          </div>
        </PerfectScrollbar>
      </div>
    </div>
  </ModalWrapper>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import PerfectScrollbar from '@/components/PerfectScrollbar.vue'
import VueColorAvatar from '@/components/VueColorAvatar.vue'
import type { AvatarOption, FavoriteAvatar } from '@/types'
import { recordEvent } from '@/utils/ga'

import { name as appName } from '../../../package.json'
import ModalWrapper from './ModalWrapper.vue'

const props = defineProps<{
  visible?: boolean
  favorites?: FavoriteAvatar[]
}>()

const emit = defineEmits<{
  (e: 'apply', option: AvatarOption): void
  (e: 'delete', id: string): void
  (e: 'share', option: AvatarOption): void
  (e: 'import', options: AvatarOption[]): void
  (e: 'close'): void
}>()

const { t } = useI18n()
const fileInputRef = ref<HTMLInputElement>()
const exporting = ref(false)
const favorites = computed(() => props.favorites ?? [])

function triggerImport() {
  fileInputRef.value?.click()
}

async function getAvatarDataURL(index: number) {
  const avatarEle = window.document.querySelector(`#favorite-avatar-${index}`)

  if (!(avatarEle instanceof HTMLElement)) {
    return undefined
  }

  const html2canvas = (await import('html2canvas')).default
  const canvas = await html2canvas(avatarEle, {
    backgroundColor: null,
  })

  return canvas.toDataURL()
}

async function downloadFavorite(index: number) {
  const dataURL = await getAvatarDataURL(index)

  if (dataURL) {
    const trigger = document.createElement('a')
    trigger.href = dataURL
    trigger.download = `${appName}-favorite-${index + 1}.png`
    trigger.click()
  }

  recordEvent('click_download_favorite', {
    event_category: 'click',
  })
}

function getFavoritesPayload() {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    favorites: favorites.value,
  }
}

async function exportFavorites() {
  if (!favorites.value.length || exporting.value) {
    return
  }

  exporting.value = true

  try {
    const { default: JSZip } = await import('jszip')
    const jsZip = new JSZip()

    jsZip.file(
      'favorites.json',
      JSON.stringify(getFavoritesPayload(), undefined, 2)
    )

    for (let index = 0; index < favorites.value.length; index += 1) {
      const dataURL = await getAvatarDataURL(index)

      if (dataURL) {
        jsZip.file(
          `preview-${index + 1}.png`,
          dataURL.replace('data:image/png;base64,', ''),
          { base64: true }
        )
      }
    }

    const base64 = await jsZip.generateAsync({ type: 'base64' })
    const trigger = window.document.createElement('a')
    trigger.href = 'data:application/zip;base64,' + base64
    trigger.download = `${appName}-favorites.zip`
    trigger.click()

    recordEvent('click_export_favorites', {
      event_category: 'click',
    })
  } finally {
    exporting.value = false
  }
}

function extractOptions(payload: unknown): AvatarOption[] {
  if (Array.isArray(payload)) {
    return payload as AvatarOption[]
  }

  if (
    payload &&
    typeof payload === 'object' &&
    Array.isArray((payload as { favorites?: unknown }).favorites)
  ) {
    return (payload as { favorites: FavoriteAvatar[] }).favorites
      .map((favorite) => favorite.option)
      .filter(Boolean)
  }

  return []
}

async function readImportFile(file: File) {
  if (file.name.toLowerCase().endsWith('.zip')) {
    const { default: JSZip } = await import('jszip')
    const zip = await JSZip.loadAsync(file)
    const favoritesFile = zip.file('favorites.json')

    if (!favoritesFile) {
      return []
    }

    const content = await favoritesFile.async('string')
    return extractOptions(JSON.parse(content))
  }

  const content = await file.text()
  return extractOptions(JSON.parse(content))
}

async function handleImport(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) {
    return
  }

  try {
    const options = await readImportFile(file)
    emit('import', options)

    recordEvent('click_import_favorites', {
      event_category: 'click',
    })
  } finally {
    input.value = ''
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
  height: min(90vh, 920px);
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
    }
  }

  .file-input {
    display: none;
  }

  .tool-btn {
    height: 2.25rem;
    padding: 0 1rem;
    color: var.$color-text;
    font-weight: 800;
    background-color: rgba(var.$color-gray, 0.95);
    border: 1px solid rgba(var.$color-line, 0.78);
    border-radius: 999px;
    cursor: pointer;
    transition: transform 0.2s, opacity 0.2s;

    &.primary {
      color: #fff;
      background-color: var.$color-accent;
    }

    &:disabled,
    &[disabled] {
      cursor: not-allowed;
      opacity: 0.5;
    }

    &:hover:not(:disabled) {
      transform: translateY(-0.08rem);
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
  }

  .favorite-card {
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

  .favorite-avatar-preview {
    flex: 0 0 auto;
  }

  .card-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.45rem;

    button {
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

  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 22rem;
    padding: 2rem;
    color: var.$color-text-soft;
    font-weight: 800;
    text-align: center;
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
