import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PrimeReactProvider } from "@primereact/core";
import { definePreset } from "@primeuix/themes";
import Aura from "@primeuix/themes/aura";
import { AbilityProvider } from "@casl/react";
import { Routing } from "./routes/AppRoutes.tsx";
import { ability } from "./lib/ability.ts";

const appPreset = definePreset(Aura, {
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

const primeReactConfig = {
  theme: {
    preset: appPreset,
    options: {
      darkModeSelector: ".my-app-dark",
    },
  },
  license: "PrimeUI-Commercial-Key...",
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrimeReactProvider {...primeReactConfig}>
      <AbilityProvider value={ability}>
        <Routing />
      </AbilityProvider>
    </PrimeReactProvider>
  </StrictMode>,
);
