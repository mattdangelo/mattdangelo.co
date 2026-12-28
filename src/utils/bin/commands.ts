import { getQuote } from '../api';
import { getReadme } from '../api';
import { pickImage } from '../pickImage';
import { shrinkImage } from '../shrinkImage';
import { sortByHue } from '../sortByHue';

import * as bin from './index';
import config from '../../../config.json';

// Help
export const help = async (args: string[]): Promise<string> => {
  const commands = Object.keys(bin).sort().join(', ');
  let c = '';
  for (let i = 1; i <= Object.keys(bin).sort().length; i++) {
    if (i % 7 === 0) {
      c += Object.keys(bin).sort()[i - 1] + '\n';
    } else {
      c += Object.keys(bin).sort()[i - 1] + ' ';
    }
  }
  return `
Welcome! Here are all the available commands:
\n${c}\n
[tab]: trigger completion.
[ctrl+l]/clear: clear terminal.\n
Type 'sumfetch' to display summary.

<span class="text-light-green dark:text-dark-green">New! Try 'imgseg' to extract colours from an image</span>
`;
};

// About
export const about = async (args: string[]): Promise<string> => {
  return `
Hi! I'm ${config.name}. Welcome to my site

More about me:
'sumfetch' - short summary.
'readme' - my github readme.`;
};

// Donate
export const donate = async (args: string[]): Promise<string> => {
  return `
  ${config.donate_urls.bitcoin}
`;
};

// Contact
export const email = async (args: string[]): Promise<string> => {
  window.open(`mailto:${config.email}`);
  return `re
Opening mailto:${config.email}...`;
};

export const github = async (args: string[]): Promise<string> => {
  window.open(`https://github.com/${config.social.github}/`);

  return `
Opening Github...`;
};

export const linkedin = async (args: string[]): Promise<string> => {
  window.open(`https://www.linkedin.com/in/${config.social.linkedin}/`);

  return `
Opening LinkedIn...`;
};

export const echo = async (args: string[]): Promise<string> => {
  return args.join(' ');
};

export const whoami = async (args: string[]): Promise<string> => {
  return `
${config.ps1_username}`;
};

export const ls = async (args: string[]): Promise<string> => {
  return `
bin
dev
etc
home
lib
mnt
opt
root
usr
var`;
};

export const date = async (args: string[]): Promise<string> => {
  return new Date().toString();
};

export const sudo = async (args?: string[]): Promise<string> => {
  return `
Permission denied: this incident might be reported?`;
};

export const quote = async (args: string[]): Promise<string> => {
  const data = await getQuote();
  return data.quote;
};

export const readme = async (args: string[]): Promise<string> => {
  const readme = await getReadme();
  return `
Opening GitHub README...\n
  ${readme}`;
};

