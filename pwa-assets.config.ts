import type { Preset } from '@vite-pwa/assets-generator/config';
import {
	defineConfig,
	combinePresetAndAppleSplashScreens
} from '@vite-pwa/assets-generator/config';

const iconPreset: Preset = {
	transparent: {
		sizes: [64, 192, 512],
		favicons: [[48, 'favicon.ico']],
		padding: 0.08,
		resizeOptions: {
			background: '#000080',
			fit: 'contain'
		}
	},
	maskable: {
		sizes: [512],
		padding: 0.08,
		resizeOptions: {
			background: '#000080',
			fit: 'contain'
		}
	},
	apple: {
		sizes: [180],
		padding: 0.08,
		resizeOptions: {
			background: '#000080',
			fit: 'contain'
		}
	}
};

export default defineConfig({
	headLinkOptions: {
		preset: '2023'
	},
	preset: combinePresetAndAppleSplashScreens(iconPreset, {
		padding: 0.2,
		resizeOptions: {
			background: '#000080',
			fit: 'contain'
		},
		darkResizeOptions: {
			background: '#000080',
			fit: 'contain'
		},
		linkMediaOptions: {
			log: true,
			addMediaScreen: true,
			xhtml: false
		}
	}),
	images: ['static/logo.png']
});