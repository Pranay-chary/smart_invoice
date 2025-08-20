<template>
  <div class="min-h-screen bg-gray-50">
    <DashboardLayout>
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">{{ $t('dashboard.title') }}</h1>
            <p class="text-gray-600">{{ $t('dashboard.subtitle') }}</p>
          </div>
          <div class="flex gap-3">
            <button @click="refreshData" class="btn-secondary">
              <RefreshCw class="h-4 w-4 mr-2" />
              {{ $t('common.refresh') }}
            </button>
            <router-link to="/dashboard/invoices/upload" class="btn-primary">
              <Plus class="h-4 w-4 mr-2" />
              {{ $t('dashboard.uploadInvoice') }}
            </router-link>
          </div>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            :title="$t('dashboard.stats.totalInvoices')"
            :value="stats.totalInvoices"
            :icon="FileText"
            color="blue"
            :loading="loading"
          />
          <StatsCard
            :title="$t('dashboard.stats.monthlySpend')"
            :value="formatCurrency(stats.monthlySpend)"
            :icon="DollarSign"
            color="green"
            :loading="loading"
          />
          <StatsCard
            :title="$t('dashboard.stats.activeSubscriptions')"
            :value="stats.activeSubscriptions"
            :icon="Repeat"
            color="purple"
            :loading="loading"
          />
          <StatsCard
            :title="$t('dashboard.stats.upcomingPayments')"
            :value="stats.upcomingPayments"
            :icon="Calendar"
            color="orange"
            :loading="loading"
          />
        </div>

        <!-- Charts Row -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Spending Chart -->
          <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-semibold mb-4">{{ $t('dashboard.charts.monthlySpending') }}</h3>
            <div class="h-64">
              <canvas ref="spendingChart"></canvas>
            </div>
          </div>

          <!-- Category Breakdown -->
          <div class="bg-white rounded-lg shadow p-6">
            <h3 class="text-lg font-semibold mb-4">{{ $t('dashboard.charts.categoryBreakdown') }}</h3>
            <div class="h-64">
              <canvas ref="categoryChart"></canvas>
            </div>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Recent Invoices -->
          <div class="bg-white rounded-lg shadow">
            <div class="p-6 border-b">
              <div class="flex justify-between items-center">
                <h3 class="text-lg font-semibold">{{ $t('dashboard.recentInvoices') }}</h3>
                <router-link to="/dashboard/invoices" class="text-blue-600 hover:text-blue-800">
                  {{ $t('common.viewAll') }}
                </router-link>
              </div>
            </div>
            <div class="p-6">
              <div v-if="loading" class="space-y-4">
                <div v-for="i in 3" :key="i" class="animate-pulse">
                  <div class="h-16 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div v-else-if="recentInvoices.length === 0" class="text-center py-8">
                <FileText class="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p class="text-gray-500">{{ $t('dashboard.noInvoices') }}</p>
              </div>
              <div v-else class="space-y-4">
                <div
                  v-for="invoice in recentInvoices"
                  :key="invoice.id"
                  class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div class="flex-1">
                    <p class="font-medium">{{ invoice.vendor }}</p>
                    <p class="text-sm text-gray-600">{{ formatDate(invoice.invoice_date) }}</p>
                  </div>
                  <div class="text-right">
                    <p class="font-semibold">{{ formatCurrency(invoice.amount) }}</p>
                    <span :class="getStatusClass(invoice.status)" class="text-xs px-2 py-1 rounded-full">
                      {{ $t(`invoice.status.${invoice.status}`) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Upcoming Subscriptions -->
          <div class="bg-white rounded-lg shadow">
            <div class="p-6 border-b">
              <div class="flex justify-between items-center">
                <h3 class="text-lg font-semibold">{{ $t('dashboard.upcomingSubscriptions') }}</h3>
                <router-link to="/dashboard/subscriptions" class="text-blue-600 hover:text-blue-800">
                  {{ $t('common.viewAll') }}
                </router-link>
              </div>
            </div>
            <div class="p-6">
              <div v-if="loading" class="space-y-4">
                <div v-for="i in 3" :key="i" class="animate-pulse">
                  <div class="h-16 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div v-else-if="upcomingSubscriptions.length === 0" class="text-center py-8">
                <Repeat class="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p class="text-gray-500">{{ $t('dashboard.noSubscriptions') }}</p>
              </div>
              <div v-else class="space-y-4">
                <div
                  v-for="subscription in upcomingSubscriptions"
                  :key="subscription.id"
                  class="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div class="flex-1">
                    <p class="font-medium">{{ subscription.name }}</p>
                    <p class="text-sm text-gray-600">{{ $t('subscription.nextPayment') }}: {{ formatDate(subscription.next_payment) }}</p>
                  </div>
                  <div class="text-right">
                    <p class="font-semibold">{{ formatCurrency(subscription.amount) }}</p>
                    <p class="text-xs text-gray-500">{{ $t(`subscription.frequency.${subscription.frequency}`) }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import DashboardLayout from '@/components/DashboardLayout.vue'
import StatsCard from '@/components/StatsCard.vue'
import { FileText, DollarSign, Repeat, Calendar, Plus, RefreshCw } from 'lucide-vue-next'
import Chart from 'chart.js/auto'

const { t } = useI18n()

const loading = ref(true)
const spendingChart = ref(null)
const categoryChart = ref(null)

const stats = ref({
  totalInvoices: 0,
  monthlySpend: 0,
  activeSubscriptions: 0,
  upcomingPayments: 0
})

const recentInvoices = ref([])
const upcomingSubscriptions = ref([])

const fetchDashboardData = async () => {
  try {
    // Simulate API calls
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    stats.value = {
      totalInvoices: 156,
      monthlySpend: 2847.50,
      activeSubscriptions: 12,
      upcomingPayments: 5
    }

    recentInvoices.value = [
      {
        id: 1,
        vendor: 'Netflix',
        amount: 15.99,
        invoice_date: '2025-05-29',
        status: 'paid'
      },
      {
        id: 2,
        vendor: 'AWS',
        amount: 89.45,
        invoice_date: '2025-05-28',
        status: 'pending'
      },
      {
        id: 3,
        vendor: 'Spotify',
        amount: 9.99,
        invoice_date: '2025-05-27',
        status: 'paid'
      }
    ]

    upcomingSubscriptions.value = [
      {
        id: 1,
        name: 'Adobe Creative Cloud',
        amount: 52.99,
        next_payment: '2025-06-05',
        frequency: 'monthly'
      },
      {
        id: 2,
        name: 'GitHub Pro',
        amount: 4.00,
        next_payment: '2025-06-07',
        frequency: 'monthly'
      }
    ]
  } catch (error) {
    console.error('Failed to fetch dashboard data:', error)
  } finally {
    loading.value = false
  }
}

const initCharts = () => {
  // Spending Chart
  if (spendingChart.value) {
    new Chart(spendingChart.value, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Monthly Spending',
          data: [2100, 2400, 1800, 2200, 2600, 2847],
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        }
      }
    })
  }

  // Category Chart
  if (categoryChart.value) {
    new Chart(categoryChart.value, {
      type: 'doughnut',
      data: {
        labels: ['Technology', 'Entertainment', 'Utilities', 'Food', 'Other'],
        datasets: [{
          data: [35, 20, 15, 20, 10],
          backgroundColor: [
            'rgb(59, 130, 246)',
            'rgb(16, 185, 129)',
            'rgb(245, 158, 11)',
            'rgb(239, 68, 68)',
            'rgb(156, 163, 175)'
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false
      }
    })
  }
}

const refreshData = async () => {
  loading.value = true
  await fetchDashboardData()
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
    paid: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

onMounted(async () => {
  await fetchDashboardData()
  await nextTick()
  initCharts()
})
</script>
