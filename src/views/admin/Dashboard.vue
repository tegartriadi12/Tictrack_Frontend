<script setup>
import { onMounted, watch, ref, computed } from 'vue'
import { Chart } from 'chart.js/auto'
import { useDashboardStore } from '@/stores/dashboard'
import { useTicketStore } from '@/stores/ticket'
import { storeToRefs } from 'pinia'
import feather from 'feather-icons'
import { capitalize } from 'lodash'
import { DateTime } from 'luxon'

const dashboardStore = useDashboardStore()
const { statistic } = storeToRefs(dashboardStore)
const { fetchStatistics } = dashboardStore

const ticketStore = useTicketStore()
const { tickets } = storeToRefs(ticketStore)
const { fetchTickets } = ticketStore

// State untuk interaktivitas
const isLoading = ref(true)
const selectedTimeRange = ref('30d')
const activeCard = ref(null)

const toggleTicketMenu = (ticket) => {
    ticket.showMenu = !ticket.showMenu
}

const setActiveCard = (cardType) => {
    activeCard.value = activeCard.value === cardType ? null : cardType
}

// Computed untuk animasi statistik
const animatedStats = computed(() => {
    if (!statistic.value) return null
    return {
        total: statistic.value.total_tickets || 0,
        active: statistic.value.active_tickets || 0,
        resolved: statistic.value.resolved_tickets || 0,
        avgTime: statistic.value.avg_resolution_time || 0
    }
})

let chart = null

watch(statistic, () => {
    if(statistic.value && chart){
        chart.data.datasets[0].data = [
            statistic.value.status_distribution?.open || 0,
            statistic.value.status_distribution?.onprogress || 0,
            statistic.value.status_distribution?.resolved || 0,
            statistic.value.status_distribution?.rejected || 0,
        ]
        chart.update('active')
    }
}, {deep: true})

const getStatusColor = (status) => {
    const colors = {
        open: 'bg-blue-100 text-blue-800 border-blue-200',
        onprogress: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        resolved: 'bg-green-100 text-green-800 border-green-200',
        rejected: 'bg-red-100 text-red-800 border-red-200'
    }
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200'
}

const getStatusIcon = (status) => {
    const icons = {
        open: 'circle',
        onprogress: 'clock',
        resolved: 'check-circle',
        rejected: 'x-circle'
    }
    return icons[status] || 'help-circle'
}

onMounted(async () => {
    try {
        await Promise.all([fetchTickets(), fetchStatistics()])
        
        const statusCtx = document.getElementById('statusChart')?.getContext('2d')

        if(statusCtx && statistic.value){
            chart = new Chart(statusCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Terbuka', 'Sedang Dikerjakan', 'Selesai', 'Ditolak'],
                    datasets: [{
                        data: [
                            statistic.value.status_distribution?.open || 0,
                            statistic.value.status_distribution?.onprogress || 0,
                            statistic.value.status_distribution?.resolved || 0,
                            statistic.value.status_distribution?.rejected || 0
                        ], 
                        backgroundColor: [
                            '#3B82F6',
                            '#F59E0B',
                            '#10B981',
                            '#EF4444'
                        ],
                        borderWidth: 0,
                        hoverBorderWidth: 3,
                        hoverBorderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                usePointStyle: true,
                                padding: 20,
                                font: {
                                    size: 12,
                                    family: 'Inter, sans-serif'
                                }
                            }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                            titleColor: '#fff',
                            bodyColor: '#fff',
                            cornerRadius: 8,
                            padding: 12
                        }
                    },
                    cutout: '65%',
                    animation: {
                        animateRotate: true,
                        duration: 1000
                    }
                }
            })
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error)
    } finally {
        isLoading.value = false
        setTimeout(() => feather.replace(), 100)
    }
})
</script>

