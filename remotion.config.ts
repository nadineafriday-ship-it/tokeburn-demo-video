import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setConcurrency(2);
// Static assets (footage, stills, share-cards, fonts, music) live in /public.
Config.setPublicDir("public");
