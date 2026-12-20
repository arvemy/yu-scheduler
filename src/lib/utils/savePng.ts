const SCALE = 2;

/** Size of the image an element becomes, in pixels. */
export const pngSize = (element: HTMLElement): { width: number; height: number } => ({
	width: element.offsetWidth * SCALE,
	height: element.offsetHeight * SCALE
});

/** Draw an element as a PNG and download it. Throws when it can't be drawn. */
export const savePng = async (element: HTMLElement, filename: string): Promise<void> => {
	const { domToBlob } = await import('modern-screenshot');
	await document.fonts.ready;
	const blob = await domToBlob(element, { scale: SCALE, backgroundColor: '#ffffff' });

	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.download = filename;
	link.href = url;
	link.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
};
