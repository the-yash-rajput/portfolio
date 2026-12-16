import {defineConfig} from "astro/config";

export default defineConfig({
  site: "https://yashrajput.in",
  // Port 3000 keeps the Dockerfile's EXPOSE and `npm start` working unchanged.
  server: {port: 3000, host: true},
  devToolbar: {enabled: false}
});
