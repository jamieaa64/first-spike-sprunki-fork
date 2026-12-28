<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue'
import qrcode from 'qrcode-generator'
import { collect, leave, link, linked, plain, spaced } from '../saving/carry'

const props = defineProps<{
  // The railway on this device, unless it has none worth sending.
  sending: { about: string; data: () => string } | null
  // What a railway is, in a few words. Throws when it cannot be opened here.
  describe: (data: string) => string
}>()
const emit = defineEmits<{
  sent: []
  receive: [data: string, code: string]
  back: []
}>()

const code = ref('')
const typed = ref('')
const found = shallowRef<{ about: string; data: string; code: string }>()
const busy = ref(false)
const trouble = ref('')
const unreached =
  'The code service cannot be reached. Check the connection and try again, or use Save to file.'

const picture = computed(() => {
  const qr = qrcode(0, 'M')
  qr.addData(link(code.value, location.href))
  qr.make()
  const n = qr.getModuleCount()
  let path = ''
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (qr.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`
  // The empty edge is part of the code: cameras look for it.
  return { box: `-4 -4 ${n + 8} ${n + 8}`, path }
})

async function send() {
  busy.value = true
  trouble.value = ''
  try {
    code.value = await leave(props.sending!.data())
    emit('sent')
  } catch {
    trouble.value = unreached
  }
  busy.value = false
}
async function find() {
  busy.value = true
  trouble.value = ''
  found.value = undefined
  const wanted = plain(typed.value)
  let data: string | null = null
  try {
    data = await collect(wanted)
    if (!data)
      trouble.value =
        'There is no railway under this code. It may be mistyped, used or too old. Make a new one on the other device.'
  } catch {
    trouble.value = unreached
  }
  if (data)
    try {
      found.value = { about: props.describe(data), data, code: wanted }
    } catch {
      trouble.value =
        'This railway was made by another version of the game. Reload the page on both devices and try again.'
    }
  busy.value = false
}
onMounted(() => {
  const wanted = linked(location.hash)
  if (!wanted) return
  history.replaceState(null, '', location.pathname + location.search)
  typed.value = spaced(wanted)
  find()
})
</script>
<template>
  <h2>Continue on another device</h2>
  <div v-if="code" class="ticket">
    <svg :viewBox="picture.box" role="img" aria-label="Picture of the code, for a camera">
      <path :d="picture.path" />
    </svg>
    <div>
      <b role="status">{{ spaced(code) }}</b>
      <p>
        Point the other device's camera at the picture. Or open the game there,
        find this page in its menu and type the code. It works once, within 15
        minutes.
      </p>
    </div>
  </div>
  <template v-else>
    <button v-if="sending" :disabled="busy" @click="send">
      Send this railway<br /><small>{{ sending.about }}</small>
    </button>
    <form @submit.prevent="find">
      <label
        >Code<input
          v-model="typed"
          placeholder="From the other device"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          maxlength="12"
          required
      /></label>
      <button :disabled="busy">Look it up</button>
    </form>
    <button v-if="found" class="found" @click="emit('receive', found.data, found.code)">
      Open it here<br /><small>{{ found.about }}</small>
    </button>
  </template>
  <p role="alert">{{ trouble }}</p>
  <p v-if="!code">
    Sending puts a copy of the railway online. It is deleted once it is opened
    there, or within two days. The two are separate from then on.
  </p>
  <button @click="emit('back')">Back</button>
</template>
<style>
.ticket {
  display: grid;
  grid-template-columns: 132px 1fr;
  gap: 12px;
  align-items: center;
}
.ticket svg {
  background: #fff;
}
.ticket b {
  font: bold 22px 'Courier New', monospace;
  white-space: nowrap;
}
.panel input:not([type='checkbox']) {
  min-width: 0;
  padding: 6px;
  /* Phones zoom in on smaller text. */
  font: 16px 'Courier New', monospace;
  background: #2b1830;
  color: #ffe7a8;
  border: 1px solid #e8a94c;
}
.panel input::placeholder {
  color: #c9ae86;
  opacity: 1;
}
.panel .found {
  border-color: #ffd15c;
}
.panel button:disabled {
  opacity: 0.6;
}
@media (max-aspect-ratio: 1/1) {
  .ticket {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  }
  .ticket svg {
    width: min(220px, 70vw);
  }
}
</style>
