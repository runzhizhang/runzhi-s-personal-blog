import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";

localStorage.removeItem("blogToken");

createRoot(document.getElementById("root")!).render(<App />);
