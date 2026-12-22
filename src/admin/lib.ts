// Entry point for installing the admin dashboard as a component, rather
// than hosting the standalone dist-admin/ build — see IMPLEMENTATION.md
// "Embedding the admin dashboard". Import "@topintech/nexa-widget/admin"
// and its "/admin/style.css" alongside it.
export { AdminApp } from "./App";
import "./admin.css";
import "../core/character.css";
