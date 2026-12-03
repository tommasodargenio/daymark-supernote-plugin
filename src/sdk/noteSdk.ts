export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface TextBoxSpec {
  text: string;
  rect: Rect;
  fontSize: number;
  bold: boolean;
  italic: boolean;
}

export type HeadingStyleCode = 1 | 2 | 3 | 4;

/** The note operations Daymark needs; implemented over sn-plugin-lib in snNoteSdk.ts. */
export interface NoteSdk {
  getPageSize(): Promise<Size>;
  /** @throws SdkError */
  insertText(box: TextBoxSpec): Promise<void>;
  /** @throws SdkError */
  lasso(rect: Rect): Promise<void>;
  /** @throws SdkError */
  setHeading(style: HeadingStyleCode): Promise<void>;
}

export class SdkError extends Error {
  constructor(public readonly code: number, message: string) {
    super(message);
    this.name = 'SdkError';
    Object.setPrototypeOf(this, SdkError.prototype);
  }
}
