<template>
  <div class="min-h-screen bg-gray-50">
    <DashboardLayout>
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">{{ $t('subscriptions.title') }}</h1>
            <p class="text-gray-600">{{ $t('subscriptions.subtitle') }}</p>
          </div>
          <button @click="showAddModal = true" class="btn-primary">
            <Plus class="h-4 w-4 mr-2" />
            {{ $t('subscriptions.add') }}
          </button>
        </div>

        <!-- Summary Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <Repeat class="h-8 w-8 text-blue-600" />
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">{{ $t('subscriptions.active') }}</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ activeSubscriptions.length }}</dd>
                </dl>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <DollarSign class="h-8 w-8 text-green-600" />
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">{{ $t('subscriptions.monthlyTotal') }}</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ formatCurrency(monthlyTotal) }}</dd>
                </dl>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-lg shadow p-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <Calendar class="h-8 w-8 text-orange-600" />
              </div>
              <div class="ml-5 w-0 flex-1">
                <dl>
                  <dt class="text-sm font-medium text-gray-500 truncate">{{ $t('subscriptions.nextPayment') }}</dt>
                  <dd class="text-lg font-medium text-gray-900">{{ nextPaymentDate }}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <!-- Subscriptions Grid -->
        <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="i in 6" :key="i" class="animate-pulse">
            <div class="bg-white rounded-lg shadow p-6 h-48 bg-gray-200"></div>
          </div>
        </div>

        <div v-else-if="subscriptions.length === 0" class="text-center py-12">
          <Repeat class="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 class="text-lg font-medium text-gray-900 mb-2">{{ $t('subscriptions.noSubscriptions') }}</h3>
          <p class="text-gray-500 mb-4">{{ $t('subscriptions.getStarted') }}</p>
          <button @click="showAddModal = true" class="btn-primary">
            {{ $t('subscriptions.addFirst') }}
          </button>
        </div>

        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="subscription in subscriptions"
            :key="subscription.id"
            class="bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
          >
            <div class="p-6">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Repeat class="h-6 w-6 text-blue-600" />
                  </div>
                  <div class="ml-3">
                    <h3 class="text-lg font-medium text-gray-900">{{ subscription.name }}</h3>
                    <p class="text-sm text-gray-500">{{ $t(`categories.${subscription.category}`) }}</p>
                  </div>
                </div>
                <div class="flex space-x-2">
                  <button @click="editSubscription(subscription)" class="text-gray-400 hover:text-gray-600">
                    <Edit class="h-4 w-4" />
                  </button>
                  <button @click="deleteSubscription(subscription)" class="text-gray-400 hover:text-red-600">
                    <Trash2 class="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div class="space-y-3">
                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-500">{{ $t('subscription.amount') }}</span>
                  <span class="text-lg font-semibold text-gray-900">{{ formatCurrency(subscription.amount) }}</span>
                </div>

                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-500">{{ $t('subscription.frequency') }}</span>
                  <span class="text-sm font-medium text-gray-900">{{ $t(`subscription.frequency.${subscription.frequency}`) }}</span>
                </div>

                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-500">{{ $t('subscription.nextPayment') }}</span>
                  <span class="text-sm font-medium text-gray-900">{{ formatDate(subscription.next_payment) }}</span>
                </div>

                <div class="flex justify-between items-center">
                  <span class="text-sm text-gray-500">{{ $t('common.status') }}</span>
                  <span :class="getStatusClass(subscription.status)" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                    {{ $t(`subscription.status.${subscription.status}`) }}
                  </span>
                </div>
              </div>

              <div class="mt-4 pt-4 border-t">
                <div class="flex justify-between items-center">
                  <span class="text-xs text-gray-500">{{ $t('subscription.reminder') }}</span>
                  <span class="text-xs text-gray-900">{{ subscription.reminder_days }} {{ $t('common.daysBefore') }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Add Subscription Modal -->
        <div v-if="showAddModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 class="text-lg font-semibold mb-4">{{ $t('subscriptions.addTitle') }}</h3>
            
            <form @submit.prevent="addSubscription" class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('subscription.name') }}</label>
                <input
                  v-model="newSubscription.name"
                  type="text"
                  required
                  class="input-field"
                  :placeholder="$t('subscription.namePlaceholder')"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('subscription.amount') }}</label>
                <input
                  v-model="newSubscription.amount"
                  type="number"
                  step="0.01"
                  required
                  class="input-field"
                  :placeholder="$t('subscription.amountPlaceholder')"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('subscription.frequency') }}</label>
                <select v-model="newSubscription.frequency" required class="input-field">
                  <option value="monthly">{{ $t('subscription.frequency.monthly') }}</option>
                  <option value="yearly">{{ $t('subscription.frequency.yearly') }}</option>
                  <option value="weekly">{{ $t('subscription.frequency.weekly') }}</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('subscription.nextPayment') }}</label>
                <input
                  v-model="newSubscription.next_payment"
                  type="date"
                  required
                  class="input-field"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('common.category') }}</label>
                <select v-model="newSubscription.category" required class="input-field">
                  <option value="technology">{{ $t('categories.technology') }}</option>
                  <option value="entertainment">{{ $t('categories.entertainment') }}</option>
                  <option value="utilities">{{ $t('categories.utilities') }}</option>
                  <option value="food">{{ $t('categories.food') }}</option>
                  <option value="other">{{ $t('categories.other') }}</option>
                </select>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('subscription.reminderDays') }}</label>
                <input
                  v-model="newSubscription.reminder_days"
                  type="number"
                  min="1"
                  max="30"
                  class="input-field"
                  :placeholder="$t('subscription.reminderPlaceholder')"
                />
              </div>

              <div class="flex justify-end space-x-3 mt-6">
                <button type="button" @click="showAddModal = false" class="btn-secondary">
                  {{ $t('common.cancel') }}
                </button>
                <button type="submit" class="btn-primary">
                  {{ $t('subscriptions.add') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import DashboardLayout from '@/components/DashboardLayout.vue'
import { Repeat, DollarSign, Calendar, Plus, Edit, Trash2 } from 'lucide-vue-next'

const { t } = useI18n()

const loading = ref(true)
const showAddModal = ref(false)
const subscriptions = ref([])

const newSubscription = ref({
  name: '',
  amount: '',
  frequency: 'monthly',
  next_payment: '',
  category: 'technology',
  reminder_days: 3
})

const activeSubscriptions = computed(() => {
  return subscriptions.value.filter(sub => sub.status === 'active')
})

const monthlyTotal = computed(() => {
  return activeSubscriptions.value.reduce((total, sub) => {
    const amount = parseFloat(sub.amount)
    switch (sub.frequency) {
      case 'weekly':
        return total + (amount * 4.33) // Average weeks per month
      case 'yearly':
        return total + (amount / 12)
      default: // monthly
        return total + amount
    }
  }, 0)
})

const nextPaymentDate = computed(() => {
  if (activeSubscriptions.value.length === 0) return 'N/A'
  
  const nextPayments = activeSubscriptions.value
    .map(sub => new Date(sub.next_payment))
    .sort((a, b) => a - b)
  
  return formatDate(nextPayments[0])
})

onMounted(async () => {
  await fetchSubscriptions()
})

const fetchSubscriptions = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    subscriptions.value = [
      {
        id: 1,
        name: 'Netflix',
        amount: 15.99,
        frequency: 'monthly',
        next_payment: '2025-06-15',
        category: 'entertainment',
        status: 'active',
        reminder_days: 3
      },
      {
        id: 2,
        name: 'Spotify',
        amount: 9.99,
        frequency: 'monthly',
        next_payment: '2025-06-10',
        category: 'entertainment',
        status: 'active',
        reminder_days: 5
      },
      {
        id: 3,
        name: 'Adobe Creative Cloud',
        amount: 52.99,
        frequency: 'monthly',
        next_payment: '2025-06-20',
        category: 'technology',
        status: 'active',
        reminder_days: 7
      }
    ]
  } catch (error) {
    console.error('Failed to fetch subscriptions:', error)
  } finally {
    loading.value = false
  }
}

const addSubscription = () => {
  const subscription = {
    id: Date.now(),
    ...newSubscription.value,
    amount: parseFloat(newSubscription.value.amount),
    status: 'active'
  }
  
  subscriptions.value.push(subscription)
  showAddModal.value = false
  
  // Reset form
  newSubscription.value = {
    name: '',
    amount: '',
    frequency: 'monthly',
    next_payment: '',
    category: 'technology',
    reminder_days: 3
  }
}

const editSubscription = (subscription) => {
  console.log('Edit subscription:', subscription)
}

const deleteSubscription = (subscription) => {
  if (confirm(t('subscriptions.confirmDelete'))) {
    subscriptions.value = subscriptions.value.filter(sub => sub.id !== subscription.id)
  }
}

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount)
}

const formatDate = (date) => {
  return new Date(date).toLocaleDateString()
}

const getStatusClass = (status) => {
  const classes = {
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}
</script>
