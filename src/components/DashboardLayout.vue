<template>
  <div class="flex h-screen bg-gray-100">
    <!-- Sidebar -->
    <div class="w-64 bg-white shadow-lg">
      <div class="p-6">
        <h1 class="text-2xl font-bold text-gray-900">Smart Invoice</h1>
        <p class="text-sm text-gray-600">{{ $t('dashboard.subtitle') }}</p>
      </div>
      
      <nav class="mt-6">
        <div class="px-3">
          <router-link
            v-for="item in navigation"
            :key="item.name"  
            :to="item.href"
            :class="[
              $route.path === item.href
                ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-700'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
              'group flex items-center px-3 py-2 text-sm font-medium rounded-l-md'
            ]"
          >
            <component
              :is="item.icon"
              :class="[
                $route.path === item.href ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500',
                'mr-3 h-5 w-5'
              ]"
            />
            {{ $t(item.name) }}
          </router-link>
        </div>
      </nav>

      <!-- Language Selector -->
      <div class="absolute bottom-4 left-4 right-4">
        <select
          v-model="currentLocale"
          @change="changeLanguage"
          class="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option v-for="locale in availableLocales" :key="locale.code" :value="locale.code">
            {{ locale.flag }} {{ locale.name }}
          </option>
        </select>
      </div>
    </div>

    <!-- Main Content -->
    <div class="flex-1 overflow-hidden">
      <header class="bg-white shadow-sm border-b border-gray-200">
        <div class="px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <h2 class="text-lg font-semibold text-gray-900">{{ getPageTitle() }}</h2>
            </div>
            <div class="flex items-center space-x-4">
              <!-- Currency Display -->
              <div class="text-sm text-gray-600">
                {{ regionSettings.currency }} • {{ regionSettings.region }}
              </div>
              
              <!-- User Menu -->
              <div class="relative">
                <button
                  @click="showUserMenu = !showUserMenu"
                  class="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <div class="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <User class="h-4 w-4 text-blue-600" />
                  </div>
                </button>
                
                <div
                  v-if="showUserMenu"
                  class="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50"
                >
                  <router-link
                    to="/dashboard/settings"
                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {{ $t('common.settings') }}
                  </router-link>
                  <button
                    @click="logout"
                    class="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {{ $t('auth.logout') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main class="flex-1 overflow-y-auto p-6">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { regionSettings } from '@/i18n'
import {
  LayoutDashboard,
  FileText,
  Repeat,
  Banknote,
  Brain,
  Globe,
  Settings,
  User
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()

const showUserMenu = ref(false)
const currentLocale = ref(locale.value)

const navigation = [
  { name: 'dashboard.title', href: '/dashboard', icon: LayoutDashboard },
  { name: 'invoices.title', href: '/dashboard/invoices', icon: FileText },
  { name: 'subscriptions.title', href: '/dashboard/subscriptions', icon: Repeat },
  { name: 'banking.title', href: '/dashboard/banking', icon: Banknote },
  { name: 'ai.title', href: '/dashboard/ai', icon: Brain },
  { name: 'currency.title', href: '/dashboard/currency', icon: Globe },
  { name: 'settings.title', href: '/dashboard/settings', icon: Settings }
]

const availableLocales = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' }
]

const getPageTitle = () => {
  const currentNav = navigation.find(item => item.href === route.path)
  return currentNav ? t(currentNav.name) : t('dashboard.title')
}

const changeLanguage = () => {
  locale.value = currentLocale.value
  localStorage.setItem('preferred-language', currentLocale.value)
}

const logout = () => {
  localStorage.removeItem('token')
  router.push('/login')
}
</script>
