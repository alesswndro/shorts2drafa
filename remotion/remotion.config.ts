import fs from 'fs';
import {Config} from '@remotion/cli/config';
// navegador da nuvem; no PC (Windows/Mac) o Remotion baixa o próprio
const CLOUD = '/opt/pw-browsers/chromium_headless_shell';
if (fs.existsSync(CLOUD)) Config.setBrowserExecutable(CLOUD);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);

