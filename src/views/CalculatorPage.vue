<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAuth } from '../composables/useAuth'

type HistoryItem = {
  op: 'add' | 'substract' | 'multiply' | 'divide'
  a: number
  b: number
  result: number
  at: string
}

const apiBase = ref(import.meta.env.VITE_API_BASE ?? '/api')
const { auth, isAuthed } = useAuth()

const calcLoading = ref(false)
const calcError = ref('')
const calcResult = ref<number | null>(null)
const calcForm = ref({ a: '', b: '', op: 'add' as HistoryItem['op'] })
const history = ref<HistoryItem[]>([])

const rawA = computed(() => String(calcForm.value.a ?? '').trim())
const rawB = computed(() => String(calcForm.value.b ?? '').trim())
const parsedA = computed(() => Number(rawA.value))
const parsedB = computed(() => Number(rawB.value))

const canCompute = computed(() => {
  const hasA = rawA.value.length > 0
  const hasB = rawB.value.length > 0
  const validA = Number.isFinite(parsedA.value)
  const validB = Number.isFinite(parsedB.value)
  return hasA && hasB && validA && validB
})

const opLabels: Record<HistoryItem['op'], string> = {
  add: 'Add',
  substract: 'Subtract',
  multiply: 'Multiply',
  divide: 'Divide',
}

const opSymbols: Record<HistoryItem['op'], string> = {
  add: '+',
  substract: '-',
  multiply: 'x',
  divide: '/',
}

async function readJsonSafe(res: Response) {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    return {}
  }
}

function validateInputs(op: HistoryItem['op']) {
  if (!rawA.value || !rawB.value) {
    return 'Enter valid numbers for a and b.'
  }
  if (!Number.isFinite(parsedA.value) || !Number.isFinite(parsedB.value)) {
    return 'Enter valid numbers for a and b.'
  }
  if (op === 'divide' && parsedB.value === 0) {
    return 'Division by zero is not allowed.'
  }
  return ''
}

const opEndpoints: Record<HistoryItem['op'], string> = {
  add: 'add',
  substract: 'substract',
  multiply: 'multiply',
  divide: 'divide',
}

async function runCalculation(op: HistoryItem['op']) {
  calcError.value = ''
  calcResult.value = null
  const validationMessage = validateInputs(op)
  if (validationMessage) {
    calcError.value = validationMessage
    return
  }
  if (!auth.value.token) {
    calcError.value = 'Login required to access secured math endpoints.'
    return
  }
  calcLoading.value = true
  try {
    const params = new URLSearchParams({
      a: String(parsedA.value),
      b: String(parsedB.value),
    })
    const res = await fetch(`${apiBase.value}/${opEndpoints[op]}?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${auth.value.token}`,
      },
    })
    const data = await readJsonSafe(res)
    if (!res.ok) {
      throw new Error(data?.message ?? 'Calculation failed')
    }
    calcResult.value = data.result
    history.value.unshift({
      op,
      a: parsedA.value,
      b: parsedB.value,
      result: data.result,
      at: new Date().toLocaleTimeString(),
    })
  } catch (error) {
    calcError.value = error instanceof Error ? error.message : 'Calculation failed'
  } finally {
    calcLoading.value = false
  }
}

</script>

<template>
  <section class="panel calc-panel">
    <div class="panel-header">
      <h2>Calculator</h2>
      <p>Authorized math operations with the JWT guard.</p>
    </div>
    <div class="calc-grid">
      <div class="calc-inputs">
        <label class="input-label" for="calcA">Value a</label>
        <input
          id="calcA"
          v-model="calcForm.a"
          type="number"
          inputmode="decimal"
          class="text-input"
          placeholder="12"
        />
        <label class="input-label" for="calcB">Value b</label>
        <input
          id="calcB"
          v-model="calcForm.b"
          type="number"
          inputmode="decimal"
          class="text-input"
          placeholder="4"
        />
        <label class="input-label">Operation</label>
        <div class="op-buttons">
          <button
            v-for="op in Object.keys(opLabels)"
            :key="op"
            class="op-btn"
            :class="calcForm.op === op ? 'is-active' : ''"
            type="button"
            @click="calcForm.op = op as HistoryItem['op']"
          >
            {{ opLabels[op as HistoryItem['op']] }}
          </button>
        </div>
        <button
          class="primary-btn"
          type="button"
          :disabled="calcLoading || !canCompute"
          @click="runCalculation(calcForm.op)"
        >
          {{ calcLoading ? 'Calculating...' : 'Run calculation' }}
        </button>
        <p v-if="calcError" class="status error">{{ calcError }}</p>
      </div>
      <div class="calc-output">
        <div class="result-card">
          <p class="result-label">Result</p>
          <p class="result-value">
            {{ calcResult === null ? '--' : calcResult }}
          </p>
          <p class="result-meta" v-if="calcResult !== null">
            {{ calcForm.a }} {{ opSymbols[calcForm.op] }} {{ calcForm.b }}
          </p>
          <p class="result-meta" v-else>Awaiting input</p>
        </div>
        <div class="history">
          <div class="history-header">
            <h3>Recent activity</h3>
            <span>{{ history.length }} items</span>
          </div>
          <ul>
            <li v-for="item in history" :key="`${item.at}-${item.result}`">
              <span class="history-op">{{ opLabels[item.op] }}</span>
              <span class="history-detail">{{ item.a }} {{ opSymbols[item.op] }} {{ item.b }}</span>
              <span class="history-result">{{ item.result }}</span>
              <span class="history-time">{{ item.at }}</span>
            </li>
          </ul>
          <p v-if="!history.length" class="helper-text">No calculations yet.</p>
        </div>
      </div>
    </div>
  </section>
</template>
