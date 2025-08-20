<template>
  <div class="min-h-screen bg-gray-50">
    <DashboardLayout>
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">{{ $t('ai.title') }}</h1>
            <p class="text-gray-600">{{ $t('ai.subtitle') }}</p>
          </div>
          <button @click="runAnalysis" :disabled="analyzing" class="btn-primary">
            <Brain class="h-4 w-4 mr-2" />
            {{ analyzing ? $t('ai.analyzing') : $t('ai.runAnalysis') }}
          </button>
        </div>

        <!-- AI Insights Cards -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Spending Insights -->
          <div class="bg-white rounded-lg shadow">
            <div class="p-6 border-b">
              <h3 class="text-lg font-semibold flex items-center">
                <TrendingUp class="h-5 w-5 mr-2 text-blue-600" />
                {{ $t('ai.spendingInsights') }}
              </h3>
            </div>
            <div class="p-6">
              <div v-if="loading" class="space-y-4">
                <div v-for="i in 3" :key="i" class="animate-pulse">
                  <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div class="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
              <div v-else class="space-y-4">
                <div v-for="insight in spendingInsights" :key="insight.id" class="p-4 border rounded-lg">
                  <div class="flex items-start">
                    <div :class="getInsightIcon(insight.type)" class="flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mr-3">
                      <component :is="getInsightIconComponent(insight.type)" class="h-4 w-4" />
                    </div>
                    <div class="flex-1">
                      <h4 class="font-medium text-gray-900">{{ insight.title }}</h4>
                      <p class="text-sm text-gray-600 mt-1">{{ insight.description }}</p>
                      <div class="mt-2 flex items-center">
                        <span class="text-xs text-gray-500">{{ $t('ai.confidence') }}: </span>
                        <div class="ml-2 flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            class="bg-blue-600 h-2 rounded-full" 
                            :style="{ width: `${insight.confidence}%` }"
                          ></div>
                        </div>
                        <span class="ml-2 text-xs text-gray-500">{{ insight.confidence }}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Category Analysis -->
          <div class="bg-white rounded-lg shadow">
            <div class="p-6 border-b">
              <h3 class="text-lg font-semibold flex items-center">
                <PieChart class="h-5 w-5 mr-2 text-green-600" />
                {{ $t('ai.categoryAnalysis') }}
              </h3>
            </div>
            <div class="p-6">
              <div v-if="loading" class="space-y-4">
                <div v-for="i in 4" :key="i" class="animate-pulse">
                  <div class="flex justify-between items-center">
                    <div class="h-4 bg-gray-200 rounded w-1/3"></div>
                    <div class="h-4 bg-gray-200 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
              <div v-else class="space-y-4">
                <div v-for="category in categoryAnalysis" :key="category.name" class="space-y-2">
                  <div class="flex justify-between items-center">
                    <span class="text-sm font-medium text-gray-900">{{ $t(`categories.${category.name}`) }}</span>
                    <span class="text-sm text-gray-600">{{ formatCurrency(category.amount) }} ({{ category.percentage }}%)</span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      :class="getCategoryColor(category.name)"
                      class="h-2 rounded-full" 
                      :style="{ width: `${category.percentage}%` }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recommendations -->
        <div class="bg-white rounded-lg shadow">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold flex items-center">
              <Lightbulb class="h-5 w-5 mr-2 text-yellow-600" />
              {{ $t('ai.recommendations') }}
            </h3>
          </div>
          <div class="p-6">
            <div v-if="loading" class="space-y-4">
              <div v-for="i in 3" :key="i" class="animate-pulse">
                <div class="h-20 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div v-for="recommendation in recommendations" :key="recommendation.id" class="p-4 border rounded-lg hover:shadow-md transition-shadow">
                <div class="flex items-start">
                  <div :class="getRecommendationIcon(recommendation.type)" class="flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center mr-3">
                    <component :is="getRecommendationIconComponent(recommendation.type)" class="h-5 w-5" />
                  </div>
                  <div class="flex-1">
                    <h4 class="font-medium text-gray-900 mb-2">{{ recommendation.title }}</h4>
                    <p class="text-sm text-gray-600 mb-3">{{ recommendation.description }}</p>
                    <div class="flex items-center justify-between">
                      <span :class="getPriorityClass(recommendation.priority)" class="text-xs px-2 py-1 rounded-full">
                        {{ $t(`ai.priority.${recommendation.priority}`) }}
                      </span>
                      <span class="text-xs text-gray-500">{{ $t('ai.potentialSavings') }}: {{ formatCurrency(recommendation.savings) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Subscription Optimization -->
        <div class="bg-white rounded-lg shadow">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold flex items-center">
              <Repeat class="h-5 w-5 mr-2 text-purple-600" />
              {{ $t('ai.subscriptionOptimization') }}
            </h3>
          </div>
          <div class="p-6">
            <div v-if="loading" class="space-y-4">
              <div v-for="i in 2" :key="i" class="animate-pulse">
                <div class="h-16 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div v-else class="space-y-4">
              <div v-for="optimization in subscriptionOptimizations" :key="optimization.id" class="p-4 border rounded-lg">
                <div class="flex items-center justify-between">
                  <div class="flex-1">
                    <h4 class="font-medium text-gray-900">{{ optimization.subscription }}</h4>
                    <p class="text-sm text-gray-600 mt-1">{{ optimization.suggestion }}</p>
                  </div>
                  <div class="text-right">
                    <p class="text-sm font-medium text-green-600">{{ $t('ai.save') }} {{ formatCurrency(optimization.savings) }}</p>
                    <p class="text-xs text-gray-500">{{ $t('ai.perMonth') }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Fraud Detection -->
        <div class="bg-white rounded-lg shadow">
          <div class="p-6 border-b">
            <h3 class="text-lg font-semibold flex items-center">
              <Shield class="h-5 w-5 mr-2 text-red-600" />
              {{ $t('ai.fraudDetection') }}
            </h3>
          </div>
          <div class="p-6">
            <div v-if="loading" class="animate-pulse">
              <div class="h-16 bg-gray-200 rounded"></div>
            </div>
            <div v-else-if="fraudAlerts.length === 0" class="text-center py-8">
              <Shield class="h-12 w-12 text-green-400 mx-auto mb-4" />
              <h4 class="text-lg font-medium text-gray-900 mb-2">{{ $t('ai.noFraudDetected') }}</h4>
              <p class="text-gray-600">{{ $t('ai.allTransactionsSecure') }}</p>
            </div>
            <div v-else class="space-y-4">
              <div v-for="alert in fraudAlerts" :key="alert.id" class="p-4 border-l-4 border-red-500 bg-red-50 rounded">
                <div class="flex items-start">
                  <AlertTriangle class="h-5 w-5 text-red-600 mr-3 mt-0.5" />
                  <div class="flex-1">
                    <h4 class="font-medium text-red-900">{{ alert.title }}</h4>
                    <p class="text-sm text-red-700 mt-1">{{ alert.description }}</p>
                    <div class="mt-2 flex items-center space-x-4">
                      <span class="text-xs text-red-600">{{ $t('ai.riskLevel') }}: {{ $t(`ai.risk.${alert.riskLevel}`) }}</span>
                      <span class="text-xs text-red-600">{{ formatDate(alert.detectedAt) }}</span>
                    </div>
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
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import DashboardLayout from '@/components/DashboardLayout.vue'
import { 
  Brain, TrendingUp, PieChart, Lightbulb, Repeat, Shield, 
  AlertTriangle, DollarSign, Target, Zap 
} from 'lucide-vue-next'

const { t } = useI18n()

const loading = ref(true)
const analyzing = ref(false)

const spendingInsights = ref([])
const categoryAnalysis = ref([])
const recommendations = ref([])
const subscriptionOptimizations = ref([])
const fraudAlerts = ref([])

const fetchAIAnalysis = async () => {
  try {
    // Simulate AI analysis
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    spendingInsights.value = [
      {
        id: 1,
        type: 'increase',
        title: 'Technology spending increased by 23%',
        description: 'Your technology expenses have grown significantly this month compared to last month.',
        confidence: 87
      },
      {
        id: 2,
        type: 'pattern',
        title: 'Recurring entertainment subscriptions',
        description: 'You have 5 active entertainment subscriptions totaling $67.95/month.',
        confidence: 95
      },
      {
        id: 3,
        type: 'anomaly',
        title: 'Unusual utility bill amount',
        description: 'Your electricity bill is 40% higher than usual. Consider checking for energy efficiency.',
        confidence: 78
      }
    ]

    categoryAnalysis.value = [
      { name: 'technology', amount: 1250.00, percentage: 35 },
      { name: 'entertainment', amount: 890.50, percentage: 25 },
      { name: 'utilities', amount: 675.25, percentage: 19 },
      { name: 'food', amount: 534.75, percentage: 15 },
      { name: 'other', amount: 213.50, percentage: 6 }
    ]

    recommendations.value = [
      {
        id: 1,
        type: 'savings',
        title: 'Bundle streaming services',
        description: 'Consider bundling Netflix, Hulu, and Disney+ for potential savings.',
        priority: 'high',
        savings: 15.99
      },
      {
        id: 2,
        type: 'optimization',
        title: 'Switch to annual billing',
        description: 'Save 20% on Adobe Creative Cloud by switching to annual billing.',
        priority: 'medium',
        savings: 127.80
      },
      {
        id: 3,
        type: 'alert',
        title: 'Unused subscription detected',
        description: 'You haven\'t used your Gym membership in 3 months.',
        priority: 'high',
        savings: 49.99
      }
    ]

    subscriptionOptimizations.value = [
      {
        id: 1,
        subscription: 'Adobe Creative Cloud',
        suggestion: 'Switch to annual billing for 20% discount',
        savings: 10.60
      },
      {
        id: 2,
        subscription: 'Multiple Streaming Services',
        suggestion: 'Bundle Netflix, Hulu, Disney+ for better pricing',
        savings: 15.99
      }
    ]

    fraudAlerts.value = []
    
  } catch (error) {
    console.error('Failed to fetch AI analysis:', error)
  } finally {
    loading.value = false
  }
}

const runAnalysis = async () => {
  analyzing.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 3000))
    await fetchAIAnalysis()
  } finally {
    analyzing.value = false
  }
}

