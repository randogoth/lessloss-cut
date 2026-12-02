// Encode presets re-encode the exported segments (frame accurate, but not lossless) into a fixed codec and container.
// They are selected in the output format dropdown, where their value is prefixed to not clash with ffmpeg format names.

type GetStreamArgs = (outputIndex: number) => string[];

// encoder with per-stream options, e.g. `{ pix_fmt: 'yuv422p10le' }` becomes `-pix_fmt:1 yuv422p10le` for output stream 1
const encode = (encoder: string, options: Record<string, string> = {}): GetStreamArgs => (outputIndex) => [
  `-c:${outputIndex}`, encoder,
  ...Object.entries(options).flatMap(([key, value]) => [`-${key}:${outputIndex}`, value]),
];

// Players of HAP, Photo-JPEG and Animation (e.g. media servers and VJ software) expect uncompressed audio,
// and editing software (ProRes, DNxHR) works with 24 bit uncompressed audio
const pcm16Audio = encode('pcm_s16le');
const pcm24Audio = encode('pcm_s24le');
// the macOS ffmpeg build has no libopus, and AAC plays in more places
const aacAudio = encode('aac', { b: '256k' });

// HAP textures are made of 4x4 pixel blocks, so pad the video up to the nearest multiple of 4 (transparent with HAP Alpha)
const hapVideo = (hapFormat: string) => encode('hap', { format: hapFormat, filter: 'pad=ceil(iw/4)*4:ceil(ih/4)*4:color=black@0' });

// `vendor apl0` makes some editing software treat it like a file from Apple's encoder
const proresVideo = (profile: string, pixFmt: string) => encode('prores_ks', { profile, pix_fmt: pixFmt, vendor: 'apl0' });

const dnxhrVideo = (profile: string, pixFmt: string) => encode('dnxhd', { profile, pix_fmt: pixFmt });

export interface EncodePreset {
  name: string,
  description: string,
  // muxer, as in `-f`
  format: string,
  // ffmpeg encoders that need to be available (not all builds have all of them)
  encoders: string[],
  getVideoArgs: GetStreamArgs,
  getAudioArgs: GetStreamArgs,
}

export const encodePresets = {
  hap: { name: 'HAP', description: 'DXT1', format: 'mov', encoders: ['hap'], getVideoArgs: hapVideo('hap'), getAudioArgs: pcm16Audio },
  hap_alpha: { name: 'HAP Alpha', description: 'DXT5, with alpha channel', format: 'mov', encoders: ['hap'], getVideoArgs: hapVideo('hap_alpha'), getAudioArgs: pcm16Audio },
  hap_q: { name: 'HAP Q', description: 'DXT5-YCoCg, higher quality', format: 'mov', encoders: ['hap'], getVideoArgs: hapVideo('hap_q'), getAudioArgs: pcm16Audio },

  prores_proxy: { name: 'ProRes 422 Proxy', description: '10 bit 4:2:2', format: 'mov', encoders: ['prores_ks'], getVideoArgs: proresVideo('proxy', 'yuv422p10le'), getAudioArgs: pcm24Audio },
  prores_lt: { name: 'ProRes 422 LT', description: '10 bit 4:2:2', format: 'mov', encoders: ['prores_ks'], getVideoArgs: proresVideo('lt', 'yuv422p10le'), getAudioArgs: pcm24Audio },
  prores_422: { name: 'ProRes 422', description: '10 bit 4:2:2', format: 'mov', encoders: ['prores_ks'], getVideoArgs: proresVideo('standard', 'yuv422p10le'), getAudioArgs: pcm24Audio },
  prores_hq: { name: 'ProRes 422 HQ', description: '10 bit 4:2:2', format: 'mov', encoders: ['prores_ks'], getVideoArgs: proresVideo('hq', 'yuv422p10le'), getAudioArgs: pcm24Audio },
  prores_4444: { name: 'ProRes 4444', description: '4:4:4', format: 'mov', encoders: ['prores_ks'], getVideoArgs: proresVideo('4444', 'yuv444p10le'), getAudioArgs: pcm24Audio },
  prores_4444xq: { name: 'ProRes 4444 XQ', description: '4:4:4, highest quality', format: 'mov', encoders: ['prores_ks'], getVideoArgs: proresVideo('4444xq', 'yuv444p10le'), getAudioArgs: pcm24Audio },
  // With alpha, prores_ks raises the bitrate budget 20 times, so 4444 and 4444 XQ give the same result (and much bigger files)
  prores_4444_alpha: { name: 'ProRes 4444 Alpha', description: '4:4:4, with alpha channel', format: 'mov', encoders: ['prores_ks'], getVideoArgs: proresVideo('4444', 'yuva444p10le'), getAudioArgs: pcm24Audio },

  dnxhr_lb: { name: 'DNxHR LB', description: '8 bit 4:2:2, low bandwidth', format: 'mov', encoders: ['dnxhd'], getVideoArgs: dnxhrVideo('dnxhr_lb', 'yuv422p'), getAudioArgs: pcm24Audio },
  dnxhr_sq: { name: 'DNxHR SQ', description: '8 bit 4:2:2, standard quality', format: 'mov', encoders: ['dnxhd'], getVideoArgs: dnxhrVideo('dnxhr_sq', 'yuv422p'), getAudioArgs: pcm24Audio },
  dnxhr_hq: { name: 'DNxHR HQ', description: '8 bit 4:2:2, high quality', format: 'mov', encoders: ['dnxhd'], getVideoArgs: dnxhrVideo('dnxhr_hq', 'yuv422p'), getAudioArgs: pcm24Audio },
  dnxhr_hqx: { name: 'DNxHR HQX', description: '10 bit 4:2:2, high quality', format: 'mov', encoders: ['dnxhd'], getVideoArgs: dnxhrVideo('dnxhr_hqx', 'yuv422p10le'), getAudioArgs: pcm24Audio },
  dnxhr_444: { name: 'DNxHR 444', description: '10 bit 4:4:4', format: 'mov', encoders: ['dnxhd'], getVideoArgs: dnxhrVideo('dnxhr_444', 'yuv444p10le'), getAudioArgs: pcm24Audio },

  // qscale 6 gives JPEG quality 79 (as estimated from the quantization tables), the closest to 80%
  photojpeg: { name: 'QuickTime Photo-JPEG', description: '80% quality', format: 'mov', encoders: ['mjpeg'], getVideoArgs: encode('mjpeg', { pix_fmt: 'yuvj420p', qscale: '6' }), getAudioArgs: pcm16Audio },

  animation: { name: 'QuickTime Animation', description: 'lossless RGB', format: 'mov', encoders: ['qtrle'], getVideoArgs: encode('qtrle', { pix_fmt: 'rgb24' }), getAudioArgs: pcm16Audio },
  animation_alpha: { name: 'QuickTime Animation Alpha', description: 'lossless RGB, with alpha channel', format: 'mov', encoders: ['qtrle'], getVideoArgs: encode('qtrle', { pix_fmt: 'argb' }), getAudioArgs: pcm16Audio },

  av1: { name: 'AV1', description: '10 bit, high quality, AAC audio', format: 'mp4', encoders: ['libsvtav1', 'aac'], getVideoArgs: encode('libsvtav1', { pix_fmt: 'yuv420p10le', crf: '24', preset: '6' }), getAudioArgs: aacAudio },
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

/** Whether the value is an encode preset that doesn't exist, e.g. a locked output format saved by another version */
export const isUnknownEncodePresetValue = (value: string) => value.startsWith(encodePresetValuePrefix) && parseEncodePresetValue(value) == null;
