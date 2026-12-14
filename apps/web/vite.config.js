import path from 'node:path';
import react from '@vitejs/plugin-react';
import { createLogger, defineConfig } from 'vite';

import { readFileSync, rmSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('./package.json', 'utf-8'));
const allDeps = Object.keys(pkg.dependencies || {});

const isDev = process.env.NODE_ENV !== 'production';

console.warn = () => { };

const logger = createLogger()
const loggerError = logger.error

logger.error = (msg, options) => {
	if (options?.error?.toString().includes('CssSyntaxError: [postcss]')) {
		return;
	}

	loggerError(msg, options);
}

export default defineConfig(({ isSsrBuild }) => ({
	base: process.env.VITE_BASE_PATH || '/',
	optimizeDeps: {
		include: allDeps,
	},
	customLogger: logger,
	plugins: [
		react(),
		// Las fotos sin proyecto o permiso confirmado solo se ven en local:
		// se quitan de la compilación salvo con VITE_SHOW_PENDING=1.
		{
			name: 'omit-pending-photos',
			apply: 'build',
			writeBundle(options) {
				if (process.env.VITE_SHOW_PENDING === '1') return;
				rmSync(path.join(options.dir, 'images', 'pendientes'), { recursive: true, force: true });
			},
		},
	],
	server: {
		port: 3000,
		headers: {
			'Cross-Origin-Embedder-Policy': 'credentialless',
		},
		allowedHosts: [
			'.app-preview.com',
			'.app-preview.io',
		],
		fs: {
			strict: true,
			allow: [
				path.resolve(__dirname),
				path.join(path.resolve(__dirname, '../..'), 'node_modules'),
			],
		},
	},
	resolve: {
		extensions: ['.jsx', '.js', '.json'],
		alias: {
			'@': path.resolve(__dirname, './src'),
		},
	},
	// Paquete de prerenderizado (tools/prerender.js): todo dentro del paquete para
	// no depender de cómo Node resuelve los módulos CommonJS de las dependencias.
	ssr: {
		noExternal: true,
	},
	build: {
		outDir: isSsrBuild ? '.ssr' : (process.env.BUILD_OUT_DIR || 'dist'),
		copyPublicDir: !isSsrBuild,
		rollupOptions: {
			external: [
				'@babel/parser',
				'@babel/traverse',
				'@babel/generator',
				'@babel/types'
			],
			checks: {
				pluginTimings: false,
			}
		}
	}
}));
