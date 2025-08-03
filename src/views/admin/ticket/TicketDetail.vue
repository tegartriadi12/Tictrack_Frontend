<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useTicketStore } from '@/stores/ticket'
import { storeToRefs } from 'pinia'
import feather from 'feather-icons'
import { capitalize } from 'lodash'
import { DateTime } from 'luxon'

const route = useRoute()
const ticket = ref({})
const form = ref({
  status: '',
  content: '',
})

const ticketStore = useTicketStore()
const { success, error, loading } = storeToRefs(ticketStore)
const { fetchTicket, createTicketReply } = ticketStore

const fetchTicketDetail = async () => {
  const response = await fetchTicket(route.params.code)
  ticket.value = response
  form.value.status = response.status
}

const handleSubmit = async () => {
  await createTicketReply(route.params.code, form.value)

  // Reset form jika berhasil
  if (!error.value) {
    form.value.content = ''
    await fetchTicketDetail()
  }
}

onMounted(async () => {
  await fetchTicketDetail()
  feather.replace()
})

// Refresh feather icons setiap kali loading berubah
watch(loading, () => {
  feather.replace()
})
</script>


<template>
    <div class="p-6 bg-gray-50 min-h-screen">
      <!-- Ticket Info -->
      <div class="bg-white rounded-2xl shadow-lg border border-gray-100 mb-8 transform hover:scale-[1.01] transition-all duration-300">
        <div class="p-8">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h3 class="text-xl font-bold text-gray-900 tracking-tight">{{ ticket.title }}</h3>
              <div class="mt-6 flex items-center space-x-4">
                <span class="px-4 py-1.5 text-sm font-medium rounded-full transition-colors duration-200" :class="{
                  'text-blue-800 bg-blue-100 hover:bg-blue-200': ticket.status === 'open',
                  'text-yellow-800 bg-yellow-100 hover:bg-yellow-200': ticket.status === 'onprogress',
                  'text-green-800 bg-green-100 hover:bg-green-200': ticket.status === 'resolved',
                  'text-red-800 bg-red-100 hover:bg-red-200': ticket.status === 'rejected'
                }">
                  {{ capitalize(ticket.status) }}
                </span>
                <span class="px-4 py-1.5 text-sm font-medium rounded-full transition-colors duration-200" :class="{
                  'text-red-800 bg-red-100 hover:bg-red-200': ticket.priority === 'high',
                  'text-yellow-800 bg-yellow-100 hover:bg-yellow-200': ticket.priority === 'medium',
                  'text-green-800 bg-green-100 hover:bg-green-200': ticket.priority === 'low'
                }">
                  {{ capitalize(ticket.priority) }}
                </span>
                <span class="text-sm text-gray-600 font-medium">Reported by {{ ticket.user?.name }}</span>
              </div>
            </div>
            <div class="flex items-center justify-end space-x-4">
              <button class="px-5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 font-medium hover:bg-gray-100 hover:border-gray-300 transition-all duration-200 flex items-center group">
                <i data-feather="download" class="w-5 h-5 mr-2 text-gray-500 group-hover:text-gray-700"></i>
                Download Attachment
              </button>
              <button class="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-all duration-200 flex items-center group">
                <i data-feather="check-circle" class="w-5 h-5 mr-2 text-white"></i>
                Resolve Ticket
              </button>
            </div>
          </div>
        </div>
      </div>
  
      <!-- Discussion Thread -->
      <div class="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <template v-if="ticket.ticket_replies?.length > 0">
          <div v-for="reply in ticket.ticket_replies" :key="reply.id" class="p-8 border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200">
            <div class="flex items-start space-x-5">
              <img
                :src="`https://ui-avatars.com/api/?name=${reply.user.name}&background=0D8ABC&color=fff`"
                :alt="reply.user.name"
                class="w-12 h-12 rounded-full ring-2 ring-blue-100"
              />
              <div class="flex-1">
                <div class="flex items-center justify-between">
                  <div>
                    <h4 class="text-base font-semibold text-gray-900">{{ reply.user.name }}</h4>
                    <p class="text-xs text-gray-500 mt-1">
                      {{ DateTime.fromISO(reply.created_at).toFormat('dd MMMM yyyy, HH:mm') }}
                    </p>
                  </div>
                </div>
                <div class="mt-4 text-sm text-gray-700 leading-relaxed">
                  <p>{{ reply.content }}</p>
                </div>
              </div>
            </div>
          </div>
        </template>
        <div v-else>
          <div class="p-8">
            <p class="text-sm text-gray-500 font-medium text-center">No responses yet</p>
          </div>
        </div>
  
        <!-- Form Reply -->
        <div class="p-8 border-t border-gray-100 bg-gray-50">
          <h4 class="text-base font-semibold text-gray-900 mb-5">Add a Response</h4>
          <form @submit.prevent="handleSubmit" class="space-y-6">
            <div class="grid grid-cols-1 gap-6">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Ticket Status</label>
                <select v-model="form.status"
                  class="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 transition-all duration-200 bg-white">
                  <option value="open">Open</option>
                  <option value="onprogress">On Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
            <div>
              <textarea
                v-model="form.content"
                rows="5"
                placeholder="Write your response here..."
                class="w-full px-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all duration-200 resize-none"
                :class="[
                  error?.content ? 'border-red-500 ring-red-500' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-500'
                ]"
              ></textarea>
              <p class="mt-2 text-xs text-red-500 font-medium" v-if="error?.content">
                {{ error.content.join('.') }}
              </p>
            </div>
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-4">
                <button
                  type="button"
                  class="px-5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 font-medium hover:bg-gray-100 hover:border-gray-300 transition-all duration-200 flex items-center group"
                >
                  <i data-feather="paperclip" class="w-5 h-5 mr-2 text-gray-500 group-hover:text-gray-700"></i>
                  Attach File
                </button>
              </div>
              <button
                type="submit"
                class="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-all duration-200 flex items-center group"
                :disabled="loading"
              >
                <i data-feather="send" class="w-5 h-5 mr-2 text-white"></i>
                <span>{{ loading ? 'Submitting...' : 'Submit Response' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </template>
  