import axios from 'axios';
window.axios = axios;

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Laravel Echo and Pusher setup
import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.Pusher = Pusher;

// Initialize Echo function that can be called after login
window.initializeEcho = () => {
    const token = localStorage.getItem('token');
    if (token && !window.Echo) {
        try {
            window.Echo = new Echo({
                broadcaster: 'pusher',
                key: import.meta.env.VITE_PUSHER_APP_KEY ?? 'app-key',
                cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER ?? 'mt1',
                wsHost: import.meta.env.VITE_PUSHER_HOST ?? 'ws-mt1.pusher.com',
                wsPort: import.meta.env.VITE_PUSHER_PORT ?? 80,
                wssPort: import.meta.env.VITE_PUSHER_PORT ?? 443,
                forceTLS: true,
                encrypted: true,
                disableStats: true,
                auth: {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            });
            console.log('Echo initialized successfully');
        } catch (error) {
            console.error('Failed to initialize Echo:', error);
        }
    }
};

// Initialize on load if token exists
window.initializeEcho();
