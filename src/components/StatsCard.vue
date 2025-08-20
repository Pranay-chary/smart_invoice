<template>
  <div class="bg-white rounded-lg shadow p-6">
    <div class="flex items-center">
      <div class="flex-shrink-0">
        <div :class="iconClass">
          <component :is="icon" class="h-6 w-6" />
        </div>
      </div>
      <div class="ml-5 w-0 flex-1">
        <dl>
          <dt class="text-sm font-medium text-gray-500 truncate">{{ title }}</dt>
          <dd v-if="loading" class="animate-pulse">
            <div class="h-6 bg-gray-200 rounded w-20"></div>
          </dd>
          <dd v-else class="text-lg font-medium text-gray-900">{{ value }}</dd>
        </dl>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: String,
  value: [String, Number],
  icon: Object,
  color: {
    type: String,
    default: 'blue'
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const iconClass = computed(() => {
  const colorClasses = {
    blue: 'h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600',
    green: 'h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600',
    purple: 'h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600',
    orange: 'h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600'
  }
  return colorClasses[props.color] || colorClasses.blue
})
</script>