<template>
    <!-- Header dengan filter -->
    <div class="mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
                <h1 class="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p class="text-gray-600 mt-1">Selamat datang kembali! Berikut ringkasan sistem tiket Anda.</p>
            </div>
            <div class="flex items-center space-x-3">
                <select 
                    v-model="selectedTimeRange" 
                    class="px-4 py-2 border border-gray-200 rounded-lg bg-white text-sm font-medium text-gray-700 hover:border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                >
                    <option value="7d">7 Hari Terakhir</option>
                    <option value="30d">30 Hari Terakhir</option>
                    <option value="90d">3 Bulan Terakhir</option>
                </select>
                <button class="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2">
                    <i data-feather="refresh-cw" class="w-4 h-4"></i>
                    <span>Refresh</span>
                </button>
            </div>
        </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div v-for="i in 4" :key="i" class="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 animate-pulse">
            <div class="flex items-center justify-between">
                <div class="space-y-3">
                    <div class="h-4 bg-gray-200 rounded w-20"></div>
                    <div class="h-8 bg-gray-200 rounded w-16"></div>
                </div>
                <div class="w-12 h-12 bg-gray-200 rounded-xl"></div>
            </div>
            <div class="mt-4 space-y-2">
                <div class="h-3 bg-gray-200 rounded w-12"></div>
                <div class="h-3 bg-gray-200 rounded w-24"></div>
            </div>
        </div>
    </div>

    <!-- Statistics Cards -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <!-- Total Tickets Card -->
        <div 
            class="stat-card bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-sm p-6 border border-blue-200 hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
            :class="{ 'ring-2 ring-blue-500 shadow-lg': activeCard === 'total' }"
            @click="setActiveCard('total')"
        >
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-blue-700">Total Tiket</p>
                    <h3 class="text-3xl font-bold text-blue-900 mt-2 transition-all duration-500">
                        {{ animatedStats?.total || 0 }}
                    </h3>
                </div>
                <div class="p-4 bg-blue-500 rounded-2xl shadow-lg">
                    <i data-feather="tag" class="w-6 h-6 text-white"></i>
                </div>
            </div>
            <div class="mt-6 flex items-center text-sm">
                <span class="text-green-600 flex items-center bg-green-100 px-2 py-1 rounded-full">
                    <i data-feather="trending-up" class="w-3 h-3 mr-1"></i>
                    +12%
                </span>
                <span class="text-blue-600 ml-3 font-medium">vs bulan lalu</span>
            </div>
        </div>

        <!-- Active Tickets Card -->
        <div 
            class="stat-card bg-gradient-to-br from-amber-50 to-amber-100 rounded-2xl shadow-sm p-6 border border-amber-200 hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
            :class="{ 'ring-2 ring-amber-500 shadow-lg': activeCard === 'active' }"
            @click="setActiveCard('active')"
        >
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-amber-700">Tiket Aktif</p>
                    <h3 class="text-3xl font-bold text-amber-900 mt-2 transition-all duration-500">
                        {{ animatedStats?.active || 0 }}
                    </h3>
                </div>
                <div class="p-4 bg-amber-500 rounded-2xl shadow-lg">
                    <i data-feather="clock" class="w-6 h-6 text-white"></i>
                </div>
            </div>
            <div class="mt-6 flex items-center text-sm">
                <span class="text-red-600 flex items-center bg-red-100 px-2 py-1 rounded-full">
                    <i data-feather="trending-down" class="w-3 h-3 mr-1"></i>
                    -3%
                </span>
                <span class="text-amber-600 ml-3 font-medium">vs bulan lalu</span>
            </div>
        </div>

        <!-- Resolved Tickets Card -->
        <div 
            class="stat-card bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl shadow-sm p-6 border border-emerald-200 hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
            :class="{ 'ring-2 ring-emerald-500 shadow-lg': activeCard === 'resolved' }"
            @click="setActiveCard('resolved')"
        >
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-emerald-700">Selesai</p>
                    <h3 class="text-3xl font-bold text-emerald-900 mt-2 transition-all duration-500">
                        {{ animatedStats?.resolved || 0 }}
                    </h3>
                </div>
                <div class="p-4 bg-emerald-500 rounded-2xl shadow-lg">
                    <i data-feather="check-circle" class="w-6 h-6 text-white"></i>
                </div>
            </div>
            <div class="mt-6 flex items-center text-sm">
                <span class="text-green-600 flex items-center bg-green-100 px-2 py-1 rounded-full">
                    <i data-feather="trending-up" class="w-3 h-3 mr-1"></i>
                    +8%
                </span>
                <span class="text-emerald-600 ml-3 font-medium">vs bulan lalu</span>
            </div>
        </div>

        <!-- Average Time Card -->
        <div 
            class="stat-card bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl shadow-sm p-6 border border-purple-200 hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1"
            :class="{ 'ring-2 ring-purple-500 shadow-lg': activeCard === 'avgTime' }"
            @click="setActiveCard('avgTime')"
        >
            <div class="flex items-center justify-between">
                <div>
                    <p class="text-sm font-medium text-purple-700">Rata-rata Waktu</p>
                    <h3 class="text-3xl font-bold text-purple-900 mt-2 transition-all duration-500">
                        {{ animatedStats?.avgTime || 0 }}<span class="text-lg">h</span>
                    </h3>
                </div>
                <div class="p-4 bg-purple-500 rounded-2xl shadow-lg">
                    <i data-feather="zap" class="w-6 h-6 text-white"></i>
                </div>
            </div>
            <div class="mt-6 flex items-center text-sm">
                <span class="text-green-600 flex items-center bg-green-100 px-2 py-1 rounded-full">
                    <i data-feather="trending-down" class="w-3 h-3 mr-1"></i>
                    -15%
                </span>
                <span class="text-purple-600 ml-3 font-medium">vs bulan lalu</span>
            </div>
        </div>
    </div>

    <!-- Charts and Recent Tickets -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <!-- Recent Tickets -->
        <div class="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div class="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                <div class="flex items-center justify-between">
                    <div>
                        <h3 class="text-xl font-semibold text-gray-900">Tiket Terbaru</h3>
                        <p class="text-sm text-gray-500 mt-1">Aktivitas terkini sistem tiket</p>
                    </div>
                    <a href="#" class="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200">
                        <span>Lihat Semua</span>
                        <i data-feather="arrow-right" class="w-4 h-4 ml-2"></i>
                    </a>
                </div>
            </div>
            
            <div class="divide-y divide-gray-50">
                <div v-if="!tickets || tickets.length === 0" class="p-8 text-center text-gray-500">
                    <i data-feather="inbox" class="w-12 h-12 mx-auto mb-4 text-gray-300"></i>
                    <p class="text-lg font-medium">Belum ada tiket</p>
                    <p class="text-sm">Tiket baru akan muncul di sini</p>
                </div>
                
                <div v-else v-for="ticket in tickets" :key="ticket.code" 
                     class="p-6 hover:bg-gray-50 transition-colors duration-200 group">
                    <div class="flex items-center justify-between">
                        <div class="flex-1">
                            <div class="flex items-start justify-between">
                                <div>
                                    <h4 class="text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200">
                                        {{ ticket.title }}
                                    </h4>
                                    <p class="text-sm text-gray-500 mt-1 flex items-center">
                                        <i data-feather="hash" class="w-3 h-3 mr-1"></i>
                                        {{ ticket.code }}
                                    </p>
                                </div>
                                <div class="relative ml-4">
                                    <button @click="toggleTicketMenu(ticket)" 
                                            class="text-gray-400 hover:text-gray-600 p-2 rounded-lg hover:bg-gray-100 transition-all duration-200">
                                        <i data-feather="more-vertical" class="w-5 h-5"></i>
                                    </button>
                                    <div v-show="ticket.showMenu"
                                         class="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-5 duration-200">
                                        <a :href="`/ticket/${ticket.code}`"
                                           class="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150">
                                            <i data-feather="eye" class="w-4 h-4 mr-3 text-gray-400"></i>
                                            Lihat Detail
                                        </a>
                                        <a href="#"
                                           class="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150">
                                            <i data-feather="edit-3" class="w-4 h-4 mr-3 text-gray-400"></i>
                                            Edit Tiket
                                        </a>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="flex items-center mt-4 space-x-4">
                                <span 
                                    :class="getStatusColor(ticket.status)"
                                    class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border"
                                >
                                    <i :data-feather="getStatusIcon(ticket.status)" class="w-3 h-3 mr-1"></i>
                                    {{ capitalize(ticket.status) }}
                                </span>
                                <span class="text-xs text-gray-500 flex items-center">
                                    <i data-feather="calendar" class="w-3 h-3 mr-1"></i>
                                    {{ DateTime.fromISO(ticket.created_at).toRelative() }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Status Distribution Chart -->
        <div class="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <div class="mb-6">
                <h3 class="text-xl font-semibold text-gray-900">Distribusi Status</h3>
                <p class="text-sm text-gray-500 mt-1">Pembagian tiket berdasarkan status</p>
            </div>
            <div class="relative h-80">
                <canvas id="statusChart" class="max-h-full"></canvas>
            </div>
        </div>
    </div>
</template>

<style scoped>
.stat-card {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.stat-card:hover {
    transform: translateY(-4px) scale(1.02);
}

@keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}

.animate-in {
    animation: fadeIn 0.3s ease-out;
}

.fade-in {
    animation: fadeIn 0.2s ease-out;
}

.slide-in-from-top-5 {
    animation: slideInFromTop 0.2s ease-out;
}

@keyframes slideInFromTop {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
}

/* Gradient text effect */
.text-gradient {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

/* Custom scrollbar untuk area tiket */
.divide-y::-webkit-scrollbar {
    width: 6px;
}

.divide-y::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 10px;
}

.divide-y::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 10px;
}

.divide-y::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
}
</style>