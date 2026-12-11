import { bindings, defineConfig, triggers } from 'cf/config';

export default defineConfig({
	worker: {
		name: 'yu-scheduler',
		compatibilityDate: '2025-11-01',
		compatibilityFlags: ['nodejs_compat'],
		workersDev: false,
		previewUrls: false,
		env: {
			ASSETS: bindings.assets()
		},
		triggers: [
			triggers.fetch({ pattern: 'yuscheduler.com/*', zone: 'yuscheduler.com' }),
			triggers.fetch({ pattern: 'www.yuscheduler.com/*', zone: 'yuscheduler.com' })
		],
		observability: { enabled: true }
	}
});
