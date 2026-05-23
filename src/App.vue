<template>
  <main class="main">
    <Container>
      <div class="content-warpper">
        <div class="content-view">
          <Header />

          <div class="playground">
            <div class="avatar-wrapper">
              <div class="avatar-display">
                <VueColorAvatar
                  ref="colorAvatarRef"
                  :option="avatarOption"
                  :size="280"
                  :style="{
                    transform: `rotateY(${flipped ? -180 : 0}deg)`,
                  }"
                />
              </div>
            </div>

            <ActionBar @action="handleAction" />

            <div class="action-group" aria-label="Avatar actions">
              <button
                type="button"
                class="action-btn action-randomize"
                @click="handleGenerate"
              >
                {{ t('action.randomize') }}
              </button>

              <button
                type="button"
                class="action-btn action-multiple"
                @click="() => generateMultiple()"
              >
                {{ t('action.downloadMultiple') }}
              </button>

              <button
                type="button"
                class="action-btn action-favorite"
                @click="handleToggleFavorite"
              >
                {{
                  isCurrentFavorite
                    ? t('action.removeFavorite')
                    : t('action.addFavorite')
                }}
              </button>

              <button
                type="button"
                class="action-btn action-favorites"
                @click="favoritesVisible = true"
              >
                {{ t('action.favoriteList') }}
              </button>

              <button
                type="button"
                class="action-btn action-download"
                :disabled="downloading"
                @click="handleDownload"
              >
                {{
                  downloading
                    ? `${t('action.downloading')}...`
                    : t('action.download')
                }}
              </button>

              <button
                type="button"
                class="action-btn action-share"
                @click="handleShareAvatar"
              >
                {{
                  shareCopied
                    ? t('action.shareConfigCopied')
                    : t('action.shareConfig')
                }}
              </button>
            </div>
          </div>

          <Footer />

          <CodeModal :visible="codeVisible" @close="codeVisible = false" />
        </div>

        <ConfettiCanvas />

        <div class="gradient-bg">
          <div class="gradient-top"></div>
          <div class="gradient-bottom"></div>
        </div>
      </div>
    </Container>

    <BatchDownloadModal
      :visible="avatarListVisible"
      :avatar-list="avatarList"
      @regenerate="generateMultiple"
      @apply="handleApplyBatchAvatar"
      @delete="handleDeleteBatchAvatar"
      @share="handleShareBatchAvatar"
      @close=";(avatarListVisible = false), (avatarList = [])"
    />

    <FavoritesModal
      :visible="favoritesVisible"
      :favorites="favorites"
      @apply="handleApplyFavorite"
      @delete="handleDeleteFavorite"
      @share="handleShareFavorite"
      @import="handleImportFavorites"
      @close="favoritesVisible = false"
    />

    <Sider>
      <Configurator />
    </Sider>
  </main>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'

import ActionBar from '@/components/ActionBar.vue'
import Configurator from '@/components/Configurator.vue'
import BatchDownloadModal from '@/components/Modal/BatchDownloadModal.vue'
import CodeModal from '@/components/Modal/CodeModal.vue'
import FavoritesModal from '@/components/Modal/FavoritesModal.vue'
import VueColorAvatar, {
  type VueColorAvatarRef,
} from '@/components/VueColorAvatar.vue'
import { ActionType } from '@/enums'
import { useAvatarOption } from '@/hooks'
import Container from '@/layouts/Container.vue'
import Footer from '@/layouts/Footer.vue'
import Header from '@/layouts/Header.vue'
import Sider from '@/layouts/Sider.vue'
import { useStore } from '@/store'
import { REDO, UNDO } from '@/store/mutation-type'
import {
  getRandomAvatarOption,
  getSpecialAvatarOption,
  showConfetti,
} from '@/utils'
import { DOWNLOAD_DELAY, TRIGGER_PROBABILITY } from '@/utils/constant'
import { recordEvent } from '@/utils/ga'

import { name as appName } from '../package.json'
import ConfettiCanvas from './components/ConfettiCanvas.vue'
import type { AvatarOption, FavoriteAvatar } from './types'

const store = useStore()

