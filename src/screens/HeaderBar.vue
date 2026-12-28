<script setup lang="ts">
// The bar over the map: the railroad's name, date and money, the speeds, the
// pages, the Menu and the row of map tools.
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import RailwayFrieze from './RailwayFrieze.vue'
import { climates } from '../rules/finance.ts'
import { nameLimit } from '../sim/state.ts'
import { scenarios } from '../maps/scenarios'
import type { Cargo } from '../rules/market'
import { pages, type Page, type Tab, type Tool } from './pages.ts'
import { useUi } from './ui.ts'

// The building tools on the row, and removing track, chosen on a card.
type Built = 'track' | 'double' | 'station' | 'industry'

defineProps<{
  mapId: string
  today: string
  // The open page and the marks on the page buttons.
  nav: {
    page: Page | null
    unread: boolean
    counts: Partial<Record<Page, number>>
  }
  // What the Menu shows.
  menuState: {
    novelties: number
    quiet: boolean
    elsewhere: boolean
    saved: boolean
  }
  // What is chosen on the row of map tools.
  view: {
    tab: Tab
    tools: Record<Built, string>
    tool: Built | 'remove'
    inspecting: boolean
    surveying: boolean
    removing: boolean
    cargo: Cargo | null
    loads: boolean
    resources: boolean
  }
}>()
const speed = defineModel<number>('speed', { required: true })
const grid = defineModel<boolean>('grid', { required: true })
const nextMap = defineModel<string>('nextMap', { required: true })
const emit = defineEmits<{
  closePage: []
  toggle: [id: Page]
  show: [next: Tool]
  build: [id: Built]
  openMenu: [page?: 'new']
  saveFile: []
  loadFile: [input: HTMLInputElement]
  seeLocomotives: []
  handbook: [chapter: string]
  mute: []
  switchMap: []
  showLoads: []
  showResources: []
  inspectCargo: [cargo: Cargo | null]
  zoomOut: []
  zoomIn: []
  showAll: []
}>()
const { sim, state, money, economy, called, traded, save } = useUi()
const still = matchMedia('(prefers-reduced-motion: reduce)')
const unnamed = 'New railroad'
// The name being typed, or null.
const renaming = ref<string | null>(null)
const nameField = ref<HTMLInputElement>()
function startRenaming() {
  renaming.value = state.name
  nextTick(() => nameField.value?.select())
}
function rename(keep: boolean) {
  // Leaving the field after Enter or Escape comes here again.
  if (renaming.value === null) return
  if (keep) sim.nameRailroad(state, renaming.value)
  renaming.value = null
  if (keep) save()
}
// What can still be read when the game is over.
const afterEnding = (id: Tab) => ['trains', 'markets', 'books'].includes(id)
// The small menu at the end of the bar.
const menu = ref(false)
const menuBox = ref<HTMLElement>()
function closeOptions() {
  menu.value = false
  menuBox.value?.querySelector('button')?.focus({ preventScroll: true })
}
function outside(event: Event) {
  if (menu.value && !menuBox.value?.contains(event.target as Node)) menu.value = false
}
onMounted(() => window.addEventListener('pointerdown', outside))
onUnmounted(() => window.removeEventListener('pointerdown', outside))
const picker = ref<HTMLInputElement>()
const pickFile = () => picker.value?.click()
defineExpose({ menu, closeOptions, pickFile })
</script>

