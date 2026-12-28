<script setup lang="ts">
// The Trains page: the list of trains or of shipments, and beside it the train
// chosen or the one being planned.
import Locomotive from '../engines/Locomotive.vue'
import { engineModel } from '../engines/engines'
import { profile } from '../engines/locomotives'
import type { Train } from '../rules/trains'
import { speeds } from '../rules/units'
import { usePlan } from './planning.ts'
import RouteEditor from './RouteEditor.vue'
import ShipList from './ShipList.vue'
import Stepper from './Stepper.vue'
import TrainDetail from './TrainDetail.vue'
import TrainList from './TrainList.vue'
import { useUi } from './ui.ts'

defineProps<{
  // Where to begin, from the industries on this map.
  hint: string
  // The chosen train, and the one whose page is open.
  selected?: Train
  shown?: number
  // The clock, for the drawing of the train.
  time: number
}>()
defineEmits<{
  // What has just come up is to be read from the top.
  reveal: []
  compare: []
  step: [step: number]
  retired: [id: number]
}>()
const { sim, state, money, towns, areas, groups, shop, traded } = useUi()
const { status, consist, say, openTrain, viewTrain } = useUi()
const {
  plan,
  planType,
  engine,
  edited,
  changing,
  offer,
  ship,
  drafting,
  deep,
  stopPlanning,
  planAnother,
  pickStops,
  editTrains,
  another,
  replaceAll,
  buy,
} = usePlan()
</script>

<template>
  <div class="split" :class="{ deep }">
    <div class="pane list">
      <template v-if="drafting && !edited && !state.ending">
        <p v-if="state.trains.length">
          <button @click="stopPlanning">‹ All trains</button>
        </p>
        <p v-else-if="plan.length" class="tip">
          Your first train is ready to plan. {{ hint }} Choose a shipment,
          then review the stops and buy the train.
        </p>
        <p v-if="plan.length" class="narrow">
          <button @click="((deep = true), $emit('reveal'))">
            Review the train planned ›
          </button>
        </p>
        <ShipList
          :sim="sim"
          :state="state"
          :engine="engine"
          :areas="areas"
          @ship="ship"
        />
      </template>
      <template v-else-if="state.trains.length">
        <p v-if="!state.ending" class="above">
          <button @click="planAnother">Plan a train</button>
        </p>
        <TrainList
          :sim="sim"
          :state="state"
          :groups="groups"
          :shop="shop"
          :selected="shown"
          :money="money"
          :status="status"
          :consist="consist"
          @view="openTrain"
          @locate="viewTrain"
          @edit="editTrains"
          @another="another"
          @replace="replaceAll"
        />
      </template>
    </div>
    <div class="pane detail">
      <p class="narrow">
        <button @click="deep = false">
          ‹ {{ drafting && !edited ? 'What to ship' : 'All trains' }}
        </button>
      </p>
      <p v-if="state.ending">The game is over, and your trains have stopped.</p>
      <template v-else-if="drafting">
        <h2 id="dispatch">
          {{
            changing.length > 1
              ? 'Change ' + changing.length + ' trains'
              : edited
                ? 'Change train ' + edited.id
                : 'Dispatch a train'
          }}
        </h2>
        <template v-if="plan.length">
          <template v-if="!edited">
            <label for="engine">Engine</label>
            <select id="engine" v-model="engine" @change="say('')">
              <option v-for="m in shop" :value="m.id">
                {{ m.name }} · {{ money(m.price) }} · {{ profile(m.id).role }}
              </option>
            </select>
            <button class="guide-link preview" @click="$emit('compare')">
              <Locomotive :id="engine" />
              <span
                >{{ speeds(engineModel(engine)!) }}<br /><b>Compare locomotives</b></span
              >
            </button>
          </template>
          <RouteEditor
            v-model="plan"
            v-model:type="planType"
            :sim="sim"
            :state="state"
            :engine="edited?.engine ?? engine"
            :train="edited"
            :cargos="['Passengers', 'Mail', ...traded]"
          />
          <p>
            Cars are free, but each one slows the train. Trains stand at every
            stop, and longer when their cars change.
          </p>
          <p><button @click="pickStops">Choose stops on the map</button></p>
          <p v-if="!edited && !offer.error">
            Built at the {{ towns[sim.startingShop(state, plan)].name }} engine
            shop.
          </p>
          <p v-if="offer.error" role="alert">{{ offer.error }}</p>
          <button
            class="buy dispatching"
            :disabled="!!offer.error"
            @click="buy"
          >
            {{
              edited
                ? 'Change route'
                : 'Buy & dispatch · ' + money(offer.price)
            }}
          </button>
          <p v-if="edited">
            Loads the new route cannot deliver are lost.
            <button @click="stopPlanning">Cancel</button>
          </p>
        </template>
        <p v-else>Build a line between two places to start running trains.</p>
      </template>
      <template v-else-if="selected">
        <Stepper
          what="train"
          :only="state.trains.length < 2"
          @step="$emit('step', $event)"
        >
          Train № {{ selected.id }} ·
          {{ state.trains.indexOf(selected) + 1 }} of
          {{ state.trains.length }}
        </Stepper>
        <TrainDetail :train="selected" :time="time" @retired="$emit('retired', $event)" />
      </template>
    </div>
  </div>
</template>
