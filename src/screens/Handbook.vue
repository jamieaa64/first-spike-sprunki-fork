<script setup lang="ts">
// The booklet that came in the box: a list of chapters, one of them open, and a
// way to find a word. See handbook.ts.
import { called } from '../rules/iron'
import { computed, nextTick, onMounted, ref } from 'vue'
import { chapters, factsOf, ground, search } from './handbook.ts'
import { icon } from '../map/cargo-icons.ts'
import { tradeOf, type Cargo, type Industry } from '../rules/market.ts'
import { industryArt } from '../map/industry-art'
import { rivalColors } from '../map/map.ts'
import Locomotive from '../engines/Locomotive.vue'
import type { Simulation, State } from '../sim/sim.ts'

// The chapter to open at, or an empty one for the contents.
const props = defineProps<{ sim: Simulation; state: State; chapter: string; industries: Industry[] }>()
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
const page = ref<HTMLElement>()

// The clock is stopped while this is open, so these are read once.
const book = chapters(factsOf(props.sim, props.state))
const found = book.findIndex((c) => c.id === props.chapter)
const at = ref(Math.max(0, found))
const open = computed(() => book[at.value])
// On a narrow screen only one of the two shows.
const reading = ref(found >= 0)
const query = ref('')
const results = computed(() => search(book, query.value))

async function turn(i: number, section = -1) {
  at.value = i
  reading.value = true
  await nextTick()
  const heading =
    section < 0
      ? page.value!.querySelector<HTMLElement>('h3')
      : page.value!.querySelectorAll<HTMLElement>('h4')[section]
  page.value!.scrollTop = 0
  heading!.focus({ preventScroll: true })
  if (section >= 0) heading!.scrollIntoView({ block: 'start' })
}
async function contents() {
  reading.value = false
  await nextTick()
  dialog.value!.querySelector<HTMLElement>('[aria-current]')?.focus()
}
const go = (id: string, section: number) =>
  turn(book.findIndex((c) => c.id === id), section)

// Drawings the map and the panels already use.
const sites = computed(() => {
  const year = props.sim.year(props.state)
  return props.industries.map((site) => ({
    id: site.id,
    name: called(site.name, year),
    trade: called(tradeOf(site), year),
    src: industryArt(site).toDataURL(),
  })).sort((a, b) => a.name.localeCompare(b.name))
})
const sample = book
  .find((c) => c.id === 'industries')!
  .sections[1].table!.rows.find((row) => row[1] !== row[2])
const picture = (cargo: string, frame = false) =>
  icon(cargo as Cargo, frame).toDataURL()
const goodsShown = [
  ...new Set(
    factsOf(props.sim, props.state).raws.map(({ makes }) => makes),
  ),
].slice(0, 6)
const chain = sample && [sample[1], sample[2]]
const engine = props.sim.stock.find((e) => e.year <= props.sim.year(props.state))
  ?.id ?? props.sim.stock[0].id

onMounted(() => {
  dialog.value!.showModal()
  if (found >= 0) page.value!.querySelector<HTMLElement>('h3')!.focus()
})
</script>

