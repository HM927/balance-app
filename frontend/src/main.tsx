import {createRoot} from "react-dom/client";
import App from "./App";

const container = document.getElementById("react-root");

if (container === null) {
    throw new Error("Reactの表示先がありません");
}

createRoot(container).render(<App />);