const [avatarOption, setAvatarOption] = useAvatarOption()

const { t } = useI18n()

const colorAvatarRef = ref<VueColorAvatarRef>()
const FAVORITES_KEY = 'vue-color-avatar:favorites'
const SHARED_AVATAR_PARAM = 'avatar'
const shareCopied = ref(false)
const downloading = ref(false)
const favoritesVisible = ref(false)
const favorites = ref<FavoriteAvatar[]>([])

function encodeAvatarOption(option: AvatarOption) {
  return window.btoa(
    encodeURIComponent(JSON.stringify(option)).replace(
      /%([0-9A-F]{2})/g,
      (_match, hex) => String.fromCharCode(Number.parseInt(hex, 16))
    )
  )
}

function decodeAvatarOption(value: string) {
  try {
    const decoded = decodeURIComponent(
      Array.from(window.atob(value), (char) => {
        return `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`
      }).join('')
    )

    return JSON.parse(decoded) as AvatarOption
  } catch {
    return undefined
  }
}

function readSharedAvatarOption() {
  const params = new URLSearchParams(window.location.search)
  const sharedAvatar = params.get(SHARED_AVATAR_PARAM)

  if (!sharedAvatar) {
    return undefined
  }

  return decodeAvatarOption(sharedAvatar)
}

function readFavorites() {
  try {
    const saved = window.localStorage.getItem(FAVORITES_KEY)

    if (!saved) {
      return []
    }

    const parsed = JSON.parse(saved) as FavoriteAvatar[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    window.localStorage.removeItem(FAVORITES_KEY)
    return []
  }
}

function saveFavorites(nextFavorites: FavoriteAvatar[]) {
  favorites.value = nextFavorites
  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(nextFavorites))
}

onMounted(() => {
  favorites.value = readFavorites()

  const sharedOption = readSharedAvatarOption()

  if (sharedOption) {
    setAvatarOption(sharedOption)
  }
})

function handleGenerate() {
  if (Math.random() <= TRIGGER_PROBABILITY) {
    let colorfulOption = getSpecialAvatarOption()
    while (
      JSON.stringify(colorfulOption) === JSON.stringify(avatarOption.value)
    ) {
      colorfulOption = getSpecialAvatarOption()
    }
    colorfulOption.wrapperShape = avatarOption.value.wrapperShape
    setAvatarOption(colorfulOption)
    showConfetti()
  } else {
    const randomOption = getRandomAvatarOption(avatarOption.value)
    setAvatarOption(randomOption)
  }

  recordEvent('click_randomize', {
    event_category: 'click',
  })
}