<template>
  <dialog
    ref="dialog"
    class="handbook"
    :class="{ reading }"
    aria-labelledby="handbook-title"
    @close="emit('close')"
  >
    <div class="mast">
      <div>
        <small>{{ state.name || 'New railroad' }} · Paused</small>
        <h2 id="handbook-title">Handbook</h2>
      </div>
      <button @click="dialog?.close()">Close</button>
    </div>
    <div class="spread">
      <nav aria-label="Contents">
        <input
          v-model="query"
          type="search"
          aria-label="Find in the handbook"
          placeholder="Find a word"
          autocomplete="off"
        />
        <template v-if="query.trim()">
          <p role="status">
            {{
              results.length
                ? results.length + (results.length === 1 ? ' place' : ' places')
                : 'Nothing found. Try another word.'
            }}
          </p>
          <ul>
            <li v-for="r in results" :key="r.chapter + r.section">
              <button @click="go(r.chapter, r.section)">
                {{ r.heading }}<small>{{ r.title }}</small>
              </button>
            </li>
          </ul>
        </template>
        <ol v-else>
          <li v-for="(c, i) in book" :key="c.id">
            <button
              :aria-current="i === at ? 'true' : undefined"
              @click="turn(i)"
            >
              <b>{{ i + 1 }}</b> {{ c.title }}
            </button>
          </li>
        </ol>
      </nav>
      <article ref="page">
        <button class="back" @click="contents">‹ Contents</button>
        <h3 tabindex="-1">{{ open.title }}</h3>
        <section v-for="s in open.sections" :key="open.id + s.heading">
          <h4 tabindex="-1">{{ s.heading }}</h4>
          <p v-for="t in s.text" :key="t">{{ t }}</p>
          <figure v-if="s.picture">
            <ul v-if="s.picture === 'sites'" class="swatches sites">
              <li v-for="site in sites" :key="site.id">
                <img :src="site.src" alt="" />
                <span><b>{{ site.name }}</b><br />{{ site.trade }}</span>
              </li>
            </ul>
            <ul v-else-if="s.picture === 'land'" class="swatches">
              <li v-for="[name, color, about] in ground" :key="name">
                <i :style="{ background: color }"></i
                ><span><b>{{ name }}.</b> {{ about }}.</span>
              </li>
            </ul>
            <ul v-else-if="s.picture === 'marks'" class="swatches">
              <li
                v-for="m in [
                  { label: 'Town with no station', roof: '', fill: '#e7b74f' },
                  { label: 'Your station', roof: '#ad391d', fill: '#fef6d9' },
                  { label: 'A rival’s station', roof: rivalColors[0], fill: '#fef6d9' },
                ]"
                :key="m.label"
              >
                <svg viewBox="0 0 24 24" class="mark" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" fill="#243c34" />
                  <rect x="5" y="5" width="14" height="14" :fill="m.fill" />
                  <template v-if="m.roof">
                    <rect x="0" y="0" width="24" height="6" :fill="m.roof" />
                    <rect x="9" y="12" width="6" height="7" fill="#623d25" />
                  </template>
                </svg>
                <span>{{ m.label }}</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" class="mark" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" fill="#f0c04a" />
                  <text x="12" y="17" text-anchor="middle">P</text>
                </svg>
                <span>Priority shipment waiting</span>
              </li>
            </ul>
            <div v-else-if="s.picture === 'cargo'" class="icons">
              <span v-for="c in goodsShown" :key="c"
                ><img :src="picture(c)" alt="" /> {{ called(c, sim.year(state)) }}</span
              >
            </div>
            <div v-else-if="s.picture === 'chain' && chain" class="icons">
              <span><img :src="picture(chain[0])" alt="" /> {{ chain[0] }}</span>
              <span aria-hidden="true">→</span>
              <span>{{ sample![0] }}</span>
              <span aria-hidden="true">→</span>
              <span><img :src="picture(chain[1])" alt="" /> {{ chain[1] }}</span>
            </div>
            <svg
              v-else-if="s.picture === 'bridges'"
              viewBox="0 0 330 70"
              role="img"
              aria-label="A wooden trestle, a steel girder bridge and a stone arch bridge"
            >
              <g v-for="x in [0, 115, 230]" :key="x" :transform="`translate(${x})`">
                <rect y="42" width="100" height="24" fill="#5aa9c0" />
                <rect y="18" width="100" height="6" fill="#272e2e" />
              </g>
              <g stroke="#805236" stroke-width="4" fill="none">
                <path d="M12 24v36M36 24v36M60 24v36M84 24v36M12 24l24 36M60 24l24 36" />
              </g>
              <g stroke="#56666f" stroke-width="6" fill="none">
                <path d="M117 30h96M140 24v36M190 24v36M117 24l12 6 12-6 12 6 12-6 12 6 12-6 12 6 12-6" />
              </g>
              <path
                d="M230 24h100v36h-10a15 18 0 0 0-30 0h-10a15 18 0 0 0-30 0h-10z"
                fill="#a89d87"
              />
            </svg>
            <svg
              v-else-if="s.picture === 'reach'"
              viewBox="0 0 330 116"
              role="img"
              aria-label="A depot reaches three squares across, a station five and a terminal seven"
            >
              <g
                v-for="(name, i) in ['Depot', 'Station', 'Terminal']"
                :key="name"
                :transform="`translate(${55 + i * 110} 50)`"
              >
                <rect
                  :x="-(2 * i + 3) * 6"
                  :y="-(2 * i + 3) * 6"
                  :width="(2 * i + 3) * 12"
                  :height="(2 * i + 3) * 12"
                  fill="#2f6fb538"
                  stroke="#2f6fb5"
                />
                <path d="M-50 0h100" stroke="#593b28" stroke-width="3" />
                <rect x="-6" y="-6" width="12" height="12" fill="#fef6d9" stroke="#243c34" />
                <rect x="-7" y="-9" width="14" height="4" fill="#ad391d" />
                <text y="62" text-anchor="middle">{{ name }}</text>
              </g>
            </svg>
            <svg
              v-else-if="s.picture === 'passing'"
              viewBox="0 0 330 70"
              role="img"
              aria-label="Two trains pass where a short stretch of second track leaves the single line"
            >
              <g stroke="#593b28" stroke-width="5" fill="none">
                <path d="M0 40h330M100 40l24-22h82l24 22" />
              </g>
              <rect x="130" y="10" width="46" height="14" fill="#ad391d" />
              <rect x="156" y="33" width="46" height="14" fill="#31559c" />
              <g fill="#4fc06a" stroke="#1c2a24">
                <circle cx="90" cy="56" r="6" />
                <circle cx="240" cy="56" r="6" />
              </g>
            </svg>
            <ul v-else-if="s.picture === 'lamps'" class="swatches">
              <li
                v-for="l in [
                  { label: 'Green: another train may enter', fill: '#4fc06a', bar: false, ring: '#1c2a24' },
                  { label: 'Red with a bar: wait', fill: '#e0402a', bar: true, ring: '#1c2a24' },
                  { label: 'Yellow with a white ring: Proceed set by hand', fill: '#f5c933', bar: false, ring: '#fff' },
                ]"
                :key="l.label"
              >
                <svg viewBox="0 0 24 24" class="mark" aria-hidden="true">
                  <rect width="24" height="24" fill="#8d8160" />
                  <circle cx="12" cy="12" r="8" :fill="l.fill" :stroke="l.ring" stroke-width="2" />
                  <rect v-if="l.bar" x="6" y="10" width="12" height="4" fill="#fff" />
                </svg>
                <span>{{ l.label }}</span>
              </li>
            </ul>
            <Locomotive v-else-if="s.picture === 'engine'" :id="engine" />
          </figure>
          <table v-if="s.table && s.table.rows.length">
            <thead>
              <tr>
                <th v-for="h in s.table.head" :key="h" scope="col">{{ h }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, k) in s.table.rows" :key="k">
                <td v-for="(cell, j) in row" :key="j">{{ cell }}</td>
              </tr>
            </tbody>
          </table>
        </section>
        <div class="leaf">
          <button v-if="at > 0" class="previous" @click="turn(at - 1)">
            ‹ Previous<small>{{ book[at - 1].title }}</small>
          </button>
          <button v-if="at < book.length - 1" class="next" @click="turn(at + 1)">
            Next ›<small>{{ book[at + 1].title }}</small>
          </button>
        </div>
      </article>
    </div>
  </dialog>
