// 일부 TS lib 버전에 빠진 File System Access API 시그니처 보강.
// (showSaveFilePicker / showOpenFilePicker, queryPermission/requestPermission)

type FsaPermissionState = 'granted' | 'denied' | 'prompt';
type FsaPermissionDescriptor = { mode: 'read' | 'readwrite' };

interface FileSystemHandle {
  queryPermission?(opts?: FsaPermissionDescriptor): Promise<FsaPermissionState>;
  requestPermission?(opts?: FsaPermissionDescriptor): Promise<FsaPermissionState>;
}

interface FilePickerAcceptType {
  description?: string;
  accept: Record<string, string | string[]>;
}

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: FilePickerAcceptType[];
  excludeAcceptAllOption?: boolean;
}

interface OpenFilePickerOptions {
  multiple?: boolean;
  types?: FilePickerAcceptType[];
  excludeAcceptAllOption?: boolean;
}

interface Window {
  showSaveFilePicker?(opts?: SaveFilePickerOptions): Promise<FileSystemFileHandle>;
  showOpenFilePicker?(opts?: OpenFilePickerOptions): Promise<FileSystemFileHandle[]>;
}
