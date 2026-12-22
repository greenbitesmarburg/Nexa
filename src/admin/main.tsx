import React from "react";
import { createRoot } from "react-dom/client";
import { AdminApp } from "./App";
import "./admin.css";
import "../core/character.css";

const el = document.getElementById("root")!;
createRoot(el).render(<AdminApp tenantId={new URLSearchParams(location.search).get("tenant") ?? "demo"} />);