<template>
  <header>
    <img class="spike" :src="'./icon.svg'" alt="" />
    <form v-if="renaming !== null" @submit.prevent="rename(true)">
      <input
        ref="nameField"
        v-model="renaming"
        aria-label="Name of your railroad"
        :placeholder="unnamed"
        :maxlength="nameLimit"
        @keydown.esc="rename(false)"
        @blur="rename(true)"
      />
    </form>
    <h1 v-else>
      <button
        :title="`${state.name || unnamed} · Rename your railroad`"
        @click="startRenaming"
      >
        {{ state.name || unnamed }}
      </button>
    </h1>
    <RailwayFrieze :region="mapId" :time="still.matches ? 0 : state.time" />
    <small class="date">{{ today }}</small>
    <div class="cash">
      <small>Treasury</small><strong>{{ money(state.cash) }}</strong>
    </div>
    <button
      class="climate"
      :title="economy"
      :disabled="!!state.ending"
      @click="emit('toggle', 'shares')"
    >
      <small>Economy</small><strong>{{ climates[state.climate] }}</strong>
    </button>
    <div class="speeds" role="group" aria-label="Game speed">
      <button
        v-for="v in [0, 1, 2, 5]"
        :key="v"
        :class="{ on: speed === v }"
        :aria-pressed="speed === v"
        @click="speed = v"
      >
        {{ v ? v + '×' : 'Pause' }}
      </button>
    </div>
    <span class="break"></span>
    <nav class="screens" aria-label="Pages">
      <button :class="{ on: !nav.page }" :aria-pressed="!nav.page" @click="emit('closePage')">
        Map
      </button>
      <button
        v-for="p in pages"
        :key="p.id"
        :class="{ on: nav.page === p.id }"
        :aria-pressed="nav.page === p.id"
        :disabled="!!state.ending && !afterEnding(p.id)"
        @click="emit('toggle', p.id)"
      >
        {{ p.id === 'shares' ? 'Shares' : p.name
        }}<span v-if="p.id === 'shares'" class="long">&nbsp;&amp; bonds</span
        ><span v-if="nav.counts[p.id]" class="long">&nbsp;· {{ nav.counts[p.id] }}</span
        ><i v-if="p.id === 'books' && nav.unread" class="new" title="New report"
          >new</i
        >
      </button>
    </nav>
    <div ref="menuBox" class="options">
      <button :aria-expanded="menu" @click="menu = !menu">Menu</button>
      <div v-if="menu" class="choices">
        <button aria-haspopup="dialog" @click="((menu = false), emit('openMenu'))">
          Main menu
        </button>
        <button aria-haspopup="dialog" @click="((menu = false), emit('openMenu', 'new'))">
          New game
        </button>
        <button @click="((menu = false), emit('saveFile'))">Save to file</button>
        <button @click="((menu = false), picker?.click())">Load from file</button>
        <button
          :class="{ fresh: menuState.novelties }"
          aria-haspopup="dialog"
          @click="((menu = false), emit('seeLocomotives'))"
        >
          Locomotives{{ menuState.novelties ? ' · ' + menuState.novelties + ' new' : '' }}
        </button>
        <button aria-haspopup="dialog" @click="((menu = false), emit('handbook', 'map'))">
          Icon guide
        </button>
        <button aria-haspopup="dialog" @click="((menu = false), emit('handbook', ''))">
          Handbook
        </button>
        <button title="Sound on or off (M)" @click="emit('mute')">
          {{ menuState.quiet ? 'Sound off' : 'Sound on' }}
        </button>
        <label
          >Map
          <select v-model="nextMap" class="scenario">
            <option v-for="s in scenarios" :value="s.id">
              {{ s.title }}{{ s.terrain ? '' : ` · ${s.towns.length} towns` }}
            </option>
          </select></label
        >
        <button v-if="nextMap !== mapId" @click="emit('switchMap')">
          Open map
        </button>
        <p>
          {{
            menuState.elsewhere
              ? 'Autosave off · open in another tab'
              : menuState.saved
                ? 'Autosaves in this browser'
                : 'Autosave off · existing save unavailable'
          }}
        </p>
      </div>
    </div>
    <div class="tools" :class="{ away: nav.page }">
      <div class="view" role="group" aria-label="Build">
      <button
        :class="{ on: view.inspecting }"
        :aria-pressed="view.inspecting"
        @click="emit('show', 'inspect')"
      >
        Inspect
      </button>
      <button
        v-for="(name, id) in view.tools"
        :key="id"
        :class="{ on: view.surveying && (view.tool === id || (view.removing && id === 'track')) }"
        :aria-pressed="view.surveying && (view.tool === id || (view.removing && id === 'track'))"
        @click="emit('build', id)"
      >
        {{ name }}
      </button>
      <button
        class="signals"
        :class="{ on: view.tab === 'signals' }"
        :aria-pressed="view.tab === 'signals'"
        :title="
          state.dispatcher
            ? 'Signals are on. Trains wait at red signals'
            : 'Signals are off. Trains pass without them'
        "
        @click="emit('show', 'signals')"
      >
        Signals
      </button>
      </div>
      <div class="view" role="group" aria-label="View">
      <button :class="{ on: grid }" :aria-pressed="grid" @click="grid = !grid">
        Grid
      </button>
      <button
        :class="{ on: view.loads }"
        :aria-pressed="view.loads"
        title="Draw what waits at each of your stations"
        @click="emit('showLoads')"
      >
        Loads
      </button>
      <button
        :class="{ on: view.resources }"
        :aria-pressed="view.resources"
        title="Mark what every place makes and buys"
        @click="emit('showResources')"
      >
        Resources
      </button>
      <select
        aria-label="Highlight freight"
        :value="view.inspecting ? (view.cargo ?? '') : ''"
        @change="
          emit(
            'inspectCargo',
            (($event.target as HTMLSelectElement).value as Cargo) || null,
          )
        "
      >
        <option value="">All freight</option>
        <option v-for="c in traded" :value="c">{{ called(c) }}</option>
      </select>
      <span class="zoom" role="group" aria-label="Map zoom">
        <button aria-label="Zoom out" title="Zoom out" @click="emit('zoomOut')">
          −
        </button>
        <button aria-label="Zoom in" title="Zoom in" @click="emit('zoomIn')">
          +
        </button>
        <button @click="emit('showAll')">Whole map</button>
      </span>
      </div>
    </div>
    <input
      ref="picker"
      type="file"
      accept=".json,application/json"
      hidden
      @change="emit('loadFile', $event.target as HTMLInputElement)"
    />
  </header>
</template>
