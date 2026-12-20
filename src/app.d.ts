// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** Page open over the week on phones and tablets */
			view?: 'courses' | 'add' | 'program' | 'block' | 'saved';
			/** Search the "Add courses" page starts with */
			query?: string;
		}
		// interface Platform {}
	}
}

export {};
