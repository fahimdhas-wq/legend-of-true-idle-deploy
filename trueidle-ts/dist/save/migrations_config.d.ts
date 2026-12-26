import { SaveEnvelope } from "./adapter";
export declare const SAVE_FORMAT = "true-idle";
export declare const CURRENT_SCHEMA = 1;
export declare const CURRENT_SAVE_VERSION = 1;
export declare const MIN_SUPPORTED_VERSION = 1;
export declare const MAX_SUPPORTED_VERSION = 1;
export declare function legacySchema(): number;
export declare function schemaOk(envelope: unknown): envelope is SaveEnvelope;
export declare function encoderVersionMatches(envelope: unknown): boolean;
