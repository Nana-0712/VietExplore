import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          destinations: path.resolve(__dirname, 'destinations.html'),
          destinationDetail: path.resolve(__dirname, 'destination-detail.html'),
          foods: path.resolve(__dirname, 'foods.html'),
          foodDetail: path.resolve(__dirname, 'food-detail.html'),
          restaurants: path.resolve(__dirname, 'restaurants.html'),
          culture: path.resolve(__dirname, 'culture.html'),
          cultureDetail: path.resolve(__dirname, 'culture-detail.html'),
          itinerary: path.resolve(__dirname, 'itinerary.html'),
          map: path.resolve(__dirname, 'map.html'),
          blog: path.resolve(__dirname, 'blog.html'),
          login: path.resolve(__dirname, 'login.html'),
          register: path.resolve(__dirname, 'register.html'),
          profile: path.resolve(__dirname, 'profile.html'),
          adminIndex: path.resolve(__dirname, 'admin/index.html'),
          adminDestinations: path.resolve(__dirname, 'admin/destinations.html'),
          adminFoods: path.resolve(__dirname, 'admin/foods.html'),
          adminRestaurants: path.resolve(__dirname, 'admin/restaurants.html'),
          adminCulture: path.resolve(__dirname, 'admin/culture.html'),
          adminPosts: path.resolve(__dirname, 'admin/posts.html'),
          adminReviews: path.resolve(__dirname, 'admin/reviews.html'),
          adminUsers: path.resolve(__dirname, 'admin/users.html'),
        },
      },
    },
    server: {
      host: 'localhost',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
