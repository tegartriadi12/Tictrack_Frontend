import { defineStore } from "pinia"
import { axiosInstance } from '@/plugins/axios'
import { handleError } from "@/helpers/errorHelper"
import router  from "../router/index";

export const useTicketStore = defineStore("ticket", {
    state: () => ({
        tickets: [],
        statistic: null,
        loading: false,
        error: null,
        success: null,
    }),

    actions: {
        async fetchTickets(params) {
            this.loading = true

            try {
                const response = await axiosInstance.get('ticket', { params })
                this.tickets = response.data.data
            } catch (error) {
                this.error = handleError(error)
            } finally{
                this.loading = false
            }
        },

        async fetchTicket(code) {
            this.loading = true
            this.error = null

            try {
                const response = await axiosInstance.get(`ticket/${code}`)
                return response.data.data
            } catch (error) {
                this.error = handleError(error)
                return null
            } finally {
                this.loading = false
            }
        },

        async createTicket(payload) {
            this.loading = true

            try {
                const response = await axiosInstance.post(`/ticket`, payload)

                this.success = response.data.message

                router.push({ name: 'app.dashboard'})
            } catch (error) {
                this.error = handleError(error)
            } finally {
                this.loading = false
            }
        },

        async createTicketReply(code, payload) {
            this.loading = true;
            this.success = null;
            this.error = null;
        
            try {
                // Gunakan template literal untuk menyisipkan `code` ke dalam URL
                const response = await axiosInstance.post(`/ticket-reply/${code}`, payload);
        
                this.success = response.data.message;
        
                return response.data.data;
            } catch (error) {
                this.error = handleError(error);
                return null; // Opsional, bisa dikembalikan null jika ingin hasil eksplisit saat error
            } finally {
                this.loading = false;
            }
        }
        
    }
})