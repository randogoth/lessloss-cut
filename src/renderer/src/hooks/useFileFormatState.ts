import type { SetStateAction } from 'react';
import { useCallback, useState } from 'react';

import type { EncodePresetId } from '../encodePresets';
import { encodePresets, getEncodePresetValue, parseEncodePresetValue } from '../encodePresets';

export default () => {
  const [detectedFileFormat, setDetectedFileFormat] = useState<string>();
  const [fileFormat, setFileFormatState] = useState<string>();
  // When set, `fileFormat` is the preset's format
  const [encodePresetId, setEncodePresetId] = useState<EncodePresetId>();

  // selecting a plain format always deselects the encode preset
  const setFileFormat = useCallback((value: SetStateAction<string | undefined>) => {
    setEncodePresetId(undefined);
    setFileFormatState(value);
  }, []);

  // Accepts a value from the output format dropdown, which is either a format or an encode preset
  const setOutFormatValue = useCallback((value: string) => {
    const presetId = parseEncodePresetValue(value);
    if (presetId == null) {
      setFileFormat(value);
      return;
    }
    setEncodePresetId(presetId);
    setFileFormatState(encodePresets[presetId].format);
  }, [setFileFormat]);

  const outFormatValue = encodePresetId != null ? getEncodePresetValue(encodePresetId) : fileFormat;
  const encodePreset = encodePresetId != null ? encodePresets[encodePresetId] : undefined;

  // an encode preset always uses its format's extension, even if it's the same format as the input
  const isCustomFormatSelected = encodePresetId != null || fileFormat !== detectedFileFormat;

  return { fileFormat, setFileFormat, detectedFileFormat, setDetectedFileFormat, isCustomFormatSelected, encodePreset, outFormatValue, setOutFormatValue };
};
