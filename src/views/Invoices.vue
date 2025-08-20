<template>
  <div class="min-h-screen bg-gray-50">
    <DashboardLayout>
      <div class="space-y-6">
        <!-- Header -->
        <div class="flex justify-between items-center">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">{{ $t('invoices.title') }}</h1>
            <p class="text-gray-600">{{ $t('invoices.subtitle') }}</p>
          </div>
          <div class="flex gap-3">
            <button @click="showUploadModal = true" class="btn-primary">
              <Upload class="h-4 w-4 mr-2" />
              {{ $t('invoices.upload') }}
            </button>
          </div>
        </div>

        <!-- Filters -->
        <div class="bg-white rounded-lg shadow p-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('common.search') }}</label>
              <input
                v-model="filters.search"
                type="text"
                :placeholder="$t('invoices.searchPlaceholder')"
                class="input-field"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('common.status') }}</label>
              <select v-model="filters.status" class="input-field">
                <option value="">{{ $t('common.all') }}</option>
                <option value="paid">{{ $t('invoice.status.paid') }}</option>
                <option value="pending">{{ $t('invoice.status.pending') }}</option>
                <option value="overdue">{{ $t('invoice.status.overdue') }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('common.category') }}</label>
              <select v-model="filters.category" class="input-field">
                <option value="">{{ $t('common.all') }}</option>
                <option value="technology">{{ $t('categories.technology') }}</option>
                <option value="entertainment">{{ $t('categories.entertainment') }}</option>
                <option value="utilities">{{ $t('categories.utilities') }}</option>
                <option value="food">{{ $t('categories.food') }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">{{ $t('common.dateRange') }}</label>
              <select v-model="filters.dateRange" class="input-field">
                <option value="all">{{ $t('dateRange.all') }}</option>
                <option value="thisMonth">{{ $t('dateRange.thisMonth') }}</option>
                <option value="lastMonth">{{ $t('dateRange.lastMonth') }}</option>
                <option value="last3Months">{{ $t('dateRange.last3Months') }}</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Invoices Table -->
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <div class="px-6 py-4 border-b">
            <h3 class="text-lg font-semibold">{{ $t('invoices.list') }}</h3>
          </div>
          
          <div v-if="loading" class="p-6">
            <div class="space-y-4">
              <div v-for="i in 5" :key="i" class="animate-pulse">
                <div class="h-16 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>

          <div v-else-if="filteredInvoices.length === 0" class="p-6 text-center">
            <FileText class="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p class="text-gray-500">{{ $t('invoices.noInvoices') }}</p>
            <button @click="showUploadModal = true" class="btn-primary mt-4">
              {{ $t('invoices.uploadFirst') }}
            </button>
          </div>

          <div v-else class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {{ $t('invoice.vendor') }}
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {{ $t('invoice.amount') }}
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {{ $t('invoice.date') }}
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {{ $t('common.category') }}
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {{ $t('common.status') }}
                  </th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {{ $t('common.actions') }}
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="invoice in filteredInvoices" :key="invoice.id" class="hover:bg-gray-50">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <div class="flex items-center">
                      <div class="flex-shrink-0 h-10 w-10">
                        <div class="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <FileText class="h-5 w-5 text-blue-600" />
                        </div>
                      </div>
                      <div class="ml-4">
                        <div class="text-sm font-medium text-gray-900">{{ invoice.vendor }}</div>
                        <div class="text-sm text-gray-500">{{ invoice.invoice_number }}</div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {{ formatCurrency(invoice.amount) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {{ formatDate(invoice.invoice_date) }}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {{ $t(`categories.${invoice.category}`) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span :class="getStatusClass(invoice.status)" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                      {{ $t(`invoice.status.${invoice.status}`) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div class="flex space-x-2">
                      <button @click="viewInvoice(invoice)" class="text-blue-600 hover:text-blue-900">
                        {{ $t('common.view') }}
                      </button>
                      <button @click="editInvoice(invoice)" class="text-green-600 hover:text-green-900">
                        {{ $t('common.edit') }}
                      </button>
                      <button @click="deleteInvoice(invoice)" class="text-red-600 hover:text-red-900">
                        {{ $t('common.delete') }}
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Upload Modal -->
        <div v-if="showUploadModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div class="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 class="text-lg font-semibold mb-4">{{ $t('invoices.uploadTitle') }}</h3>
            
            <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload class="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p class="text-gray-600 mb-2">{{ $t('invoices.uploadDescription') }}</p>
              <input
                ref="fileInput"
                type="file"
                accept="image/*,.pdf"
                multiple
                @change="handleFileUpload"
                class="hidden"
              />
              <button @click="$refs.fileInput.click()" class="btn-primary">
                {{ $t('invoices.selectFiles') }}
              </button>
            </div>

            <div v-if="uploadedFiles.length > 0" class="mt-4">
              <h4 class="font-medium mb-2">{{ $t('invoices.selectedFiles') }}:</h4>
              <ul class="space-y-2">
                <li v-for="file in uploadedFiles" :key="file.name" class="flex items-center justify-between text-sm">
                  <span>{{ file.name }}</span>
                  <button @click="removeFile(file)" class="text-red-600 hover:text-red-800">
                    <X class="h-4 w-4" />
                  </button>
                </li>
              </ul>
            </div>

            <div class="flex justify-end space-x-3 mt-6">
              <button @click="showUploadModal = false" class="btn-secondary">
                {{ $t('common.cancel') }}
              </button>
              <button @click="processUpload" :disabled="uploadedFiles.length === 0 || uploading" class="btn-primary">
                {{ uploading ? $t('invoices.processing') : $t('invoices.process') }}
              </button>
            </div>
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
import { FileText, Upload, X } from 'lucide-vue-next'

const { t } = useI18n()

const loading = ref(true)
const showUploadModal = ref(false)
const uploading = ref(false)
const uploadedFiles = ref([])

const filters = ref({
  search: '',
  status: '',
  category: '',
  dateRange: 'all'
})

const invoices = ref([])

const filteredInvoices = computed(() => {
  let filtered = invoices.value

  if (filters.value.search) {
    filtered = filtered.filter(invoice => 
      invoice.vendor.toLowerCase().includes(filters.value.search.toLowerCase()) ||
      invoice.description.toLowerCase().includes(filters.value.search.toLowerCase())
    )
  }

  if (filters.value.status) {
    filtered = filtered.filter(invoice => invoice.status === filters.value.status)
  }

  if (filters.value.category) {
    filtered = filtered.filter(invoice => invoice.category === filters.value.category)
  }

  return filtered
})

onMounted(async () => {
  await fetchInvoices()
})

const fetchInvoices = async () => {
  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    invoices.value = [
      {
        id: 1,
        vendor: 'Netflix',
        amount: 15.99,
        invoice_date: '2025-05-29',
        invoice_number: 'INV-001',
        category: 'entertainment',
        status: 'paid',
        description: 'Monthly subscription'
      },
      {
        id: 2,
        vendor: 'AWS',
        amount: 89.45,
        invoice_date: '2025-05-28',
        invoice_number: 'INV-002',
        category: 'technology',
        status: 'pending',
        description: 'Cloud hosting services'
      },
      {
        id: 3,
        vendor: 'Spotify',
        amount: 9.99,
        invoice_date: '2025-05-27',
        invoice_number: 'INV-003',
        category: 'entertainment',
        status: 'paid',
        description: 'Music streaming'
      }
    ]
  } catch (error) {
    console.error('Failed to fetch invoices:', error)
  } finally {
    loading.value = false
  }
}

const handleFileUpload = (event) => {
  const files = Array.from(event.target.files)
  uploadedFiles.value = [...uploadedFiles.value, ...files]
}

const removeFile = (fileToRemove) => {
  uploadedFiles.value = uploadedFiles.value.filter(file => file !== fileToRemove)
}

const processUpload = async () => {
  uploading.value = true
  try {
    // Simulate OCR processing
    await new Promise(resolve => setTimeout(resolve, 3000))
    
    // Add processed invoices to the list
    const newInvoices = uploadedFiles.value.map((file, index) => ({
      id: Date.now() + index,
      vendor: 'Extracted Vendor',
      amount: Math.random() * 100 + 10,
      invoice_date: new Date().toISOString().split('T')[0],
      invoice_number: `INV-${Date.now() + index}`,
      category: 'technology',
      status: 'pending',
      description: 'OCR extracted invoice'
    }))

    invoices.value = [...newInvoices, ...invoices.value]
    
    showUploadModal.value = false
    uploadedFiles.value = []
  } catch (error) {
    console.error('Upload failed:', error)
  } finally {
    uploading.value = false
  }
}

const viewInvoice = (invoice) => {
  console.log('View invoice:', invoice)
}

const editInvoice = (invoice) => {
  console.log('Edit invoice:', invoice)
}

const deleteInvoice = (invoice) => {
  if (confirm(t('invoices.confirmDelete'))) {
    invoices.value = invoices.value.filter(inv => inv.id !== invoice.id)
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
    paid: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    overdue: 'bg-red-100 text-red-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}
</script>
