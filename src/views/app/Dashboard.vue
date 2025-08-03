<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useTicketStore } from '@/stores/ticket'
import { storeToRefs } from 'pinia'
import { debounce } from 'lodash'
import feather from 'feather-icons'
import { DateTime } from 'luxon'

// Interfaces for type safety
interface Filter {
  search: string
  status: string
  priority: string
  date: string
}

interface Ticket {
  code: string
  title: string
  description: string
  status: string
  priority: string
  created_at: string
  updated_at: string
  ticket_replies: any[]
}

// Store setup
const ticketStore = useTicketStore()
const { tickets } = storeToRefs(ticketStore)
const { fetchTickets } = ticketStore

// Reactive states
const filters = ref<Filter>({
  search: '',
  status: '',
  priority: '',
  date: ''
})
const success = ref<string | null>(null)
const isLoading = ref(false)

// Status and priority color mapping
const statusColors: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  onprogress: 'bg-yellow-100 text-yellow-700',
  resolved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700'
}

const priorityColors: Record<string, string> = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-red-100 text-red-700'
}

// Watch filters with debounced fetch
watch(filters, debounce(async () => {
  isLoading.value = true
  try {
    await fetchTickets(filters.value)
  } finally {
    isLoading.value = false
  }
}, 300), { deep: true })

// Lifecycle hooks
onMounted(async () => {
  isLoading.value = true
  try {
    await fetchTickets()
    feather.replace()
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <!-- Header Section -->
  <div class="flex items-center justify-between mb-8">
    <div>
      <h1 class="text-2xl font-bold text-gray-800">Tiket Saya</h1>
      <p class="text-sm text-gray-500 mt-1">Kelola dan pantau status tiket Anda</p>
    </div>
    <RouterLink
      :to="{ name: 'app.ticket.create' }"
      class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
    >
      <i data-feather="plus" class="w-4 h-4 mr-2"></i>
      Buat Tiket Baru
    </RouterLink>
  </div>

  <!-- Success Alert -->
  <div
    v-if="success"
    class="mb-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg relative flex items-center justify-between"
    role="alert"
  >
    <div class="flex items-center">
      <i data-feather="check-circle" class="w-5 h-5 mr-2"></i>
      <span>{{ success }}</span>
    </div>
    <button
      class="flex items-center justify-center"
      @click="success = null"
    >
      <i data-feather="x" class="w-4 h-4 text-green-600"></i>
    </button>
  </div>

  <!-- Filters Section -->
  <div class="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
    <div class="p-4">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="relative">
          <input
            type="text"
            placeholder="Cari tiket..."
            v-model="filters.search"
            class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
          <i data-feather="search" class="w-4 h-4 text-gray-400 absolute left-3 top-2.5"></i>
        </div>
        <select
          v-model="filters.status"
          class="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Semua Status</option>
          <option value="open">Open</option>
          <option value="onprogress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          v-model="filters.priority"
          class="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Semua Prioritas</option>
          <option value="low">Rendah</option>
          <option value="medium">Sedang</option>
          <option value="high">Tinggi</option>
        </select>
        <select
          v-model="filters.date"
          class="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
        >
          <option value="">Semua Tanggal</option>
          <option value="today">Hari Ini</option>
          <option value="week">Minggu Ini</option>
          <option value="month">Bulan Ini</option>
        </select>
      </div>
    </div>
  </div>

  <!-- Loading State -->
  <div v-if="isLoading" class="text-center py-4">
    <i data-feather="loader" class="w-6 h-6 text-gray-500 animate-spin inline-block"></i>
    <span class="ml-2 text-gray-600">Memuat tiket...</span>
  </div>

  <!-- Tickets List -->
  <div v-else class="space-y-4">
    <div
      v-for="ticket in tickets"
      :key="ticket.code"
      class="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
    >
      <RouterLink
        :to="{ name: 'app.ticket.detail', params: { code: ticket.code } }"
        class="block p-6"
      >
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <div class="flex items-center space-x-3">
              <h3 class="text-lg font-semibold text-gray-800">{{ ticket.title }}</h3>
              <span
                class="px-3 py-1 text-xs font-medium rounded-full"
                :class="statusColors[ticket.status] || 'bg-gray-100 text-gray-700'"
              >
                {{ ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1) }}
              </span>
              <span
                class="px-3 py-1 text-xs font-medium rounded-full"
                :class="priorityColors[ticket.priority] || 'bg-gray-100 text-gray-700'"
              >
                {{ ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1) }}
              </span>
            </div>
            <p class="text-sm text-gray-500 mt-1">
              #{{ ticket.code }} • Dibuat pada {{ DateTime.fromISO(ticket.created_at).toFormat('dd MMMM yyyy, HH:mm') }}
            </p>
            <p class="text-sm text-gray-600 mt-2 line-clamp-2">{{ ticket.description }}</p>
            <div class="mt-4 flex items-center space-x-4">
              <div class="flex items-center text-sm text-gray-500">
                <i data-feather="message-square" class="w-4 h-4 mr-1"></i>
                <span>{{ ticket.ticket_replies.length }} balasan</span>
              </div>
              <div class="flex items-center text-sm text-gray-500">
                <i data-feather="clock" class="w-4 h-4 mr-1"></i>
                <span>Terakhir diupdate {{ DateTime.fromISO(ticket.updated_at).toFormat('dd MMMM yyyy, HH:mm') }}</span>
              </div>
            </div>
          </div>
          <div class="ml-4">
            <i data-feather="chevron-right" class="w-5 h-5 text-gray-400"></i>
          </div>
        </div>
      </RouterLink>
    </div>
  </div>
</template>