import { sumfetch } from './bin/commands';

// Shown when the page loads. Kept out of bin/ so it isn't a command itself.
export const banner = (): string => {
  return (
    sumfetch() +
    `

  Type 'help' to see the list of available commands.
  
`
  );
};
