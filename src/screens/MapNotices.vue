<script setup lang="ts">
// The notices over the map, each with what it says and what it asks.
import Notices from './Notices.vue'
import PeriodCard from './PeriodCard.vue'
import { useNoticeList } from './notices.ts'
import { useUi } from './ui.ts'
import { profile } from '../engines/locomotives'
import { noticeSpeeds, type NoticeSpeed } from '../rules/arrivals'
import type { PeriodNews } from '../rules/periodcard'
import { desks } from '../rules/press'
import { titleOf } from '../rules/trains'

defineProps<{
  // Where they lie over the map, or null to leave them in the page.
  over: HTMLElement | null
  // The kinds of news wanted in the newspaper.
  wanted: Record<string, boolean>
  // When the railway was sent to another device, or ''.
  carried: string
  dated: (second: number) => string
  currency: string
  region: boolean
}>()
defineEmits<{ bringBack: []; goOn: []; show: [next: 'books' | 'shares'] }>()
const arrivals = defineModel<NoticeSpeed>('arrivals', { required: true })
const periodCard = defineModel<PeriodNews | null>('periodCard', { required: true })
const { sim, state, money, towns, openTrain, viewSignal } = useUi()
const { noticed, novelties, seeNovelty, meet, famous, christen, priorityCars, jam } =
  useNoticeList()
</script>

<template>
  <Notices :items="noticed" :over="over">
    <template #carried>
      <div v-if="carried && !state.ending" class="novelty" role="status">
        <b>Sent to another device</b>
        <p>
          This railway was sent in {{ carried }}. If you went on with it
          there, bring it back before you play here.
        </p>
        <button @click="$emit('bringBack')">Bring it back</button>
        <button @click="$emit('goOn')">Go on here</button>
      </div>
    </template>
    <template #news>
      <div v-if="state.news" class="novelty">
        <b>{{ dated(state.news.second) }}</b>
        <p>{{ state.news.text }}</p>
      <details>
        <summary>Earlier news</summary>
        <p v-for="{ second, text } in state.papers">
          <b>{{ dated(second) }}.</b> {{ text }}
        </p>
        <p v-if="!state.papers.length">No earlier news.</p>
        <fieldset class="desks">
          <legend>Newspapers on the map</legend>
          <label v-for="(name, desk) in desks" :key="desk">
            <input v-model="wanted[desk]" type="checkbox" /> {{ name }}
          </label>
        </fieldset>
        <fieldset class="desks">
          <legend>Arrival notices</legend>
          <label v-for="s in noticeSpeeds" :key="s">
            <input v-model="arrivals" type="radio" :value="s" />
            {{ s[0].toUpperCase() + s.slice(1) }}
          </label>
        </fieldset>
      </details>
      </div>
    </template>
    <template #period>
      <PeriodCard
        v-if="periodCard && !state.ending"
        :news="periodCard"
        :money="money"
        :currency="currency"
        @train="openTrain"
        @books="$emit('show', 'books')"
        @shares="$emit('show', 'shares')"
        @close="periodCard = null"
      />
    </template>
    <template #novelty>
      <div
        v-if="novelties.length && !state.ending"
        class="novelty"
        role="status"
      >
        <b>{{
          novelties.length > 1 ? 'New locomotives on sale' : 'New locomotive on sale'
        }}</b>
        <template v-for="(e, i) in novelties" :key="e.id">
          <p>{{ e.name }} · {{ profile(e.id).role }} · {{ money(e.price) }}</p>
          <button @click="seeNovelty(e.id)">Have a look</button>
          <button v-if="i === novelties.length - 1" @click="meet(true)">
            Not now
          </button>
        </template>
      </div>
    </template>
    <template #famous>
      <div v-if="famous && !state.ending" class="novelty" role="status">
        <b>{{ titleOf(famous) }} set a speed record</b>
        <p>It has earned a {{ famous.name ? 'new name' : 'name' }}.</p>
        <button @click="openTrain(famous.id)">Name this train</button>
        <button @click="christen(famous.id, '')">
          {{ famous.name ? 'Keep its name' : 'Not now' }}
        </button>
      </div>
    </template>
    <template #priority>
      <div v-if="state.priority" class="novelty" role="status">
        <b>Priority shipment · {{ money(sim.fee(state)) }}</b>
        <p>
          {{ towns[state.priority.from].name }} (P) →
          {{ towns[state.priority.to].name }} (D). The fee falls until it
          is delivered. Any train with a {{ priorityCars }} picks it up
          when it stops at
          {{
            towns
              .filter((_, i) => state.priority!.stocked[i])
              .map((town) => town.name)
              .join(' or ')
          }}.
        </p>
      </div>
    </template>
    <template #jam>
      <div v-if="jam" class="novelty" role="status">
        <b>Trains are stuck</b>
        <p>
          They wait {{ jam.place }}, going {{ jam.way }}.
          {{
            jam.block.double
              ? 'Both tracks ahead are busy. Divide the block with a signal tower, or run fewer trains.'
              : 'The block ahead has one track, so one train at a time. Lay a second track, divide it with a signal tower, or run fewer trains.'
          }}
          {{
            jam.others
              ? `Trains are also stuck at ${jam.others} other ${jam.others === 1 ? 'signal' : 'signals'}${region ? '. The whole map shows those lines as red dashes.' : '.'}`
              : ''
          }}
        </p>
        <button @click="viewSignal(jam.p)">Show this signal</button>
      </div>
    </template>
  </Notices>
</template>