</template>

<style scoped>
.handbook {
  width: min(920px, 96vw);
  height: min(760px, 94dvh);
  max-width: none;
  max-height: none;
  padding: 0;
  border: 2px solid #173b32;
  color: #203c33;
  background: #fff9e7;
  overflow: hidden;
}
.handbook[open] {
  display: flex;
  flex-direction: column;
}
.handbook::backdrop {
  background: #102721aa;
}
.mast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #173b32;
  color: #fff4cf;
  padding: 10px 18px;
  border-bottom: 3px solid #bc8648;
}
.mast small {
  color: #eabc73;
}
.mast button {
  border-color: #bfa872;
}
h2 {
  margin: 2px 0 0;
  font-size: 24px;
}
.spread {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 250px minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
}
nav,
article {
  overflow-y: auto;
  overscroll-behavior: contain;
}
/* The page lays its own nav and article out differently. */
nav {
  display: block;
  margin: 0;
  padding: 12px;
  background: #f4e8c8;
  border-right: 3px double #bc8648;
}
nav input {
  width: 100%;
  min-height: 34px;
  padding: 6px 8px;
  font: 16px Arial;
  color: inherit;
  background: #fffdf3;
  border: 1px solid #8a7c58;
}
nav ol,
nav ul {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
}
nav p {
  margin: 10px 0 0;
  font: 14px Arial;
}
nav li button {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 8px;
  width: 100%;
  min-height: 32px;
  padding: 6px 8px;
  text-align: left;
  border: 0;
  border-bottom: 1px solid #d5c190;
  font: 14px Georgia, serif;
}
nav li button b {
  min-width: 1.4em;
  text-align: right;
  color: #8c3a1c;
}
nav li button small {
  flex-basis: 100%;
  font: 12px Arial;
}
nav [aria-current] {
  background: #224439;
  color: #fff4cf;
}
nav [aria-current] b {
  color: #ffd47c;
}
article {
  margin: 0;
  padding: 4px 26px 22px;
  font: 15px/1.5 Arial;
}
h3 {
  font: bold 26px Georgia, serif;
  margin: 14px 0 0;
  padding-bottom: 6px;
  border-bottom: 3px double #bc8648;
}
h4 {
  font: bold 17px Georgia, serif;
  color: #8c3a1c;
  margin: 18px 0 6px;
}
/* Focused only to start a reader off there. */
h3:focus,
h4:focus {
  outline: none;
}
p {
  margin: 0 0 8px;
  max-width: 62ch;
}
figure {
  margin: 10px 0;
}
figure > svg {
  display: block;
  width: 100%;
  max-width: 360px;
  height: auto;
}
svg text {
  font: bold 13px Georgia, serif;
  fill: #203c33;
}
.swatches {
  list-style: none;
  padding: 0;
  margin: 0;
}
.swatches li {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 4px 0;
}
.sites {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 4px 16px;
}
.sites li {
  border-bottom: 1px solid #dacdae;
  padding-bottom: 6px;
  font-size: 14px;
}
.sites img {
  width: 48px;
  height: 48px;
  image-rendering: pixelated;
}
.swatches i {
  flex: none;
  width: 24px;
  height: 24px;
  border: 1px solid #534735;
}
figure .mark {
  flex: none;
  width: 24px;
  height: 24px;
}
.icons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 16px;
}
.icons span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.icons img {
  width: 30px;
  height: 30px;
  image-rendering: pixelated;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin: 8px 0;
  font: 13px/1.4 Arial;
}
th,
td {
  text-align: left;
  vertical-align: top;
  padding: 4px 6px;
  border-bottom: 1px solid #d5c190;
  overflow-wrap: break-word;
}
th {
  border-bottom: 2px solid #bc8648;
}
.leaf {
  display: flex;
  gap: 10px;
  margin-top: 24px;
}
.leaf button {
  text-align: left;
  min-height: 44px;
}
.leaf .next {
  margin-left: auto;
  text-align: right;
}
.leaf small {
  display: block;
  font: 12px Arial;
}
.back {
  display: none;
}
@media (max-width: 700px) {
  .handbook {
    width: 100vw;
    height: 100dvh;
    margin: 0;
    border: 0;
  }
  .spread {
    grid-template-columns: minmax(0, 1fr);
  }
  nav {
    border-right: 0;
  }
  article,
  .reading nav {
    display: none;
  }
  .reading article {
    display: block;
    padding: 8px 14px 20px;
  }
  .back {
    display: inline-block;
    min-height: 40px;
  }
}
@media (max-height: 500px) {
  .handbook {
    height: 96dvh;
  }
  .mast {
    padding: 4px 14px;
  }
  .mast small {
    display: none;
  }
  h2 {
    font-size: 19px;
  }
}
</style>
