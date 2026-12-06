import { sveltekit } from '@sveltejs/kit/vite';
import { SvelteKitPWA } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	define: {
		'process.env.NODE_ENV':
			process.env.NODE_ENV === 'production' ? '"production"' : '"development"'
	},
	plugins: [
		sveltekit(),
		SvelteKitPWA({
			strategies: 'injectManifest',
			srcDir: 'src',
			filename: 'service-worker.ts',
			base: '/',
			scope: '/',
			pwaAssets: {
				config: true,
				overrideManifestIcons: true
			},
			manifest: {
				name: 'Home Vermeylen',
				short_name: 'Vermeylen',
				description: 'De officiële app van Home Vermeylen.',
				start_url: '/',
				scope: '/',
				display: 'standalone',
				background_color: '#000080',
				theme_color: '#000080',
				lang: 'nl'
			}
		})
	],
	test: {
		include: ['src/**/*.{test,spec}.{js,ts}']
	},
	optimizeDeps: {
		exclude: ['layercake']
	}
});