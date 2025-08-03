<script setup>
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

const authStore = useAuthStore()
const { loading, error } = storeToRefs(authStore)
const { register } = authStore

const form = ref({
    name: '',
    email: '',
    password: ''
})

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const confirmPassword = ref('')

const handleSubmit = async () => {
    try {
        if (form.value.password !== confirmPassword.value) {
            throw new Error('Password tidak cocok')
        }
        await register(form.value)
    } catch (err) {
        console.error('Registration error:', err.message)
    }
}

const togglePassword = () => {
    showPassword.value = !showPassword.value
}

const toggleConfirmPassword = () => {
    showConfirmPassword.value = !showConfirmPassword.value
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="handleSubmit">
    <!-- Name -->
    <div>
      <label for="name" class="block text-sm font-medium text-gray-700">Nama Lengkap</label>
      <div class="mt-1 relative">
        <input
          type="text"
          id="name"
          name="name"
          v-model="form.name"
          required
          class="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          placeholder="Masukkan nama lengkap"
        >
        <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <i data-feather="user" class="w-4 h-4 text-gray-400"></i>
        </div>
      </div>
    </div>

    <!-- Email -->
    <div>
      <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
      <div class="mt-1 relative">
        <input
          type="email"
          id="email"
          name="email"
          v-model="form.email"
          required
          class="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          placeholder="nama@perusahaan.com"
        >
        <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <i data-feather="mail" class="w-4 h-4 text-gray-400"></i>
        </div>
      </div>
    </div>

    <!-- Password -->
    <div>
      <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
      <div class="mt-1 relative">
        <input
          :type="showPassword ? 'text' : 'password'"
          id="password"
          name="password"
          v-model="form.password"
          required
          class="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          placeholder="••••••••"
        >
        <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
          <button
            type="button"
            @click="togglePassword"
            class="text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            <i :data-feather="showPassword ? 'eye-off' : 'eye'" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Confirm Password -->
    <div>
      <label for="confirmPassword" class="block text-sm font-medium text-gray-700">Konfirmasi Password</label>
      <div class="mt-1 relative">
        <input
          :type="showConfirmPassword ? 'text' : 'password'"
          id="confirmPassword"
          name="confirmPassword"
          v-model="confirmPassword"
          required
          class="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          :class="{ 'border-red-300 focus:border-red-500 focus:ring-red-500': form.password && confirmPassword && form.password !== confirmPassword }"
          placeholder="••••••••"
        >
        <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
          <button
            type="button"
            @click="toggleConfirmPassword"
            class="text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            <i :data-feather="showConfirmPassword ? 'eye-off' : 'eye'" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
      <div v-if="form.password && confirmPassword && form.password !== confirmPassword" class="text-red-500 text-sm mt-1">
        Password tidak cocok
      </div>
    </div>

    <!-- Terms & Conditions -->
    <div class="flex items-start">
      <input type="checkbox" id="terms" name="terms" required
        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-0.5">
      <label for="terms" class="ml-2 block text-sm text-gray-700">
        Saya setuju dengan <a href="#" class="text-blue-600 hover:text-blue-800">Syarat & Ketentuan</a> dan <a href="#" class="text-blue-600 hover:text-blue-800">Kebijakan Privasi</a>
      </label>
    </div>

    <!-- Submit Button -->
    <div>
      <button
        type="submit"
        :disabled="loading || (form.password && confirmPassword && form.password !== confirmPassword)"
        class="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
      >
        {{ loading ? 'Memproses...' : 'Daftar' }}
      </button>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="text-red-500 text-sm text-center mt-2">
      {{ error }}
    </div>
  </form>

  <!-- Divider -->
  <div class="mt-6">
    <div class="relative">
      <div class="absolute inset-0 flex items-center">
        <div class="w-full border-t border-gray-200"></div>
      </div>
      <div class="relative flex justify-center text-sm">
        <span class="px-2 bg-white text-gray-500">Atau</span>
      </div>
    </div>
  </div>

  <!-- Login Link -->
  <div class="mt-6 text-center">
    <p class="text-sm text-gray-600">
      Sudah punya akun?
      <RouterLink :to="{ name: 'login' }" class="font-medium text-blue-600 hover:text-blue-800">
        Masuk sekarang
      </RouterLink>
    </p>
  </div>
</template>