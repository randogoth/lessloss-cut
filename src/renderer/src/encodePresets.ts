// Encode presets re-encode the exported segments (frame accurate, but not lossless) into a fixed codec and container.
// They are selected in the output format dropdown, where their value is prefixed to not clash with ffmpeg format names.

// HAP textures are made of 4x4 pixel blocks, so pad the video up to the nearest multiple of 4 (transparent with HAP Alpha)
const hapPadFilter = 'pad=ceil(iw/4)*4:ceil(ih/4)*4:color=black@0';

const getHapVideoArgs = (hapFormat: string) => (outputIndex: number) => [
  `-c:${outputIndex}`, 'hap',
  `-format:${outputIndex}`, hapFormat,
  `-filter:${outputIndex}`, hapPadFilter,
];

// HAP players (e.g. media servers and VJ software) expect uncompressed audio
const getPcmAudioArgs = (outputIndex: number) => [`-c:${outputIndex}`, 'pcm_s16le'];

export interface EncodePreset {
  name: string,
  description: string,
  // muxer, as in `-f`
  format: string,
  // ffmpeg encoder that needs to be available
  videoEncoder: string,
  getVideoArgs: (outputIndex: number) => string[],
  getAudioArgs: (outputIndex: number) => string[],
}

export const encodePresets = {
  hap: {
    name: 'HAP',
    description: 'DXT1',
    format: 'mov',
    videoEncoder: 'hap',
    getVideoArgs: getHapVideoArgs('hap'),
    getAudioArgs: getPcmAudioArgs,
  },
  hap_alpha: {
    name: 'HAP Alpha',
    description: 'DXT5, with alpha channel',
    format: 'mov',
    videoEncoder: 'hap',
    getVideoArgs: getHapVideoArgs('hap_alpha'),
    getAudioArgs: getPcmAudioArgs,
  },
  hap_q: {
    name: 'HAP Q',
    description: 'DXT5-YCoCg, higher quality',
    format: 'mov',
    videoEncoder: 'hap',
    getVideoArgs: getHapVideoArgs('hap_q'),
    getAudioArgs: getPcmAudioArgs,
  },
} satisfies Record<string, EncodePreset>;

export type EncodePresetId = keyof typeof encodePresets;

export const encodePresetIds = Object.keys(encodePresets) as EncodePresetId[];

const encodePresetValuePrefix = 'preset:';

/** The value used for the preset in the output format dropdown (and the locked output format setting) */
export const getEncodePresetValue = (id: EncodePresetId) => `${encodePresetValuePrefix}${id}`;

/** Returns the preset id if the output format dropdown value is a preset */
export function parseEncodePresetValue(value: string | undefined): EncodePresetId | undefined {
  if (value == null || !value.startsWith(encodePresetValuePrefix)) return undefined;
  const id = value.slice(encodePresetValuePrefix.length);
  return Object.hasOwn(encodePresets, id) ? id as EncodePresetId : undefined;
}