// Extract a colour palette from an image on the user's device. The image is
// processed in the browser and never uploaded.
export const imgseg = async (args: string[]): Promise<string> => {
  const verbose = args.includes('-v');
  const [count = '5', ...extra] = args.filter((arg) => arg && arg !== '-v');
  const colors = Number(count);
  if (extra.length || !Number.isInteger(colors) || colors < 2 || colors > 10) {
    return `
Usage: imgseg [-v] [colours]
Pick an image to extract its main colours (2-10, default 5).
-v: also show each colour's hex code and how much of the image it covers.`;
  }

  // Open the picker before loading anything, while the key press still counts
  // as a user action.
  const file = await pickImage();
  if (!file) {
    return `
imgseg: no image selected.`;
  }

  let bitmap: ImageBitmap | undefined;
  try {
    // Loaded on demand: the WebAssembly module is about 250 KB.
    const { fromImage, DEFAULT_MAX_BYTES, DEFAULT_MAX_PIXELS } =
      await import('@mattdangelo/palettegen');
    // Same limits fromImage applies to a File, checked here because it is
    // handed an already decoded (and shrunk) bitmap instead.
    if (file.size > DEFAULT_MAX_BYTES) {
      throw new Error(`image file is too large (${file.size} bytes)`);
    }
    bitmap = await createImageBitmap(file);
    if (bitmap.width * bitmap.height > DEFAULT_MAX_PIXELS) {
      throw new Error(`image is too large (${bitmap.width}x${bitmap.height})`);
    }
    bitmap = await shrinkImage(bitmap);
    const palette = await fromImage(bitmap, { colors });
    const swatches = sortByHue(palette.colors).map(
      ({ r, g, b, hex, share }) => {
        const isLight = (r * 299 + g * 587 + b * 114) / 1000 > 128;
        const text = isLight ? '#000' : '#fff';
        const label = verbose
          ? `${hex}\n${(share * 100).toFixed(1)}%`
          : '&nbsp;'.repeat(hex.length);
        return `<span style="display:inline-block;text-align:center;padding:1em;background-color:${hex};color:${text}">${label}</span>`;
      },
    );
    return `\n${swatches.join('')}\n`;
  } catch (error) {
    console.error(error);
    return `
imgseg: couldn't read that image. It may be corrupt, too large or in a format your browser doesn't support.`;
  } finally {
    bitmap?.close();
  }
};

// Width (in characters) of the ASCII art column in sumfetch, including padding.
const SUMFETCH_ART_WIDTH = 34;

export const sumfetch = (args?: string[]): string => {
  const output = `
       o8%8888,                   <span class="icon"></span> sumfetch        
     o88%8888888.                 -----------
    8'-    -:8888b                <span class="icon"></span> ABOUT
   8'         8888                <span class="icon"></span> ${config.name}
  d8.-=. ,==-.:888b               <span class="icon"></span> Adelaide  Melbourne
  >8 '~\' :'~' d8888               <span class="icon"></span> B.E. (Honours) (Software)
  88         ,88888               <span class="icon"></span> Sr. Backend Engineer
  88b. '-~  ':88888               -----------
  888b ~==~ .:88888               <span class="icon"></span> CONTACT 
  88888o--:':::8888               <span class="icon"></span> <u><a href="mailto:${config.email}" target="_blank">${config.email}</a></u>
  88888| :::' 8888b               <span class="icon"></span> <u><a href="https://github.com/${config.social.github}" target="_blank">github.com/${config.social.github}</a></u>
  8888^^'       8888b             <span class="icon"></span> <u><a href="https://linkedin.com/in/${config.social.linkedin}" target="_blank">linkedin.com/in/${config.social.linkedin}</a></u>
 d888           ,%888b.           -----------
d88%            %%%8--'-.         <span class="icon"></span> LATELY 
/88:.__ ,       _%-' --- -        <span class="icon">ﰌ</span> <u><a href="https://www.strava.com/athletes/${config.social.strava}" target="_blank">strava.com/athletes/${config.social.strava}</a></u>
   '''::===..-'   =  --.  '       <span class="icon"></span> <u><a href="https://pragprog.com/titles/aapsql/high-performance-postgresql-for-rails/" target="_blank">High Performance PostgreSQL for Rails</a></u>
`;

  // Art and info side by side don't fit on a phone, so also build a stacked
  // version (art above info). CSS shows one or the other (see global.css).
  const lines = output.split('\n').filter((line) => line);
  const art = lines.map((line) => line.slice(0, SUMFETCH_ART_WIDTH).trimEnd());
  const info = lines.map((line) => line.slice(SUMFETCH_ART_WIDTH));
  const stacked = `\n${art.join('\n')}\n\n${info.join('\n')}\n`;

  return `<span class="sumfetch-wide">${output}</span><span class="sumfetch-stacked">${stacked}</span>`;
};

export const banner = (args?: string[]): string => {
  return (
    sumfetch() +
    `

  Type 'help' to see the list of available commands.
  
`
  );
};
