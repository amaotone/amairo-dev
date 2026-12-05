import { createRoot } from "react-dom/client";
import "./analytics";
import { App } from "./App";
import { phrases } from "./data/phrases";
import "./style.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing app root");

createRoot(root).render(
	<App
		phrases={phrases}
		initialId={new URLSearchParams(location.search).get("id")}
	/>,
);
