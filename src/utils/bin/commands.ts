import { getQuote } from '../api';
import { getReadme } from '../api';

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
d88%            %%%8--'-.         <span class="icon"><svg class="clock-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 12h5.5M12 12 8.4 9.2"/></svg></span> LATELY 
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