async function handleDownload() {
  try {
    downloading.value = true

    const avatarEle = colorAvatarRef.value?.avatarRef

    if (avatarEle) {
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
  } finally {
    setTimeout(() => {
      downloading.value = false
    }, DOWNLOAD_DELAY)
  }
}

async function copyText(text: string) {
  if (window.navigator.clipboard) {
    await window.navigator.clipboard.writeText(text)
    return
  }

  const input = document.createElement('textarea')
  input.value = text
  input.style.position = 'fixed'
  input.style.opacity = '0'
  document.body.appendChild(input)
  input.select()
  document.execCommand('copy')
  document.body.removeChild(input)
}

function getShareURL(option: AvatarOption) {
  const url = new URL(window.location.href)
  url.searchParams.set(SHARED_AVATAR_PARAM, encodeAvatarOption(option))

  return url.toString()
}

async function handleShareOption(option: AvatarOption) {
  await copyText(getShareURL(option))

  shareCopied.value = true

  setTimeout(() => {
    shareCopied.value = false
  }, DOWNLOAD_DELAY)

  recordEvent('click_share_avatar_config', {
    event_category: 'click',
  })
}

async function handleShareAvatar() {
  await handleShareOption(avatarOption.value)
}

function getFavoriteId(option: AvatarOption) {
  return encodeAvatarOption(option)
}

const currentFavoriteId = computed(() => getFavoriteId(avatarOption.value))
const isCurrentFavorite = computed(() => {
  return favorites.value.some(
    (favorite) => favorite.id === currentFavoriteId.value
  )
})

function handleToggleFavorite() {
  if (isCurrentFavorite.value) {
    handleDeleteFavorite(currentFavoriteId.value)
    return
  }

  const nextFavorites = [
    {
      id: currentFavoriteId.value,
      option: avatarOption.value,
      createdAt: Date.now(),
    },
    ...favorites.value,
  ]

  saveFavorites(nextFavorites)

  recordEvent('click_toggle_favorite', {
    event_category: 'click',
  })
}

function handleApplyFavorite(option: AvatarOption) {
  setAvatarOption(option)
  favoritesVisible.value = false

  recordEvent('click_apply_favorite', {
    event_category: 'click',
  })
}

function handleDeleteFavorite(id: string) {
  saveFavorites(favorites.value.filter((favorite) => favorite.id !== id))

  recordEvent('click_delete_favorite', {
    event_category: 'click',
  })
}

async function handleShareFavorite(option: AvatarOption) {
  await handleShareOption(option)
}

function handleApplyBatchAvatar(option: AvatarOption) {
  setAvatarOption(option)
  avatarListVisible.value = false
  avatarList.value = []

  recordEvent('click_apply_batch_avatar', {
    event_category: 'click',
  })
}

function handleDeleteBatchAvatar(index: number) {
  avatarList.value = avatarList.value.filter((_, avatarIndex) => {
    return avatarIndex !== index
  })

  recordEvent('click_delete_batch_avatar', {
    event_category: 'click',
  })
}

async function handleShareBatchAvatar(option: AvatarOption) {
  await handleShareOption(option)
}

function handleImportFavorites(options: AvatarOption[]) {
  const favoriteMap = new Map<string, FavoriteAvatar>()

  favorites.value.forEach((favorite) => {
    favoriteMap.set(favorite.id, favorite)
  })

  options.forEach((option) => {
    const id = getFavoriteId(option)

    if (!favoriteMap.has(id)) {
      favoriteMap.set(id, {
        id,
        option,
        createdAt: Date.now(),
      })
    }
  })

  saveFavorites(Array.from(favoriteMap.values()))

  recordEvent('click_merge_favorites', {
    event_category: 'click',
  })
}

const flipped = ref(false)
const codeVisible = ref(false)

function handleAction(actionType: ActionType) {
  switch (actionType) {
    case ActionType.Undo:
      store[UNDO]()
      recordEvent('action_undo', {
        event_category: 'action',
        event_label: 'Undo',
      })
      break

    case ActionType.Redo:
      store[REDO]()
      recordEvent('action_redo', {
        event_category: 'action',
        event_label: 'Redo',
      })
      break

    case ActionType.Flip:
      flipped.value = !flipped.value
      recordEvent('action_flip_avatar', {
        event_category: 'action',
        event_label: 'Flip Avatar',
      })
      break

    case ActionType.Code:
      codeVisible.value = !codeVisible.value
      recordEvent('action_view_code', {
        event_category: 'action',
        event_label: 'View Avatar Option Code',
      })
      break
  }
}

const avatarListVisible = ref(false)
const avatarList = ref<AvatarOption[]>([])

watchEffect(() => {
  avatarListVisible.value =
    Array.isArray(avatarList.value) && avatarList.value.length > 0
})

async function generateMultiple(count = 5 * 6) {
  const { default: hash } = await import('object-hash')

  const avatarMap = [...Array(count)].reduce<Map<string, AvatarOption>>(
    (res) => {
      let randomAvatarOption: AvatarOption
      let hashKey: string

      do {
        randomAvatarOption = getRandomAvatarOption(avatarOption.value)
        hashKey = hash.sha1(randomAvatarOption)
      } while (
        randomAvatarOption.background.color === 'transparent' ||
        res.has(hashKey)
      )

      res.set(hashKey, randomAvatarOption)

      return res
    },
    new Map()
  )

  avatarList.value = Array.from(avatarMap.values())

  recordEvent('click_generate_multiple', {
    event_category: 'click',
  })
}
</script>

<style lang="scss" scoped>
@use 'src/styles/var';
/* stylelint-disable order/properties-order */

.main {
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: var.$color-text;
  background: radial-gradient(
      circle at 18% 12%,
      rgba(var.$color-secondary, 0.22),
      transparent 28rem
    ),
    radial-gradient(
      circle at 72% 18%,
      rgba(var.$color-accent, 0.14),
      transparent 30rem
    ),
    linear-gradient(135deg, #fbf8f0 0%, var.$color-page-bg 48%, #eef8f5 100%);

  .content-warpper {
    height: 100%;
    transform: scale(1);

    .content-view {
      position: relative;
      z-index: 110;
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow-y: auto;
    }
  }
}

.playground {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;

  .avatar-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: clamp(22rem, 32vw, 26.5rem);
    height: clamp(22rem, 32vw, 26.5rem);
    padding: clamp(1.4rem, 3vw, 2.5rem);
    background: linear-gradient(
        145deg,
        rgba(#fff, 0.94),
        rgba(var.$color-gray, 0.92)
      ),
      radial-gradient(
        circle at 50% 42%,
        rgba(var.$color-accent, 0.1),
        transparent 65%
      );
    border: 1px solid rgba(var.$color-line, 0.9);
    border-radius: 2.4rem;
    box-shadow: var.$shadow-soft;

    &::before {
      position: absolute;
      inset: 1rem;
      z-index: -1;
      background: rgba(var.$color-accent, 0.16);
      border-radius: 2.2rem;
      filter: blur(2rem);
      content: '';
    }

    .avatar-display {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 280px;
      height: 280px;
      transform: scale(1.16);
      transform-origin: center center;
    }

    @media screen and (max-width: var.$screen-sm) {
      transform: scale(0.85);
    }
  }

  .action-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    width: fit-content;
    max-width: 92vw;
    margin-top: 2.8rem;
    padding: 0.4rem;
    background: transparent;
    border: 0;
    gap: 0.95rem;

    @supports not (column-gap: 1rem) {
      .action-btn {
        margin: 0 0.5rem;
      }
    }

    .action-btn {
      min-width: 8.3rem;
      height: 3.45rem;
      padding: 0 1.45rem;
      color: var.$color-text;
      font-weight: 800;
      font-size: 1.12rem;
      background: rgba(#fff, 0.86);
      border: 1px solid rgba(var.$color-line, 0.76);
      border-radius: 1.05rem;
      box-shadow: 0 0.7rem 1.45rem rgba(54, 45, 31, 0.09);
      cursor: pointer;
      transition: color 0.2s, background-color 0.2s, border-color 0.2s,
        box-shadow 0.2s, transform 0.2s;
      user-select: none;

      &:hover {
        color: var.$color-accent;
        background-color: rgba(var.$color-accent, 0.08);
        border-color: rgba(var.$color-accent, 0.2);
        transform: translateY(-0.1rem);
      }

      &:disabled,
      &[disabled] {
        color: rgba(var.$color-text-soft, 0.65);
        background: rgba(var.$color-gray, 0.65);
        box-shadow: none;
        cursor: default;
        transform: none;
      }
    }

    @media screen and (max-width: var.$screen-sm) {
      .action-multiple {
        display: none;
      }

      & {
        flex-wrap: wrap;
        row-gap: 1rem;
      }
    }
  }
}

@supports (filter: blur(4rem)) or (-webkit-filter: blur(4rem)) or
  (-moz-filter: blur(4rem)) {
  .gradient-bg {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;

    @mixin gradient-style($color) {
      position: absolute;
      width: 100vh;
      height: 100vh;
      background-image: radial-gradient(
        rgba($color, 0.8) 20%,
        rgba($color, 0.6) 40%,
        rgba($color, 0.4) 60%,
        rgba($color, 0.2) 80%,
        transparent 100%
      );
      border-radius: 50%;
      opacity: 0.1;
      filter: blur(5rem);
    }

    .gradient-top {
      @include gradient-style(var.$color-secondary);

      top: -50%;
      right: -20%;
    }

    .gradient-bottom {
      @include gradient-style(var.$color-accent);

      bottom: -50%;
      left: -20%;
    }
  }
}
</style>
