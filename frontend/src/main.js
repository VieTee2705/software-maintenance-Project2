import { createApp } from "vue";
import axios from "axios";
import App from "./App.vue";
import router from "./router";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@fortawesome/fontawesome-free/css/all.min.css";

axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use((response) => {
  if (
    response.data &&
    typeof response.data === "object" &&
    response.data.success === true &&
    "data" in response.data
  ) {
    response.data = response.data.data;
  }
  return response;
});

const app = createApp(App);

app.use(router);
app.mount("#app");
