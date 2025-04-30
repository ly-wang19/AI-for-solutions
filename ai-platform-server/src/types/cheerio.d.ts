declare module 'cheerio' {
  export interface CheerioAPI {
    (selector: string): Cheerio;
    load(html: string): CheerioAPI;
  }

  export interface Cheerio {
    find(selector: string): Cheerio;
    text(): string;
    remove(): void;
    clone(): Cheerio;
    length: number;
    map<T>(callback: (index: number, element: any) => T): T[];
    get(): any[];
  }

  export function load(html: string): CheerioAPI;
} 