const getInsightIcon = (type) => {
  const icons = {
    increase: 'bg-red-100 text-red-600',
    pattern: 'bg-blue-100 text-blue-600',
    anomaly: 'bg-yellow-100 text-yellow-600'
  }
  return icons[type] || 'bg-gray-100 text-gray-600'
}

const getInsightIconComponent = (type) => {
  const components = {
    increase: TrendingUp,
    pattern: Repeat,
    anomaly: AlertTriangle
  }
  return components[type] || TrendingUp
}

const getCategoryColor = (category) => {
  const colors = {
    technology: 'bg-blue-500',
    entertainment: 'bg-green-500',
    utilities: 'bg-yellow-500',
    food: 'bg-red-500',
    other: 'bg-gray-500'
  }
  return colors[category] || 'bg-gray-500'
}

const getRecommendationIcon = (type) => {
  const icons = {
    savings: 'bg-green-100 text-green-600',
    optimization: 'bg-blue-100 text-blue-600',
    alert: 'bg-red-100 text-red-600'
  }
  return icons[type] || 'bg-gray-100 text-gray-600'
}

const getRecommendationIconComponent = (type) => {
  const components = {
    savings: DollarSign,
    optimization: Target,
    alert: AlertTriangle
  }
  return components[type] || Lightbulb
}

const getPriorityClass = (priority) => {
  const classes = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-green-100 text-green-800'
  }
  return classes[priority] || 'bg-gray-100 text-gray-800'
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

onMounted(async () => {
  await fetchAIAnalysis()
})
</script>
