import { ChakraProvider, extendTheme } from "@chakra-ui/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Home from "./Home";
import "./styles/globals.css";

const theme = extendTheme({
	fonts: {
		heading: "'LINE Seed JP', sans-serif",
		body: "'LINE Seed JP', sans-serif",
	},
	components: {
		Component: {
			zIndex: 1,
		},
		Heading: {
			baseStyle: {
				zIndex: 1,
				color: "gray.700",
				fontWeight: 700,
				letterSpacing: "-0.02em",
				lineHeight: 1.15,
				textWrap: "balance",
			},
		},
		Text: {
			baseStyle: {
				zIndex: 1,
				color: "gray.700",
				fontWeight: 400,
				letterSpacing: "normal",
				lineHeight: 1.75,
			},
		},
		Tag: {
			baseStyle: {
				fontWeight: 700,
				letterSpacing: "normal",
			},
		},
		Th: {
			baseStyle: {
				fontWeight: 700,
				fontSize: "sm",
				letterSpacing: "normal",
				textTransform: "none",
			},
		},
		Td: {
			baseStyle: {
				fontSize: "sm",
			},
		},
	},
});

const root = document.getElementById("root");
if (!root) throw new Error("Portfolio root element is missing");

createRoot(root).render(
	<StrictMode>
		<ChakraProvider theme={theme}>
			<Home />
		</ChakraProvider>
	</StrictMode>,
);
