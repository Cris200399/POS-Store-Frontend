<template>
  <div class="space-y-3">
    <!-- Billetes -->
    <div class="bg-surface-50 rounded-xl p-4">
      <p class="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">Billetes</p>
      <div class="space-y-2">
        <div
          v-for="bill in billDenominations"
          :key="bill"
          class="flex items-center gap-3"
        >
          <!-- Billete visual -->
          <div
            class="w-16 h-8 rounded-md flex items-center justify-center text-xs font-bold text-white shrink-0"
            :style="{ backgroundColor: billColors[bill] }"
          >
            S/ {{ bill }}
          </div>

          <!-- Controles cantidad -->
          <div class="flex items-center gap-1">
            <button
              type="button"
              class="w-7 h-7 rounded-lg bg-white border border-surface-200 flex items-center justify-center text-surface-600 hover:border-brand-400 hover:text-brand-600 transition-colors"
              @click="decrement('bills', bill)"
            >
              <i class="pi pi-minus text-[10px]"></i>
            </button>
            <input
              type="number"
              :value="modelValue.bills[bill]"
              @input="e => set('bills', bill, e.target.value)"
              class="w-12 h-7 text-center text-sm font-semibold border border-surface-200 rounded-lg focus:outline-none focus:border-brand-400 bg-white"
              min="0"
            />
            <button
              type="button"
              class="w-7 h-7 rounded-lg bg-white border border-surface-200 flex items-center justify-center text-surface-600 hover:border-brand-400 hover:text-brand-600 transition-colors"
              @click="increment('bills', bill)"
            >
              <i class="pi pi-plus text-[10px]"></i>
            </button>
          </div>

          <!-- Subtotal -->
          <div class="flex-1 text-right">
            <span class="text-sm font-medium text-surface-700">
              S/ {{ (bill * (modelValue.bills[bill] || 0)).toFixed(2) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Monedas -->
    <div class="bg-surface-50 rounded-xl p-4">
      <p class="text-xs font-semibold text-surface-500 uppercase tracking-wider mb-3">Monedas</p>
      <div class="grid grid-cols-2 gap-2">
        <div
          v-for="coin in coinDenominations"
          :key="coin"
          class="flex items-center gap-2"
        >
          <!-- Moneda visual -->
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
            :style="{ backgroundColor: coinColors[coin] }"
          >
            S/ {{ coin }}
          </div>

          <!-- Input cantidad -->
          <input
            type="number"
            :value="modelValue.coins[coin]"
            @input="e => set('coins', coin, e.target.value)"
            class="w-14 h-8 text-center text-sm font-semibold border border-surface-200 rounded-lg focus:outline-none focus:border-brand-400 bg-white"
            min="0"
          />

          <span class="text-xs text-surface-500 w-16">
            = S/ {{ (coin * (modelValue.coins[coin] || 0)).toFixed(2) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: Object,
    required: true
    // Expected: { bills: { 200: 0, 100: 0, ... }, coins: { 5: 0, ... } }
  }
})

const emit = defineEmits(['update:modelValue'])

const billDenominations = [200, 100, 50, 20, 10]
const coinDenominations = [5, 2, 1, 0.5, 0.2, 0.1]

const billColors = {
  200: '#7c3aed',
  100: '#0ea5e9',
  50:  '#16a34a',
  20:  '#d97706',
  10:  '#64748b'
}

const coinColors = {
  5:   '#ca8a04',
  2:   '#b45309',
  1:   '#92400e',
  0.5: '#78350f',
  0.2: '#5a2d0c',
  0.1: '#451a09'
}

function set(type, denomination, rawValue) {
  const val = Math.max(0, parseInt(rawValue) || 0)
  emit('update:modelValue', {
    ...props.modelValue,
    [type]: { ...props.modelValue[type], [denomination]: val }
  })
}

function increment(type, denomination) {
  set(type, denomination, (props.modelValue[type][denomination] || 0) + 1)
}

function decrement(type, denomination) {
  set(type, denomination, Math.max(0, (props.modelValue[type][denomination] || 0) - 1))
}
</script>