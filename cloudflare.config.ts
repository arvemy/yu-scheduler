import { bindings, defineConfig, triggers } from 'cf/config';

export default defineConfig(({ isPreview }) => ({
	worker: {
		name: 'yu-scheduler',
		compatibilityDate: '2025-11-01',
		compatibilityFlags: ['nodejs_compat'],
		workersDev: false,
		previewUrls: true,
		env: {
			ASSETS: bindings.assets()
		},
		// Previews have an address of their own, and can't be uploaded with routes.
		triggers: isPreview
			? []
			: [
					triggers.fetch({ pattern: 'yuscheduler.com/*', zone: 'yuscheduler.com' }),
					triggers.fetch({ pattern: 'www.yuscheduler.com/*', zone: 'yuscheduler.com' })
				],
		observability: { enabled: true }
	}
}));
