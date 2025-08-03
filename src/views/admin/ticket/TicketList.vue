<script setup>
    import { onMounted, ref, watch } from 'vue'
    import { useTicketStore } from '@/stores/ticket'
    import { storeToRefs } from 'pinia'
    import { capitalize, debounce } from 'lodash'
    import feather from 'feather-icons'
    import { DateTime } from 'luxon'

    const ticketStore = useTicketStore()
    const { tickets } = storeToRefs(ticketStore)
    const { fetchTickets } = ticketStore

    const filters = ref({
        search: '',
        status: '',
        priority: '',
        date: ''
    })

    watch(filters, debounce(async () => {
        await fetchTickets(filters.value)
    }, 300),{deep: true})

    onMounted(async () => {
        await fetchTickets()
        feather.replace()
    })

</script>

<template>
  <div class="p-6 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 min-h-screen">
    <!-- Filters and Actions -->
    <div class="bg-white rounded-2xl shadow-xl border border-gray-100 mb-8 transform hover:shadow-2xl transition-all duration-300">
      <div class="p-8 bg-gradient-to-r from-white to-blue-50/50 rounded-t-2xl">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <!-- Search -->
          <div class="relative">
            <input
              type="text"
              v-model="filters.search"
              placeholder="Search tickets..."
              class="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 transition-all duration-200 bg-white hover:bg-indigo-50/50 shadow-sm"
            />
            <i data-feather="search" class="w-5 h-5 text-indigo-400 absolute left-4 top-3.5 group-hover:text-indigo-600 transition-colors duration-200"></i>
          </div>
          <!-- Status Filter -->
          <select
            v-model="filters.status"
            class="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 transition-all duration-200 bg-white hover:bg-indigo-50/50 shadow-sm"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="onprogress">On Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
          <!-- Priority Filter -->
          <select
            v-model="filters.priority"
            class="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 transition-all duration-200 bg-white hover:bg-indigo-50/50 shadow-sm"
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <!-- Date Filter -->
          <select
            class="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500 transition-all duration-200 bg-white hover:bg-indigo-50/50 shadow-sm"
          >
            <option value="">All Dates</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Tickets Table -->
    <div class="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gradient-to-r from-blue-50 to-indigo-50">
            <tr>
              <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Ticket ID
              </th>
              <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Title
              </th>
              <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Reporter
              </th>
              <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Priority
              </th>
              <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Date
              </th>
              <th class="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-100">
            <tr v-for="ticket in tickets" :key="ticket.code" class="hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30 transition-all duration-200">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                <span class="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">#{{ ticket.code }}</span>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm text-gray-800 font-medium">{{ ticket.title }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <img
                    :src="`https://ui-avatars.com/api/?name=${ticket.user.name}&background=0D8ABC&color=fff`"
                    :alt="ticket.user.name"
                    class="w-8 h-8 rounded-full ring-2 ring-indigo-200 hover:ring-indigo-400 transition-all duration-200"
                  />
                  <span class="ml-3 text-sm text-gray-800 font-medium">{{ ticket.user.name }}</span>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 shadow-sm" :class="{
                  'text-blue-800 bg-blue-200/70 hover:bg-blue-300': ticket.status === 'open',
                  'text-yellow-800 bg-yellow-200/70 hover:bg-yellow-300': ticket.status === 'onprogress',
                  'text-green-800 bg-green-200/70 hover:bg-green-300': ticket.status === 'resolved',
                  'text-red-800 bg-red-200/70 hover:bg-red-300': ticket.status === 'rejected'
                }">
                  {{ capitalize(ticket.status) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-4 py-1.5 text-xs font-semibold rounded-full transition-all duration-200 shadow-sm" :class="{
                  'text-red-800 bg-red-200/70 hover:bg-red-300': ticket.priority === 'high',
                  'text-yellow-800 bg-yellow-200/70 hover:bg-yellow-300': ticket.priority === 'medium',
                  'text-green-800 bg-green-200/70 hover:bg-green-300': ticket.priority === 'low'
                }">
                  {{ capitalize(ticket.priority) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {{ DateTime.fromISO(ticket.created_at).toFormat('dd MMMM yyyy HH:mm') }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <RouterLink
                  :to="{ name: 'admin.ticket.detail', params: { code: ticket.code } }"
                  class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-sm"
                >
                  <i data-feather="message-square" class="w-5 h-5 mr-2 text-white"></i>
                  Respond
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>