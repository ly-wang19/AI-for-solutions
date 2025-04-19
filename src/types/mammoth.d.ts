declare module 'mammoth' {
  interface ConversionResult {
    value: string;
    messages: any[];
  }

  interface ExtractResult {
    text: string;
    messages: any[];
  }

  interface Options {
    styleMap?: string[];
    includeDefaultStyleMap?: boolean;
    includeEmbeddedStyleMap?: boolean;
    convertImage?: (image: any) => Promise<any>;
    ignoreEmptyParagraphs?: boolean;
    idPrefix?: string;
    buffer?: ArrayBuffer;
  }

  interface Mammoth {
    convertToHtml(input: { buffer: ArrayBuffer } | { path: string }, options?: Options): Promise<ConversionResult>;
    extractRawText(input: { buffer: ArrayBuffer } | { path: string }, options?: Options): Promise<ExtractResult>;
  }

  const mammoth: Mammoth;
  export = mammoth;
}
