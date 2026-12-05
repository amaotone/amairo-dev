export {};

declare global {
	interface Window {
		dataLayer?: unknown[];
		gtag?: (...parameters: unknown[]) => void;
	}
}

const measurementId = "G-73SYCYP300";
window.dataLayer ??= [];
const dataLayer = window.dataLayer;

function gtag(..._parameters: unknown[]): void {
	// biome-ignore lint/complexity/noArguments: Google tag consumes the arguments object in dataLayer.
	dataLayer.push(arguments);
}

window.gtag = gtag;
gtag("js", new Date());
gtag("config", measurementId, { page_path: location.pathname });

const script = document.createElement("script");
script.async = true;
script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
document.head.append(script);
