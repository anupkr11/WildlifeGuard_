export const api = (import.meta.env.VITE_INCIDENT_API || (["localhost","127.0.0.1"].includes(location.hostname) ? "http://localhost:3000" : "https://wildlifeguard-backend.onrender.com")) + "/incidents";
export const categories = ["Human–wildlife conflict","Suspected poaching","Habitat damage","Injured animal","Other"];
