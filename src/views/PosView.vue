<template>
  <div class="flex gap-4 h-[calc(100vh-8rem)]">
    <!-- Product grid -->
    <div class="flex-1 flex flex-col gap-3 min-w-0">
      <!-- Search + category filter -->
      <div class="flex gap-2">
        <IconField class="flex-1">
          <InputIcon class="pi pi-search" />
          <InputText v-model="search" placeholder="Buscar producto..." fluid />
        </IconField>
      </div>

      <!-- Category tabs -->
      <div class="flex gap-2 overflow-x-auto pb-1 shrink-0">
        <button
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all border"
          :class="selectedCategory === null
            ? 'bg-brand-600 text-white border-brand-600'
            : 'bg-white text-surface-600 border-surface-200 hover:border-brand-300'"
          @click="selectedCategory = null"
        >
          Todos
        </button>
        <button
          v-for="cat in categoryStore.categories"
          :key="cat._id"
          class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all border"
          :class="selectedCategory === cat._id
            ? 'text-white border-transparent'
            : 'bg-white text-surface-600 border-surface-200 hover:border-brand-300'"
          :style="selectedCategory === cat._id ? { backgroundColor: cat.color, borderColor: cat.color } : {}"
          @click="selectedCategory = cat._id"
        >
          <i :class="['pi', cat.icon, 'text-xs']"></i>
          {{ cat.name }}
        </button>
      </div>

      <!-- Product grid -->
      <div v-if="productStore.loading" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <Skeleton v-for="i in 8" :key="i" height="8rem" border-radius="0.75rem" />
      </div>
      <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 overflow-y-auto pr-1">
        <div
          v-for="product in filteredProducts"
          :key="product._id"
          class="product-tile mt-3"
          :class="{ 'out-of-stock': product.stock <= 0 }"
          @click="addToCart(product)"
        >
          <div class="w-full aspect-square bg-surface-50 rounded-lg flex items-center justify-center mb-2">
            <i
              v-if="product.categoryId"
              :class="['pi', product.categoryId.icon, 'text-3xl']"
              :style="{ color: product.categoryId.color }"
            ></i>
            <i v-else class="pi pi-box text-3xl text-surface-300"></i>
            <img v-if="product.imageUrl" :src="product.imageUrl" alt="Imagen del producto" class="w-full h-full object-cover rounded-lg" />
          </div>
          <p class="text-xs font-medium text-surface-800 truncate">{{ product.name }}</p>
          <p class="text-sm font-bold text-brand-600 mt-0.5">S/ {{ product.price?.toFixed(2) }}</p>
          <div class="flex items-center justify-between mt-0.5">
            <p class="text-xs text-surface-400">Stock: {{ product.stock }}</p>
            <span
              v-if="product.categoryId"
              class="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
              :style="{ backgroundColor: product.categoryId.color + '20', color: product.categoryId.color }"
            >
              {{ product.categoryId.name }}
            </span>
          </div>
        </div>
        <div v-if="!filteredProducts.length" class="col-span-full text-center py-12 text-surface-400">
          <i class="pi pi-search text-3xl mb-2"></i>
          <p>No se encontraron productos</p>
        </div>
      </div>
    </div>

    <!-- Cart panel -->
    <div class="w-80 xl:w-96 bg-white rounded-2xl shadow-card border border-surface-100 flex flex-col shrink-0">
      <!-- Header -->
      <div class="p-4 border-b border-surface-100 flex items-center justify-between">
        <h2 class="font-display font-semibold text-surface-800">Orden actual</h2>
        <Button v-if="cart.length" icon="pi pi-trash" text rounded severity="danger" size="small" @click="clearCart" v-tooltip.top="'Limpiar'" />
      </div>

      <!-- Items -->
      <div class="flex-1 overflow-y-auto p-4 space-y-2">
        <div v-if="!cart.length" class="h-full flex flex-col items-center justify-center text-surface-300">
          <i class="pi pi-shopping-cart text-5xl mb-3"></i>
          <p class="text-sm">Selecciona productos</p>
        </div>
        <div v-for="(item, idx) in cart" :key="item._id" class="flex items-center gap-2 p-2 rounded-xl hover:bg-surface-50">
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-surface-800 truncate">{{ item.name }}</p>
            <p class="text-xs text-surface-400">S/ {{ item.price?.toFixed(2) }} c/u</p>
          </div>
          <div class="flex items-center gap-0.5">
            <Button icon="pi pi-minus" text rounded size="small" class="!w-6 !h-6" @click="decrement(idx)" />
            <span class="w-6 text-center text-sm font-semibold">{{ item.quantity }}</span>
            <Button icon="pi pi-plus" text rounded size="small" class="!w-6 !h-6" @click="increment(idx, item)" />
          </div>
          <p class="text-sm font-bold text-surface-900 w-14 text-right">S/ {{ (item.price * item.quantity).toFixed(2) }}</p>
        </div>
      </div>

      <!-- Totals + payment -->
      <div class="border-t border-surface-100 p-4 space-y-3">
        <div class="flex justify-between text-sm text-surface-600">
          <span>Subtotal</span><span>S/ {{ subtotal.toFixed(2) }}</span>
        </div>
        <div class="flex justify-between font-display font-bold text-lg text-surface-900 border-t border-surface-100 pt-2">
          <span>Total</span><span class="text-brand-600">S/ {{ subtotal.toFixed(2) }}</span>
        </div>

        <!-- Multi-payment section -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <p class="text-xs font-medium text-surface-500 uppercase tracking-wider">Pagos</p>
            <Button icon="pi pi-plus" text size="small" label="Agregar" class="!text-xs !p-1" @click="addPaymentLine" :disabled="remainingAmount <= 0" />
          </div>

          <div v-for="(line, idx) in paymentLines" :key="idx" class="flex gap-2 items-center">
            <Select
              v-model="line.methodId"
              :options="pmStore.methods"
              option-label="name"
              option-value="_id"
              placeholder="Método"
              class="flex-1 !text-sm"
              size="small"
            >
              <template #option="{ option }">
                <div class="flex items-center gap-2">
                  <i :class="['pi', option.icon]" :style="{ color: option.color }"></i>
                  <span>{{ option.name }}</span>
                </div>
              </template>
            </Select>
            <InputNumber
              v-model="line.amount"
              mode="decimal"
              :min="0"
              :max-fraction-digits="2"
              placeholder="0.00"
              class="w-24 !text-sm"
              size="small"
              fluid
            />
            <Button
              v-if="paymentLines.length > 1"
              icon="pi pi-times"
              text rounded size="small"
              severity="danger"
              class="!w-6 !h-6 shrink-0"
              @click="paymentLines.splice(idx, 1)"
            />
          </div>

          <!-- Payment summary -->
          <div class="bg-surface-50 rounded-xl p-2.5 space-y-1 text-xs">
            <div class="flex justify-between text-surface-600">
              <span>Total pagado</span>
              <span :class="totalPaid >= subtotal ? 'text-emerald-600 font-semibold' : 'text-red-500'">
                S/ {{ totalPaid.toFixed(2) }}
              </span>
            </div>
            <div v-if="totalPaid > subtotal" class="flex justify-between text-emerald-600 font-semibold">
              <span>Vuelto</span>
              <span>S/ {{ (totalPaid - subtotal).toFixed(2) }}</span>
            </div>
            <div v-else-if="remainingAmount > 0" class="flex justify-between text-red-500">
              <span>Falta</span>
              <span>S/ {{ remainingAmount.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <Button
          label="Cobrar"
          icon="pi pi-check"
          :disabled="!cart.length || !cashStore.session || !canProceed"
          :loading="processing"
          fluid
          @click="processSale"
        />
        <p v-if="!cashStore.session" class="text-xs text-red-500 text-center">
          <i class="pi pi-exclamation-triangle mr-1"></i>Debes abrir caja primero
        </p>
      </div>
    </div>
  </div>

  <!-- Success dialog -->
  <Dialog v-model:visible="showSuccess" modal header="¡Venta realizada!" :style="{ width: '22rem' }" :closable="false">
    <div class="text-center py-4 space-y-3">
      <div class="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
        <i class="pi pi-check-circle text-emerald-500 text-3xl"></i>
      </div>
      <div>
        <p class="font-semibold text-surface-800">Ticket {{ lastSale?.ticketNumber }}</p>
        <p class="text-2xl font-display font-bold text-brand-600">S/ {{ lastSale?.total?.toFixed(2) }}</p>
      </div>
      <div v-if="lastSale?.change > 0" class="bg-emerald-50 rounded-xl p-3">
        <p class="text-sm text-emerald-700 font-medium">Vuelto: <span class="font-bold">S/ {{ lastSale.change.toFixed(2) }}</span></p>
      </div>
      <div class="space-y-1 text-sm text-surface-600">
        <div v-for="p in lastSale?.payments" :key="p.methodName" class="flex justify-between">
          <span>{{ p.methodName }}</span>
          <span class="font-medium">S/ {{ p.amount.toFixed(2) }}</span>
        </div>
      </div>
    </div>
    <template #footer>
      <Button label="Nueva venta" icon="pi pi-refresh" fluid @click="showSuccess = false" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useProductStore } from '@/stores/products'
import { useSaleStore } from '@/stores/sales'
import { useCashStore } from '@/stores/cash'
import { useCategoryStore } from '@/stores/categories'
import { usePaymentMethodStore } from '@/stores/paymentMethods'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import Select from 'primevue/select'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Skeleton from 'primevue/skeleton'

const toast         = useToast()
const productStore  = useProductStore()
const saleStore     = useSaleStore()
const cashStore     = useCashStore()
const categoryStore = useCategoryStore()
const pmStore       = usePaymentMethodStore()

const search           = ref('')
const selectedCategory = ref(null)
const cart             = ref([])
const processing       = ref(false)
const showSuccess      = ref(false)
const lastSale         = ref(null)
const paymentLines     = ref([{ methodId: null, amount: 0 }])

// ── Computed ──────────────────────────────────────
const filteredProducts = computed(() => {
  let list = productStore.products
  if (selectedCategory.value) {
    list = list.filter(p => p.categoryId?._id === selectedCategory.value)
  }
  if (search.value) {
    list = list.filter(p => p.name.toLowerCase().includes(search.value.toLowerCase()))
  }
  return list
})

const subtotal = computed(() =>
  cart.value.reduce((sum, i) => sum + i.price * i.quantity, 0)
)

const totalPaid = computed(() =>
  paymentLines.value.reduce((sum, l) => sum + (l.amount || 0), 0)
)

const remainingAmount = computed(() =>
  Math.max(0, +(subtotal.value - totalPaid.value).toFixed(2))
)

const canProceed = computed(() =>
  paymentLines.value.length > 0 &&
  paymentLines.value.every(l => l.methodId && l.amount > 0) &&
  totalPaid.value >= subtotal.value
)

// ── Cart methods ──────────────────────────────────
function addToCart(product) {
  const existing = cart.value.find(i => i._id === product._id)
  if (existing) {
    if (existing.quantity >= product.stock) {
      toast.add({ severity: 'warn', summary: 'Sin stock', detail: 'No hay más unidades', life: 2000 })
      return
    }
    existing.quantity++
  } else {
    cart.value.push({ ...product, quantity: 1 })
  }
  // Auto-fill first payment line with exact amount
  if (paymentLines.value.length === 1) {
    paymentLines.value[0].amount = +subtotal.value.toFixed(2)
  }
}

function increment(idx, item) {
  const product = productStore.products.find(p => p._id === item._id)
  if (cart.value[idx].quantity >= (product?.stock || 0)) return
  cart.value[idx].quantity++
  autoFillSinglePayment()
}

function decrement(idx) {
  if (cart.value[idx].quantity <= 1) cart.value.splice(idx, 1)
  else cart.value[idx].quantity--
  autoFillSinglePayment()
}

function clearCart() {
  cart.value = []
  paymentLines.value = [{ methodId: pmStore.methods[0]?._id || null, amount: 0 }]
}

function autoFillSinglePayment() {
  if (paymentLines.value.length === 1) {
    paymentLines.value[0].amount = +subtotal.value.toFixed(2)
  }
}

function addPaymentLine() {
  paymentLines.value.push({ methodId: null, amount: +remainingAmount.value.toFixed(2) })
}

// ── Process sale ──────────────────────────────────
async function processSale() {
  if (!canProceed.value || !cashStore.session) return
  processing.value = true
  try {
    const payload = {
      items:    cart.value.map(i => ({ productId: i._id, quantity: i.quantity })),
      payments: paymentLines.value.map(l => ({ methodId: l.methodId, amount: l.amount }))
    }
    const sale = await saleStore.createSale(payload)
    lastSale.value    = sale
    cart.value        = []
    paymentLines.value = [{ methodId: pmStore.methods[0]?._id || null, amount: 0 }]
    showSuccess.value = true
    await productStore.fetchAll()
  } catch (err) {
    toast.add({ severity: 'error', summary: 'Error', detail: err.response?.data?.message || 'No se pudo procesar', life: 4000 })
  } finally {
    processing.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    productStore.fetchAll(),
    categoryStore.fetchAll(),
    pmStore.fetchAll()
  ])
  // Default first payment method
  if (pmStore.methods.length) {
    paymentLines.value[0].methodId = pmStore.methods[0]._id
  }
})
</script>