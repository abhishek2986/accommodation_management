import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PrimeReactProvider } from "@primereact/core";
import { definePreset } from "@primeuix/themes";
import Aura from "@primeuix/themes/aura";
import { AbilityProvider } from "@casl/react";
import axios from "axios";
import { Routing } from "./routing.tsx";
import { ability } from "./ability.ts";

axios.defaults.withCredentials = true;

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      window.location.pathname !== "/login"
    ) {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

const MyPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: "{violet.50}",
      500: "{violet.500}",
      950: "{violet.950}",
    },
  },
  components: {
    button: {
      root: { borderRadius: "2rem" },
    },
  },
});

const primereact = {
  theme: {
    preset: MyPreset,
    options: {
      darkModeSelector: ".my-app-dark",
    },
  },
  license: "PrimeUI-Commercial-Key...",
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrimeReactProvider {...primereact}>
      <AbilityProvider value={ability}>
        <Routing />
      </AbilityProvider>
    </PrimeReactProvider>
  </StrictMode>,
);
